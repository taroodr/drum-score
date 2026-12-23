// Renders the Instagram carousels in scripts/instagram-posts.ts to PNG
// (1080x1350, 4:5) in instagram/posts/, the profile icon to instagram/icon.png,
// and the captions to instagram/captions.md.
//
//   npm run instagram:posts
//
// Notation is drawn with the same Verovio setup as the blog examples. Text uses
// "Hiragino Sans" on macOS or "Noto Sans CJK JP" on Linux (GitHub Actions:
// .github/workflows/instagram-media.yml).

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import createVerovioModule from "verovio/wasm";
import { VerovioToolkit } from "verovio/esm";
import { buildPreview } from "@/lib/communityFeed";
import { PREVIEW_VEROVIO_OPTIONS, previewMusicXml } from "@/lib/previewRender";
import type { SavedScoreData } from "@/lib/scoreData";
import { measuresScoreData, type MeasureSpec } from "@/lib/workouts";
import { editorLink, posts, type Slide } from "./instagram-posts";

const W = 1080;
const H = 1350;
const BG = "#1e242c";
const CELL = "#2b323b";
const RED = "#d85a5a";
const INK = "#e9edf3";
const SUB = "#aeb7c4";
const PAPER = "#fbfbf8";
// Hiragino on macOS, Noto Sans CJK JP on Linux / CI (apt: fonts-noto-cjk).
const FONT = "Hiragino Sans, Noto Sans CJK JP, Noto Sans JP, sans-serif";

const root = process.cwd();
const outDir = path.join(root, "instagram");
const postsDir = path.join(outDir, "posts");

const toolkit = new VerovioToolkit(await createVerovioModule());
toolkit.setOptions({ ...PREVIEW_VEROVIO_OPTIONS, svgViewBox: true });

const esc = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------- building blocks ----------

/** The editor-grid mark (also the profile icon): HH 8ths, SD on 2 & 4, BD on 1, 3, 3-&. */
function gridMark(cx: number, cy: number, cell: number) {
  const gap = cell * 0.15;
  const on = [[0, 1, 2, 3, 4, 5, 6, 7], [2, 6], [0, 4, 5]];
  const color = [INK, RED, RED];
  const w = 8 * cell + 7 * gap;
  const h = 3 * cell + 2 * gap;
  let out = "";
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      const x = cx - w / 2 + c * (cell + gap);
      const y = cy - h / 2 + r * (cell + gap);
      out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="${cell * 0.15}" fill="${on[r].includes(c) ? color[r] : CELL}"/>`;
    }
  }
  return out;
}

function lines(texts: string[], x: number, y: number, size: number, opts: { color?: string; weight?: number; anchor?: string; gap?: number } = {}) {
  const { color = INK, weight = 400, anchor = "start", gap = 1.4 } = opts;
  return texts
    .map(
      (t, i) =>
        `<text x="${x}" y="${y + i * size * gap}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(t)}</text>`
    )
    .join("");
}

function renderMeasure(spec: MeasureSpec) {
  const preview = buildPreview(measuresScoreData([spec]) as SavedScoreData, 1);
  toolkit.loadData(previewMusicXml(preview));
  const svg = toolkit.renderToSVG(1).replace(/<\?xml[^>]*\?>/, "");
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const id = svg.match(/^\s*<svg[^>]*\sid="([^"]+)"/);
  if (!vb || !id) throw new Error("Unexpected Verovio SVG");
  return { svg, id: id[1], vw: Number(vb[1]), vh: Number(vb[2]) };
}

/**
 * Notation fitted into a paper panel, one measure per row so it stays large
 * on a phone. Returns the svg and the panel height.
 */
