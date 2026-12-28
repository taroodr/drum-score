// Renders the reels in scripts/instagram-reels.ts to MP4 (1080x1920, 30 fps,
// H.264 + AAC) in instagram/reels/, and their captions to instagram/reels.md.
//
//   npm run instagram:reels            # all reels
//   REEL=r01 npm run instagram:reels   # only reels whose slug starts with r01
//
// Needs ffmpeg (on PATH, or FFMPEG_PATH) and a Japanese font: "Hiragino Sans"
// on macOS or "Noto Sans CJK JP" on Linux (GitHub Actions:
// .github/workflows/instagram-media.yml). Notation is drawn
// with the blog's Verovio setup; the notes light up as they sound (Verovio's
// timemap gives each note's onset). Audio is mixed from the same drum samples
// the editor plays (public/drums), in stereo. Reels with sticking also get a
// printable A4 score: instagram/reels/<slug>-score.png and .pdf.

import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { jsPDF } from "jspdf";
import sharp from "sharp";
import createVerovioModule from "verovio/wasm";
import { VerovioToolkit } from "verovio/esm";
import { buildPreview } from "@/lib/communityFeed";
import { drumKit } from "@/lib/drumKit";
import { attackFrame, CHOKE_FADE, chokesOpenHat, createDrummer, DRUM_SAMPLE_DIR } from "@/lib/drumSamples";
import {
  GROOVE_PRESETS,
  grooveGroupOfInstrument,
  grooveOffsetSeconds,
  type GrooveOffsets,
} from "@/lib/groove";
import type { NoteType } from "@/lib/musicXml";
import { PREVIEW_VEROVIO_OPTIONS, previewMusicXml } from "@/lib/previewRender";
import { TICKS_PER_BEAT, type SavedScoreData } from "@/lib/scoreData";
import { measuresScoreData, type MeasureSpec } from "@/lib/workouts";
import { reels, type Reel, type ReelFeel, type ReelSegment } from "./instagram-reels";

const feelOffsets = (feel: ReelFeel | undefined): GrooveOffsets =>
  !feel ? GROOVE_PRESETS.straight : typeof feel === "string" ? GROOVE_PRESETS[feel] : feel;

/** Reels that set a feel anywhere show each part's offset next to the grid. */
const usesFeel = (reel: Reel) => Boolean(reel.feel || reel.segments?.some((s) => s.feel));

const W = 1080;
const H = 1920;
const FPS = 30;
const RATE = 44100;
const LEAD = 0.5; // seconds of silence before the first note
const END_CARD = 2.8; // seconds
const BEATS = 4;

const BG = "#1e242c";
const CELL = "#2b323b";
const RED = "#d85a5a";
const INK = "#e9edf3";
const SUB = "#aeb7c4";
const PAPER = "#fbfbf8";
// Hiragino on macOS, Noto Sans CJK JP on Linux / CI (apt: fonts-noto-cjk).
const FONT = "Hiragino Sans, Noto Sans CJK JP, Noto Sans JP, sans-serif";
const FFMPEG = process.env.FFMPEG_PATH || "ffmpeg";

const root = process.cwd();
const outDir = path.join(root, "instagram", "reels");
const filter = process.env.REEL;

const toolkit = new VerovioToolkit(await createVerovioModule());
toolkit.setOptions({ ...PREVIEW_VEROVIO_OPTIONS, svgViewBox: true });

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function text(lines: string[], x: number, y: number, size: number, o: { color?: string; weight?: number; anchor?: string; gap?: number } = {}) {
  const { color = INK, weight = 400, anchor = "start", gap = 1.3 } = o;
  return lines
    .map((t, i) => `<text x="${x}" y="${y + i * size * gap}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(t)}</text>`)
    .join("");
}

function gridMark(cx: number, cy: number, cell: number) {
  const gap = cell * 0.15;
  const on = [[0, 1, 2, 3, 4, 5, 6, 7], [2, 6], [0, 4, 5]];
  const color = [INK, RED, RED];
  const w = 8 * cell + 7 * gap;
  const h = 3 * cell + 2 * gap;
  let out = "";
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 8; c++)
      out += `<rect x="${cx - w / 2 + c * (cell + gap)}" y="${cy - h / 2 + r * (cell + gap)}" width="${cell}" height="${cell}" rx="${cell * 0.15}" fill="${on[r].includes(c) ? color[r] : CELL}"/>`;
  return out;
}

// ---------- music model ----------

type Hit = { voice: string; row: number; q: number; durQ: number; type: NoteType };

const voiceOfRow = new Map(drumKit.map((i) => [i.gridRow, i]));

/** Hits of one measure, in quarter notes from the start of the measure. */
function measureHits(spec: MeasureSpec): Hit[] {
  return measuresScoreData([spec]).notes.map((n) => ({
    voice: voiceOfRow.get(n.row)!.id,
    row: n.row,
    q: n.tick / TICKS_PER_BEAT,
    durQ: n.duration / TICKS_PER_BEAT,
    type: n.type,
  }));
}

/** Grid columns of a measure: start (in quarters) of every cell. */
function measureCells(spec: MeasureSpec) {
  const cells: { q: number; w: number }[] = [];
  spec.divisions.forEach((div, beat) => {
    for (let k = 0; k < div; k++) cells.push({ q: beat + k / div, w: 1 / div });
  });
  return cells;
}

const NOTEHEAD_HALF_WIDTH = 108; // in Verovio's inner units

type RenderedMeasure = { svg: string; id: string; vw: number; vh: number; onsets: { q: number; ids: string[]; x: number }[] };

// Verovio's default note spacing, and a wider one that leaves room for sticking
// letters. (Verovio takes these options, but its typings do not list them.)
type ToolkitOptions = Parameters<typeof toolkit.setOptions>[0];
const SPACING = { spacingLinear: 0.25, spacingNonLinear: 0.6 } as ToolkitOptions;
const WIDE_SPACING = { spacingLinear: 0.42, spacingNonLinear: 0.6 } as ToolkitOptions;