function scoreBox(spec: readonly MeasureSpec[], x: number, y: number, w: number, maxH: number) {
  const rows = spec.map(renderMeasure);
  const pad = 36;
  const rowGap = 28;
  const maxVw = Math.max(...rows.map((r) => r.vw));
  const sumVh = rows.reduce((sum, r) => sum + r.vh, 0);
  const scale = Math.min((w - pad * 2) / maxVw, (maxH - pad * 2 - rowGap * (rows.length - 1)) / sumVh);
  const left = x + (w - maxVw * scale) / 2;
  let cy = y + pad;
  let inner = "";
  for (const row of rows) {
    const sw = row.vw * scale;
    const sh = row.vh * scale;
    // Keep Verovio's id: its stylesheet colors lines through #id selectors.
    inner += row.svg.replace(
      /^\s*<svg[^>]*>/,
      `<svg id="${row.id}" x="${left}" y="${cy}" width="${sw}" height="${sh}" viewBox="0 0 ${row.vw} ${row.vh}" overflow="visible" color="#1b1b1b" fill="#1b1b1b">`
    );
    cy += sh + rowGap;
  }
  const boxH = cy - rowGap + pad - y;
  return {
    svg: `<rect x="${x}" y="${y}" width="${w}" height="${boxH}" rx="28" fill="${PAPER}"/>${inner}`,
    height: boxH,
  };
}

async function imageBox(src: string, x: number, y: number, w: number, maxH: number) {
  const file = path.join(root, "public", src);
  const meta = await sharp(file).metadata();
  const scale = Math.min(w / (meta.width ?? w), maxH / (meta.height ?? maxH));
  const iw = Math.round((meta.width ?? w) * scale);
  const ih = Math.round((meta.height ?? maxH) * scale);
  const png = await sharp(file).resize(iw * 2, ih * 2, { fit: "fill" }).png().toBuffer();
  const ix = x + (w - iw) / 2;
  return { height: ih, svg: `<clipPath id="clip"><rect x="${ix}" y="${y}" width="${iw}" height="${ih}" rx="24"/></clipPath>
<rect x="${ix - 2}" y="${y - 2}" width="${iw + 4}" height="${ih + 4}" rx="26" fill="#30353c"/>
<image x="${ix}" y="${y}" width="${iw}" height="${ih}" clip-path="url(#clip)" href="data:image/png;base64,${png.toString("base64")}"/>` };
}