function renderMeasure(spec: MeasureSpec, wide: boolean): RenderedMeasure {
  toolkit.setOptions(wide ? WIDE_SPACING : SPACING);
  toolkit.loadData(previewMusicXml(buildPreview(measuresScoreData([spec]) as SavedScoreData, 1)));
  const svg = toolkit.renderToSVG(1).replace(/<\?xml[^>]*\?>/, "");
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const id = svg.match(/^\s*<svg[^>]*\sid="([^"]+)"/);
  if (!vb || !id) throw new Error("Unexpected Verovio SVG");
  const timemap = toolkit.renderToTimemap({ includeMeasures: false, includeRests: false }) as { qstamp: number; on?: string[] }[];
  // Centre of each onset's notehead, in viewBox units (for the sticking letters).
  const inner = svg.match(/class="definition-scale"[^>]*viewBox="0 0 ([\d.]+) /);
  if (!inner) throw new Error("Unexpected Verovio SVG");
  const headX = (noteId: string) => {
    const head = svg.slice(svg.indexOf(`id="${noteId}"`)).match(/#E0A[0-9A-F]-[^>]*translate\(([\d.]+)/);
    if (!head) throw new Error(`No notehead for ${noteId}`);
    return ((Number(head[1]) + NOTEHEAD_HALF_WIDTH) / Number(inner[1])) * Number(vb[1]);
  };
  const onsets = timemap.filter((e) => e.on?.length).map((e) => ({ q: e.qstamp, ids: e.on!, x: headX(e.on![0]) }));
  return { svg, id: id[1], vw: Number(vb[1]), vh: Number(vb[2]), onsets };
}

// ---------- layout ----------

const SCORE_TOP = 720;
const SCORE_MAX_H = 540;
const GRID_TOP = 1330;
const GRID_BOTTOM = 1580;
const GRID_LEFT = 170;
const GRID_LEFT_WITH_FEEL = 272; // room for "HH  +25ms ▶"
const FEEL_LABEL_X = 56;
const GRID_RIGHT = 930; // keep clear of the Reels like/comment buttons

const STICKING_H = 46;

/** R / L / K letters under the notes of one measure; `active` is the lit onset. */
function stickingLetters(spec: MeasureSpec, r: RenderedMeasure, sticking: string, left: number, y: number, scale: number, active = -1) {
  const cells = measureCells(spec);
  return r.onsets
    .map((o, i) => {
      const letter = sticking[cells.findIndex((c) => Math.abs(c.q - o.q) < 1e-3)] ?? "";
      return text([letter], left + o.x * scale, y, 30, { weight: 800, anchor: "middle", color: i === active ? RED : "#1b1b1b" });
    })
    .join("");
}

/** Notation panel for a segment, with the notes of one onset highlighted. */
function scorePanel(rendered: RenderedMeasure[], active?: { measure: number; ids: string[] }, seg?: ReelSegment) {
  const x = 72;
  const w = W - 144;
  const pad = 40;
  const rowGap = 32;
  const stickingH = seg?.sticking ? STICKING_H : 0;
  const maxVw = Math.max(...rendered.map((r) => r.vw));
  const sumVh = rendered.reduce((s, r) => s + r.vh, 0);
  const scale = Math.min((w - pad * 2) / maxVw, (SCORE_MAX_H - pad * 2 - (rowGap + stickingH) * rendered.length + rowGap) / sumVh);
  const left = x + (w - maxVw * scale) / 2;
  let y = SCORE_TOP + pad;
  let inner = "";
  rendered.forEach((r, i) => {
    let svg = r.svg.replace(
      /^\s*<svg[^>]*>/,
      `<svg id="${r.id}" x="${left}" y="${y}" width="${r.vw * scale}" height="${r.vh * scale}" viewBox="0 0 ${r.vw} ${r.vh}" overflow="visible" color="#1b1b1b" fill="#1b1b1b">`
    );
    if (active && active.measure === i && active.ids.length) {
      svg = svg.replace(/<\/svg>\s*$/, `<style>${active.ids.map((id) => `#${id}`).join(",")}{fill:${RED};color:${RED}}</style></svg>`);
    }
    inner += svg;
    y += r.vh * scale + stickingH;
    if (seg?.sticking) {
      const lit = active?.measure === i ? r.onsets.findIndex((o) => o.ids === active.ids) : -1;
      inner += stickingLetters(seg.score[i], r, seg.sticking[i], left, y - 4, scale, lit);
    }
    y += rowGap;
  });
  const h = y - rowGap + pad - SCORE_TOP;
  return `<rect x="${x}" y="${SCORE_TOP}" width="${w}" height="${h}" rx="30" fill="${PAPER}"/>${inner}${seg?.note && rendered.length === 1 ? text(seg.note, x, SCORE_TOP + h + 76, 40, { weight: 600, gap: 1.5 }) : ""}`;
}

/** Editor-style grid of the playing measure; `cell` is the playhead column. */
/**
 * Editor-style grid of the playing measure; `cell` is the playhead column.
 * With `feel`, each part's notes are drawn where they are actually played
 * (right = behind the beat, true to scale at this tempo) under a dashed
 * outline of the on-grid position, and the row is labelled with the offset.
 */
function gridPanel(
  spec: MeasureSpec,
  rows: number[],
  cell: number,
  sounding: Set<string>,
  feel?: { offsets: GrooveOffsets; secPerQ: number },
  sticking?: string
) {
  const cells = measureCells(spec);
  const hits = measureHits(spec);
  const rowH = Math.min(64, (GRID_BOTTOM - GRID_TOP) / rows.length);
  const left = feel ? GRID_LEFT_WITH_FEEL : GRID_LEFT;
  const span = GRID_RIGHT - left;
  let out = "";
  if (feel) out += text(["各パートのずれ（▶ 後ろ / ◀ 前）"], FEEL_LABEL_X, GRID_TOP - 34, 28, { color: SUB, weight: 700 });
  rows.forEach((row, r) => {
    const y = GRID_TOP + r * rowH;
    const instrument = voiceOfRow.get(row)!;
    const ms = feel ? Math.round(grooveOffsetSeconds(feel.offsets, grooveGroupOfInstrument(instrument.id)) * 1000) : 0;
    // Real offset in px at this tempo (1 quarter note = span / 4).
    const shiftPx = feel ? ((ms / 1000 / feel.secPerQ) / BEATS) * span : 0;
    if (feel) {
      const size = Math.min(24, rowH * 0.38);
      out += text([instrument.shortLabel], FEEL_LABEL_X, y + rowH * 0.64, size, { color: SUB, weight: 700 });
      const label = ms === 0 ? "±0ms" : ms > 0 ? `+${ms}ms ▶` : `◀ ${ms}ms`;
      out += text([label], left - 14, y + rowH * 0.64, size, { color: ms === 0 ? SUB : RED, weight: 800, anchor: "end" });
    } else {
      out += text([instrument.shortLabel], left - 22, y + rowH * 0.66, rowH * 0.42, { color: SUB, weight: 700, anchor: "end" });
    }
    // Background cells first, then notes on top (shifted notes may overlap the next cell).
    const notes: string[] = [];
    cells.forEach((c, i) => {
      const x = left + (c.q / BEATS) * span;
      const cw = (c.w / BEATS) * span;
      const hit = hits.find((h) => h.row === row && Math.abs(h.q - c.q) < 1e-6);
      const key = `${row}:${i}`;
      out += `<rect x="${(x + 3).toFixed(1)}" y="${(y + 3).toFixed(1)}" width="${(cw - 6).toFixed(1)}" height="${(rowH - 6).toFixed(1)}" rx="6" fill="${i === cell ? "#3a424d" : CELL}"/>`;
      if (!hit) return;
      const fill = sounding.has(key) ? "#ffffff" : hit.type === "ghost" ? "#8c4a4a" : RED;
      // Where the note is actually played…
      notes.push(`<rect x="${(x + 3 + shiftPx).toFixed(1)}" y="${(y + 3).toFixed(1)}" width="${(cw - 6).toFixed(1)}" height="${(rowH - 6).toFixed(1)}" rx="6" fill="${fill}"/>`);
      if (sticking?.[i]) {
        notes.push(text([sticking[i]], x + cw / 2 + shiftPx, y + rowH * 0.65, Math.min(28, rowH * 0.5), { weight: 800, anchor: "middle", color: sounding.has(key) ? BG : "#ffffff" }));
      }
      if (shiftPx !== 0) {
        // …over a dashed outline of where it sits on the grid.
        notes.push(`<rect x="${(x + 3).toFixed(1)}" y="${(y + 3).toFixed(1)}" width="${(cw - 6).toFixed(1)}" height="${(rowH - 6).toFixed(1)}" rx="6" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 5"/>`);
      }
    });
    out += notes.join("");
  });
  // Beat lines
  for (let b = 1; b < BEATS; b++) {
    const x = left + (b / BEATS) * span;
    out += `<rect x="${x - 1.5}" y="${GRID_TOP - 8}" width="3" height="${rows.length * rowH + 16}" fill="#4a525e"/>`;
  }
  return out;
}

type Header = { eyebrow: string; title: string[] };

function frameSvg(reel: Header, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${BG}"/>
${gridMark(110, 196, 14)}
${text(["Drum Score Lab"], 182, 208, 32, { weight: 700 })}
<rect x="72" y="268" width="${reel.eyebrow.length * 34 + 56}" height="64" rx="32" fill="${RED}"/>
${text([reel.eyebrow], 100, 312, 34, { weight: 700, color: "#fff" })}
${text(reel.title, 72, 430, reel.title.some((t) => t.length > 6) ? 84 : 96, { weight: 800, gap: 1.18 })}
${body}
</svg>`;
}

function segmentBody(seg: ReelSegment, panel: string, grid: string, index: number, total: number) {
  const pillW = Math.max(220, seg.label.length * 40 + 64);
  return `<rect x="72" y="${SCORE_TOP - 100}" width="${pillW}" height="72" rx="36" fill="${INK}"/>
${text([seg.label], 72 + pillW / 2, SCORE_TOP - 50, 38, { weight: 800, color: BG, anchor: "middle" })}
${total > 1 ? text([`${index + 1} / ${total}`], W - 72, SCORE_TOP - 50, 32, { color: SUB, anchor: "end", weight: 600 }) : ""}
${panel}
${grid}`;
}

function endCard(reel: Reel) {
  const lines = reel.endLines ? reel.endLines : reel.demo ? ["ブラウザで", "今すぐ無料で", "使えます"] : ["この譜面は", "エディタで開いて", "再生できます"];
  return frameSvg(
    reel,
    `${gridMark(W / 2, 860, 72)}
${text(lines, W / 2, 1150, 76, { weight: 800, anchor: "middle", gap: 1.3 })}
${text(["プロフィールのリンクから", "無料・登録なしで使えます"], W / 2, 1490, 42, { color: SUB, weight: 500, anchor: "middle", gap: 1.5 })}`
  );
}

// ---------- audio ----------

type Stereo = { left: Float32Array; right: Float32Array; offset: number };
const sampleCache = new Map<string, Stereo>();
function sample(name: string) {
  let s = sampleCache.get(name);
  if (!s) {
    const file = path.join(root, "public", DRUM_SAMPLE_DIR, name);
    const raw = execFileSync(FFMPEG, ["-v", "quiet", "-i", file, "-f", "f32le", "-ac", "2", "-ar", String(RATE), "-"], { maxBuffer: 1 << 28 });
    const pcm = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    const left = pcm.filter((_, i) => i % 2 === 0);
    const right = pcm.filter((_, i) => i % 2 === 1);
    s = { left, right, offset: attackFrame(left, RATE) };
    sampleCache.set(name, s);
  }
  return s;
}

/** Seeded random numbers (mulberry32), so a reel always renders the same. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

type Event = { t: number; voice: string; type: NoteType };

function mix(events: Event[], seconds: number) {
  const frames = Math.ceil(seconds * RATE);
  const out = new Float32Array(frames * 2);
  const drummer = createDrummer(seeded(1));
  const sorted = [...events].sort((a, b) => a.t - b.t);
  sorted.forEach((e, i) => {
    // Choke the open hat at the next hi-hat note, like a closing pedal.
    const choke = e.voice === "open-hihat" ? sorted.slice(i + 1).find((n) => chokesOpenHat(n.voice) && n.t > e.t + 0.001) : undefined;
    for (const hit of drummer(e.voice, e.type)) {
      const s = sample(hit.file);
      const t = e.t + hit.delay;
      const start = Math.round(t * RATE);
      const chokeFrom = choke ? Math.round((choke.t - t) * RATE) : Infinity;
      const fade = CHOKE_FADE * RATE;
      const end = Math.min(s.left.length - s.offset, frames - start, chokeFrom + fade);
      for (let k = Math.max(0, -start); k < end; k++) {
        const g = hit.gain * (k > chokeFrom ? 1 - (k - chokeFrom) / fade : 1);
        out[(start + k) * 2] += s.left[s.offset + k] * g;
        out[(start + k) * 2 + 1] += s.right[s.offset + k] * g;
      }
    }
  });
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const norm = peak > 0 ? 0.89 / peak : 1;
  const pcm = Buffer.alloc(out.length * 2);
  out.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * norm)) * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22); // stereo
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 4, 28);
  header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

// ---------- timeline ----------

// A slot is one measure of playback: which segment (practice reels) or
// scene (demo reels) it belongs to, which measure of its score, and when.
type Slot = { group: number; measure: number; start: number; secPerQ: number; sceneStart: number };

function timeline(reel: Reel) {
  const slots: Slot[] = [];
  const events: Event[] = [];
  let t = LEAD;
  const play = (group: number, spec: MeasureSpec, measure: number, secPerQ: number, sceneStart: number, feel: GrooveOffsets) => {
    slots.push({ group, measure, start: t, secPerQ, sceneStart });
    // The feel only moves the audio; the notation and grid stay on the grid.
    for (const hit of measureHits(spec))
      events.push({ t: t + hit.q * secPerQ + grooveOffsetSeconds(feel, grooveGroupOfInstrument(hit.voice)), voice: hit.voice, type: hit.type });
    t += BEATS * secPerQ;
  };
  if (reel.demo) {
    const { groove, bpm, scenes } = reel.demo;
    let n = 0;
    scenes.forEach((scene, s) => {
      const sceneStart = t;
      for (let i = 0; i < scene.measures; i++, n++) play(s, groove[n % groove.length], n % groove.length, 60 / bpm, sceneStart, feelOffsets(reel.feel));
    });
  } else {
    (reel.segments ?? []).forEach((seg, s) => {
      const sceneStart = t;
      const feel = feelOffsets(seg.feel ?? reel.feel);
      for (let r = 0; r < seg.repeats; r++) seg.score.forEach((spec, m) => play(s, spec, m, 60 / seg.bpm, sceneStart, feel));
    });
  }
  // Let the last notes ring a little before the end card.
  return { slots, events, playEnd: t + 0.6, total: t + 0.6 + END_CARD };
}

/** The part of a measure that has sounded by quarter `q` (for "build" scenes). */
function partialSpec(spec: MeasureSpec, q: number): MeasureSpec {
  const cells = measureCells(spec);
  const voices = Object.fromEntries(
    Object.entries(spec.voices).map(([voice, list]) => [voice, (list ?? []).filter((c) => cells[c].q <= q + 1e-6)])
  );
  return { ...spec, voices };
}

const renderedCache = new Map<string, RenderedMeasure>();
function renderMeasureCached(spec: MeasureSpec, wide = false) {
  const key = `${wide}|${JSON.stringify(spec)}`;
  let r = renderedCache.get(key);
  if (!r) {
    r = renderMeasure(spec, wide);
    renderedCache.set(key, r);
  }
  return r;
}

const rowsOf = (score: readonly MeasureSpec[]) =>
  [...new Set(score.flatMap((m) => measureHits(m).map((h) => h.row)))].sort((a, b) => a - b);

/** Playback state of a measure at quarter q: lit onset, playhead cell, sounding cells. */
function playState(spec: MeasureSpec, rendered: RenderedMeasure, q: number, secPerQ: number, playing: boolean) {
  const cells = measureCells(spec);
  const onsetIdx = playing ? rendered.onsets.findLastIndex((o) => o.q <= q + 1e-6) : -1;
  const cellIdx = playing ? cells.findLastIndex((c) => c.q <= q + 1e-6) : -1;
  const sounding = new Set<string>();
  if (playing) {
    for (const hit of measureHits(spec)) {
      const dt = (q - hit.q) * secPerQ;
      // A hit "sounds" (is drawn white) for its first ~120 ms.
      if (dt >= 0 && dt < 0.12) sounding.add(`${hit.row}:${cells.findIndex((c) => Math.abs(c.q - hit.q) < 1e-6)}`);
    }
  }
  return { onsetIdx, cellIdx, sounding, ids: onsetIdx >= 0 ? rendered.onsets[onsetIdx].ids : [] };
}

type FrameSpec = { key: string; make: () => string };

function practiceFrame(reel: Reel, slot: Slot, q: number, playing: boolean): FrameSpec {
  const segments = reel.segments ?? [];
  const seg = segments[slot.group];
  const spec = seg.score[slot.measure];
  const rendered = seg.score.map((m) => renderMeasureCached(m, Boolean(seg.sticking)));
  const st = playState(spec, rendered[slot.measure], q, slot.secPerQ, playing);
  return {
    key: `${slot.group}|${slot.measure}|${st.onsetIdx}|${st.cellIdx}|${[...st.sounding].sort().join(",")}`,
    make: () =>
      frameSvg(
        reel,
        segmentBody(
          seg,
          scorePanel(rendered, st.onsetIdx >= 0 ? { measure: slot.measure, ids: st.ids } : undefined, seg),
          gridPanel(spec, rowsOf(seg.score), st.cellIdx, st.sounding, usesFeel(reel) ? { offsets: feelOffsets(seg.feel ?? reel.feel), secPerQ: slot.secPerQ } : undefined, seg.sticking?.[slot.measure]),
          slot.group,
          segments.length
        )
      ),
  };
}

function demoFrame(reel: Reel, slot: Slot, q: number, t: number, playing: boolean): FrameSpec {
  const demo = reel.demo!;
  const scene = demo.scenes[slot.group];
  const groove = demo.groove;
  const spec = groove[slot.measure];
  const header = { eyebrow: scene.eyebrow, title: scene.title };
  const sceneBeat = Math.floor((t - slot.sceneStart) / slot.secPerQ);

  switch (scene.kind) {
    case "title": {
      // The logo grid plays along: its 8 columns are the 8th notes of the bar.
      const col = playing ? Math.floor(q * 2) : -1;
      return {
        key: `title|${slot.group}|${col}`,
        make: () => {
          const cell = 84;
          const gap = cell * 0.15;
          const w = 8 * cell + 7 * gap;
          const x0 = W / 2 - w / 2;
          const hl = col >= 0 ? `<rect x="${x0 + col * (cell + gap) - 8}" y="${1240 - 8}" width="${cell + 16}" height="${3 * cell + 2 * gap + 16}" rx="16" fill="none" stroke="${INK}" stroke-width="6"/>` : "";
          return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${BG}"/>
${gridMark(110, 196, 14)}
${text(["Drum Score Lab"], 182, 208, 32, { weight: 700 })}
<rect x="72" y="360" width="${scene.eyebrow.length * 38 + 60}" height="72" rx="36" fill="${RED}"/>
${text([scene.eyebrow], 102, 410, 38, { weight: 700, color: "#fff" })}
${text(scene.title, 72, 600, 120, { weight: 800, gap: 1.2 })}
${scene.subtitle ? text(scene.subtitle, 72, 600 + scene.title.length * 144 + 10, 40, { color: SUB, weight: 500 }) : ""}
${gridMark(W / 2, 1240 + (3 * cell + 2 * gap) / 2, cell)}
${hl}
</svg>`;
        },
      };
    }
    case "build": {
      // Measures of the groove already passed in this scene are complete,
      // the current one fills in as it plays, later ones are still empty.
      const sceneFirst = slot.measure - ((Math.round((slot.start - slot.sceneStart) / (BEATS * slot.secPerQ))) % groove.length);
      const shown = groove.map((m, i) => (i < slot.measure && i >= sceneFirst ? m : i === slot.measure ? partialSpec(m, playing ? q : -1) : partialSpec(m, -1)));
      const rendered = shown.map((m) => renderMeasureCached(m));
      const st = playState(shown[slot.measure], rendered[slot.measure], q, slot.secPerQ, playing);
      const placed = shown.map((m) => JSON.stringify(m.voices)).join("/");
      return {
        key: `build|${slot.measure}|${placed}|${st.cellIdx}|${[...st.sounding].sort().join(",")}`,
        make: () =>
          frameSvg(
            header,
            scorePanel(rendered, st.onsetIdx >= 0 ? { measure: slot.measure, ids: st.ids } : undefined) +
              gridPanel(shown[slot.measure], rowsOf(groove), st.cellIdx, st.sounding, usesFeel(reel) ? { offsets: feelOffsets(reel.feel), secPerQ: slot.secPerQ } : undefined)
          ),
      };
    }
    case "play": {
      const rendered = groove.map((m) => renderMeasureCached(m));
      const st = playState(spec, rendered[slot.measure], q, slot.secPerQ, playing);
      return {
        key: `play|${slot.measure}|${st.onsetIdx}|${st.cellIdx}|${[...st.sounding].sort().join(",")}`,
        make: () =>
          frameSvg(
            header,
            scorePanel(rendered, st.onsetIdx >= 0 ? { measure: slot.measure, ids: st.ids } : undefined) +
              gridPanel(spec, rowsOf(groove), st.cellIdx, st.sounding, usesFeel(reel) ? { offsets: feelOffsets(reel.feel), secPerQ: slot.secPerQ } : undefined)
          ),
      };
    }
    case "image": {
      // Badges pop in one per beat.
      const badges = scene.badges ?? [];
      const count = Math.min(badges.length, Math.max(0, sceneBeat + 1));
      return {
        key: `image|${slot.group}|${count}`,
        make: () => imageScene(header, scene.src, badges.slice(0, count), badges.length),
      };
    }
  }
}

const imageCache = new Map<string, { png: string; w: number; h: number }>();
async function loadImage(src: string) {
  if (!imageCache.has(src)) {
    const file = path.join(root, "public", src);
    const meta = await sharp(file).metadata();
    const png = (await sharp(file).png().toBuffer()).toString("base64");
    imageCache.set(src, { png, w: meta.width ?? 1, h: meta.height ?? 1 });
  }
  return imageCache.get(src)!;
}

function imageScene(header: Header, src: string, badges: string[], totalBadges: number) {
  const img = imageCache.get(src)!;
  const w = W - 144;
  const h = Math.min(560, (img.h / img.w) * w);
  const iw = (img.w / img.h) * h;
  const x = (W - iw) / 2;
  const y = 700;
  const bw = 250;
  const bgap = 30;
  const bx0 = W / 2 - (totalBadges * bw + (totalBadges - 1) * bgap) / 2;
  const by = y + h + 110;
  const badgeSvg = badges
    .map((b, i) => `<rect x="${bx0 + i * (bw + bgap)}" y="${by}" width="${bw}" height="120" rx="24" fill="${RED}"/>${text([b], bx0 + i * (bw + bgap) + bw / 2, by + 78, 52, { weight: 800, color: "#fff", anchor: "middle" })}`)
    .join("");
  return frameSvg(
    header,
    `<clipPath id="clip"><rect x="${x}" y="${y}" width="${iw}" height="${h}" rx="24"/></clipPath>
<rect x="${x - 3}" y="${y - 3}" width="${iw + 6}" height="${h + 6}" rx="27" fill="#3a404a"/>
<image x="${x}" y="${y}" width="${iw}" height="${h}" clip-path="url(#clip)" href="data:image/png;base64,${img.png}"/>
${badgeSvg}`
  );
}