function frame(body: string, page: number, total: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${BG}"/>
${gridMark(108, 92, 13)}
${lines(["Drum Score Lab"], 176, 103, 30, { weight: 700 })}
${lines([`${page} / ${total}`], W - 72, 103, 28, { color: SUB, anchor: "end" })}
${body}
<rect x="72" y="${H - 118}" width="64" height="6" rx="3" fill="${RED}"/>
${lines(["drumscorelab.com"], 72, H - 66, 30, { color: SUB, weight: 500 })}
${page < total ? lines(["スワイプ →"], W - 72, H - 66, 30, { color: INK, anchor: "end", weight: 500 }) : ""}
</svg>`;
}

// ---------- slides ----------

async function slideBody(slide: Slide): Promise<string> {
  switch (slide.kind) {
    case "cover": {
      const titleSize = slide.title.length > 2 ? 104 : 120;
      let y = 300;
      let out = `<rect x="72" y="${y - 58}" width="${slide.eyebrow.length * 34 + 56}" height="66" rx="33" fill="${RED}"/>`;
      out += lines([slide.eyebrow], 100, y - 13, 34, { weight: 700, color: "#fff" });
      y += 150;
      out += lines(slide.title, 72, y, titleSize, { weight: 800, gap: 1.22 });
      y += (slide.title.length - 1) * titleSize * 1.22 + 90;
      if (slide.subtitle) {
        out += lines(slide.subtitle, 72, y, 38, { color: SUB, weight: 500 });
        y += slide.subtitle.length * 38 * 1.4 + 40;
      }
      if (slide.score) {
        const top = Math.max(y, 820);
        out += scoreBox(slide.score, 72, top, W - 144, H - 150 - top).svg;
      } else {
        out += gridMark(W / 2, Math.max(y + 170, 1000), 72);
      }
      return out;
    }
    case "score": {
      let y = 240;
      let out = "";
      if (slide.label) {
        out += lines([slide.label], 72, y, 40, { color: RED, weight: 800 });
        y += 90;
      }
      out += lines(slide.heading, 72, y, 72, { weight: 800, gap: 1.25 });
      y += (slide.heading.length - 1) * 72 * 1.25 + 60;
      const noteH = slide.note ? slide.note.length * 62 + 40 : 0;
      const box = scoreBox(slide.score, 72, y, W - 144, H - 170 - noteH - y);
      out += box.svg;
      y += box.height + 76;
      if (slide.note) out += lines(slide.note, 72, y, 40, { color: INK, weight: 500, gap: 1.55 });
      return out;
    }
    case "image": {
      let y = 290;
      let out = lines(slide.heading, 72, y, 72, { weight: 800, gap: 1.25 });
      y += (slide.heading.length - 1) * 72 * 1.25 + 70;
      const img = await imageBox(slide.src, 72, y, W - 144, 680);
      out += img.svg;
      if (slide.note) out += lines(slide.note, 72, y + img.height + 90, 40, { weight: 500, gap: 1.5 });
      return out;
    }
    case "text": {
      let y = 300;
      let out = lines(slide.heading, 72, y, 72, { weight: 800, gap: 1.25 });
      y += (slide.heading.length - 1) * 72 * 1.25 + 140;
      for (const bullet of slide.bullets) {
        const [head, rest] = bullet.split("：");
        out += `<rect x="72" y="${y - 40}" width="12" height="${rest ? 120 : 48}" rx="6" fill="${RED}"/>`;
        out += lines([head], 112, y, 46, { weight: 700 });
        if (rest) out += lines([rest], 112, y + 70, 40, { color: SUB, weight: 500 });
        y += rest ? 190 : 110;
      }
      return out;
    }
  }
}

function ctaBody() {
  return `${gridMark(W / 2, 470, 70)}
${lines(["この譜面は", "エディタで開いて", "再生できます"], W / 2, 760, 76, { weight: 800, anchor: "middle", gap: 1.3 })}
${lines(["プロフィールのリンクから", "無料・登録なしで使えます"], W / 2, 1100, 40, { color: SUB, weight: 500, anchor: "middle", gap: 1.5 })}`;
}

// ---------- output ----------

rmSync(postsDir, { recursive: true, force: true });
mkdirSync(postsDir, { recursive: true });

// Profile icon (1080x1080; Instagram crops it to a circle).
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080"><rect width="1080" height="1080" fill="${BG}"/>${gridMark(540, 540, 94)}</svg>`;
writeFileSync(path.join(outDir, "icon.svg"), iconSvg);
await sharp(Buffer.from(iconSvg)).png().toFile(path.join(outDir, "icon.png"));

let count = 0;
const captions: string[] = [
  "# Instagram captions (@drumscorelab_)",
  "",
  "Generated by `npm run instagram:posts` from scripts/instagram-posts.ts. Images are in instagram/posts/<post>/.",
  "",
];
for (const [index, post] of posts.entries()) {
  const dir = path.join(postsDir, post.slug);
  mkdirSync(dir, { recursive: true });
  const total = post.slides.length + 1;
  const bodies = [...(await Promise.all(post.slides.map(slideBody))), ctaBody()];
  for (const [i, body] of bodies.entries()) {
    await sharp(Buffer.from(frame(body, i + 1, total)), { density: 72 })
      .png()
      .toFile(path.join(dir, `${String(i + 1).padStart(2, "0")}.png`));
    count++;
  }
  captions.push(
    `## ${index + 1}. ${post.slug}（${total}枚）`,
    "",
    "```",
    post.caption,
    "",
    post.hashtags.join(" "),
    "```",
    "",
    `プロフィールのリンク（この投稿のキャンペーン）: ${editorLink(post.slug)}`,
    ""
  );
}
writeFileSync(path.join(outDir, "captions.md"), captions.join("\n"));
console.log(`Rendered ${count} slides for ${posts.length} posts to instagram/posts/, plus instagram/icon.png and instagram/captions.md`);