// ---------- render ----------

async function renderReel(reel: Reel) {
  const { slots, events, playEnd, total } = timeline(reel);
  for (const scene of reel.demo?.scenes ?? []) if (scene.kind === "image") await loadImage(scene.src);

  const wavPath = path.join(outDir, `${reel.slug}.wav`);
  writeFileSync(wavPath, mix(events, total));

  const mp4Path = path.join(outDir, `${reel.slug}.mp4`);
  const ffmpeg = spawn(FFMPEG, [
    "-y", "-v", "error",
    "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-",
    "-i", wavPath,
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
    mp4Path,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise<void>((resolve, reject) => ffmpeg.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)))));

  const cache = new Map<string, Buffer>();
  const frames = Math.ceil(total * FPS);
  for (let f = 0; f < frames; f++) {
    const t = f / FPS;
    let spec: FrameSpec;
    if (t >= playEnd) {
      spec = { key: "end", make: () => endCard(reel) };
    } else {
      // Current slot (before the first note: the first slot, nothing lit).
      const slot = [...slots].reverse().find((s) => s.start <= t) ?? slots[0];
      const q = Math.max(0, (t - slot.start) / slot.secPerQ);
      const playing = t >= LEAD && q < BEATS;
      spec = reel.demo ? demoFrame(reel, slot, q, t, playing) : practiceFrame(reel, slot, q, playing);
    }
    let frame = cache.get(spec.key);
    if (!frame) {
      frame = await sharp(Buffer.from(spec.make())).ensureAlpha().raw().toBuffer();
      cache.set(spec.key, frame);
    }
    if (!ffmpeg.stdin.write(frame)) await new Promise((r) => ffmpeg.stdin.once("drain", r));
  }
  ffmpeg.stdin.end();
  await done;
  rmSync(wavPath);
  return total;
}

/** Printable A4 score of a reel with sticking: every step, one measure per line. */
async function renderScoreSheet(reel: Reel) {
  const w = 1240;
  const h = 1754; // A4 at 150 dpi, rasterized at 2x
  const margin = 96;
  const color = "#1b1b1b";
  const grey = "#5b6470";
  // The same score at another tempo is only printed once.
  const steps = (reel.segments ?? []).filter((s, i, list) => s.sticking && list.findIndex((o) => o.score === s.score) === i);
  const bpms = [...new Set((reel.segments ?? []).map((s) => s.bpm))];
  let body = text([reel.title.join("")], margin, 136, 52, { weight: 800, color });
  body += text([`BPM ${bpms.join(" → ")}`], w - margin, 136, 30, { weight: 700, color, anchor: "end" });
  body += text(["R＝右手　L＝左手　K＝キック（右足）　＞＝アクセント　（ ）＝ゴーストノート（小さく）"], margin, 190, 24, { color: grey });
  const top = 262;
  const bottom = h - 90;
  const stepH = 36 + 40; // heading and gap
  const rowH = 36 + 34; // sticking letters and gap
  const measures = steps.flatMap((s) => s.score.map((m) => renderMeasureCached(m, true)));
  const scale = Math.min(
    (w - margin * 2) / Math.max(...measures.map((r) => r.vw)),
    (bottom - top - steps.length * stepH - measures.length * rowH) / measures.reduce((sum, r) => sum + r.vh, 0)
  );
  let y = top;
  for (const step of steps) {
    body += text([step.label.replace(/\s*BPM \d+$/, "")], margin, y, 30, { weight: 800, color });
    if (step.note) body += text([step.note.join("。") + "。"], w - margin, y, 23, { color: grey, anchor: "end" });
    y += 36;
    step.score.forEach((spec, i) => {
      const r = renderMeasureCached(spec, true);
      const left = (w - r.vw * scale) / 2;
      body += r.svg.replace(
        /^\s*<svg[^>]*>/,
        `<svg id="${r.id}" x="${left}" y="${y}" width="${r.vw * scale}" height="${r.vh * scale}" viewBox="0 0 ${r.vw} ${r.vh}" overflow="visible" color="${color}" fill="${color}">`
      );
      y += r.vh * scale + 36;
      body += stickingLetters(spec, r, step.sticking![i], left, y, scale);
      y += 34;
    });
    y += 40;
  }
  body += text(["Drum Score Lab  ·  drumscorelab.com"], w / 2, h - 48, 20, { color: grey, anchor: "middle" });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;
  const png = await sharp(Buffer.from(svg)).flatten({ background: "#fff" }).png().toBuffer();
  writeFileSync(path.join(outDir, `${reel.slug}-score.png`), png);
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  doc.setProperties({ title: reel.title.join(""), creator: "Drum Score Lab" });
  doc.addImage(png, "PNG", 0, 0, 210, 297);
  writeFileSync(path.join(outDir, `${reel.slug}-score.pdf`), Buffer.from(doc.output("arraybuffer")));
}

mkdirSync(outDir, { recursive: true });
const selected = reels.filter((r) => !filter || r.slug.startsWith(filter));
const notes: string[] = ["# Instagram reels (@drumscorelab_)", "", "Generated by `npm run instagram:reels` from scripts/instagram-reels.ts. Videos are in instagram/reels/.", ""];
for (const reel of reels) {
  if (selected.includes(reel)) {
    if (reel.segments?.some((s) => s.sticking)) await renderScoreSheet(reel);
    const seconds = await renderReel(reel);
    console.log(`${reel.slug}.mp4  ${seconds.toFixed(1)}s`);
  }
  notes.push(`## ${reel.slug}`, "", "```", reel.caption, "", reel.hashtags.join(" "), "```", "");
}
notes.push(
  "---",
  "",
  "音源：実際の生ドラムの録音（Virtuosity Drums, CC0）です。クレジットの記載は不要です。",
  ""
);
writeFileSync(path.join(root, "instagram", "reels.md"), notes.join("\n"));
