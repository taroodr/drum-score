// Builds the acoustic drum kit played by the editor and the Instagram reels:
//   public/drums/*.mp3 and src/lib/drumSampleManifest.json
//
// Source: Virtuosity Drums (CC0), a multi-mic recording of a real kit.
//   git clone https://github.com/sfzinstruments/virtuosity_drums <dir>
//   npm run drums:build -- <dir>
//
// Each hit is mixed from its close, overhead and room mics (they are
// phase-coherent, so they are never shifted against each other), tuned and
// EQ'd from the original jazz kit towards a general-purpose one, trimmed, and
// peak-normalized. The manifest holds the gain that puts it back in balance.
// Needs ffmpeg (on PATH, or FFMPEG_PATH).

import { execFile } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const FFMPEG = process.env.FFMPEG_PATH || "ffmpeg";
const RATE = 44100;
const root = process.cwd();
const outDir = path.join(root, "public", "drums");
const src = process.argv[2] && path.join(path.resolve(process.argv[2]), "Samples");
if (!src) {
  console.error("Usage: npm run drums:build -- <virtuosity_drums directory>");
  process.exit(1);
}

const db = (v) => 10 ** (v / 20);
const rr = (name, layer, count) => Array.from({ length: count }, (_, i) => `${name}_vl${layer}_rr${i + 1}`);
const vl = (name, ...layers) => layers.map((l) => `${name}_center_vl${l}`);

// mics: dB per mic. pitch: playback rate. level: loudness of a normal hit (dB).
// length: seconds. drive: soft saturation, which rounds off the sharpest peaks.
// onset: share of the peak that counts as the attack.
const CYMBAL_MICS = { oh: 0, room: -8, snaremic: -6 };
const TOM = {
  dir: "ltom", mics: { oh: 0, snaremic: 0, kickmic: 0, room: -9 }, level: -13, length: 1.3, drive: 1.2,
  eq: "equalizer=f=420:t=q:w=1:g=-4,equalizer=f=4000:t=q:w=0.8:g=4",
};
const VOICES = {
  kick: {
    dir: "kick", mics: { kickmic: 0, oh: 0, room: -9 }, pitch: 0.8, level: -9.5, length: 0.6, drive: 1.2,
    eq: "equalizer=f=65:t=q:w=1:g=2,equalizer=f=350:t=q:w=0.9:g=-6,equalizer=f=3200:t=q:w=0.7:g=9",
    layers: { ghost: rr("kick_snon", 2, 2), normal: rr("kick_snon", 3, 3), accent: rr("kick_snon", 4, 2) },
  },
  snare: {
    dir: "snare", mics: { snaremic: 0, oh: -3, room: -9, kickmic: 0 }, pitch: 0.94, level: -14, length: 0.8, drive: 1.6,
    eq: "highpass=f=90,equalizer=f=480:t=q:w=1.2:g=-3,equalizer=f=5000:t=q:w=0.7:g=3",
    layers: { ghost: vl("snare", 6, 8, 10), normal: vl("snare", 24, 26, 28, 30), accent: vl("snare", 34, 36) },
  },
  "cross-stick": {
    dir: "snare", mics: { snaremic: 0, oh: -3, room: -9 }, level: -18, length: 0.5, drive: 1.2, eq: "highpass=f=120",
    layers: {
      ghost: ["snare_crossstick_vl6"],
      normal: [10, 12, 14].map((l) => `snare_crossstick_vl${l}`),
      accent: ["snare_crossstick_vl16"],
    },
  },
  hihat: {
    dir: "hh", mics: CYMBAL_MICS, level: -27, length: 0.5, eq: "highpass=f=250",
    layers: { ghost: rr("hh_closed", 2, 2), normal: rr("hh_closed", 3, 4), accent: rr("hh_closed", 4, 2) },
  },
  "open-hihat": {
    dir: "hh", mics: CYMBAL_MICS, level: -25, length: 3, eq: "highpass=f=250",
    layers: { ghost: rr("hh_open", 2, 1), normal: rr("hh_open", 3, 3), accent: rr("hh_open", 4, 2) },
  },
  "hh-pedal": {
    dir: "hh", mics: CYMBAL_MICS, level: -28, length: 0.4, onset: 0.3, eq: "highpass=f=250",
    layers: { normal: rr("hh_pedal", 3, 3) },
  },
  tom1: { ...TOM, dir: "htom", pitch: 0.9, layers: { ghost: vl("htom", 6), normal: vl("htom", 10, 12), accent: vl("htom", 16) } },
  tom2: { ...TOM, pitch: 1.06, layers: { ghost: vl("ltom", 6), normal: vl("ltom", 10, 14), accent: vl("ltom", 16) } },
  tom3: { ...TOM, pitch: 0.8, length: 1.6, layers: { ghost: vl("ltom", 6), normal: vl("ltom", 10, 12), accent: vl("ltom", 16) } },
  ride: {
    dir: "ride", mics: CYMBAL_MICS, level: -26, length: 3.2, eq: "highpass=f=250",
    layers: { ghost: rr("ride_ride", 1, 1), normal: rr("ride_ride", 2, 3), accent: rr("ride_ride", 3, 2) },
  },
  crash: {
    dir: "crash", mics: CYMBAL_MICS, level: -18, length: 4, eq: "highpass=f=200",
    layers: { ghost: rr("crash_crash", 1, 1), normal: rr("crash_crash", 3, 2), accent: rr("crash_crash", 3, 3).slice(2) },
  },
};
// Loudness of each layer relative to a normal hit (dB). A real ghost note is
// quieter still; it stays audible on phone speakers here.
const LAYER_DB = { ghost: -12, normal: 0, accent: 4 };

/** Tuned, EQ'd stereo mix of one hit's mics (interleaved float samples). */
async function mixHit(voice, hit) {
  const mics = Object.entries(voice.mics);
  const inputs = mics.flatMap(([mic]) => ["-i", path.join(src, mic, voice.dir, `${mic}_${hit}.flac`)]);
  const each = mics.map(([, g], i) => `[${i}:a]aresample=${RATE},aformat=sample_fmts=flt:channel_layouts=stereo,volume=${g}dB[m${i}]`);
  const tune = voice.pitch ? `asetrate=${Math.round(RATE * voice.pitch)},aresample=${RATE},` : "";
  const graph = `${each.join(";")};${mics.map((_, i) => `[m${i}]`).join("")}amix=inputs=${mics.length}:normalize=0,${tune}${voice.eq}[out]`;
  const { stdout } = await run(
    FFMPEG,
    ["-v", "error", ...inputs, "-filter_complex", graph, "-map", "[out]", "-f", "f32le", "-ac", "2", "-ar", String(RATE), "-"],
    { encoding: "buffer", maxBuffer: 1 << 28 }
  );
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.byteLength));
}

const peakOf = (pcm) => pcm.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

/** Cut to 2 ms before the attack, and fade the tail out instead of gating it. */
function trim(pcm, seconds, onset) {
  const threshold = peakOf(pcm) * onset;
  const first = Math.floor(pcm.findIndex((v) => Math.abs(v) >= threshold) / 2);
  const start = Math.max(0, first - Math.round(0.002 * RATE));
  const frames = Math.min(pcm.length / 2 - start, Math.round(seconds * RATE));
  const out = new Float32Array(frames * 2);
  const fadeIn = 0.0015 * RATE;
  const fadeFrom = frames * 0.45;
  for (let i = 0; i < frames; i++) {
    const tail = i > fadeFrom ? Math.cos(((i - fadeFrom) / (frames - fadeFrom)) * (Math.PI / 2)) ** 2 : 1;
    const env = Math.min(1, i / fadeIn) * tail;
    out[i * 2] = pcm[(start + i) * 2] * env;
    out[i * 2 + 1] = pcm[(start + i) * 2 + 1] * env;
  }
  return out;
}

/** Loudest 50 ms (RMS, dB). */
function loudness(pcm) {
  const size = Math.round(0.05 * RATE) * 2;
  let sum = 0;
  let max = 0;
  for (let i = 0; i < pcm.length; i++) {
    sum += pcm[i] ** 2 - (i >= size ? pcm[i - size] ** 2 : 0);
    max = Math.max(max, sum);
  }
  return 10 * Math.log10(max / size);
}

async function encode(pcm, file) {
  const child = run(FFMPEG, [
    "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", String(RATE), "-i", "-",
    "-c:a", "libmp3lame", "-b:a", "112k", "-map_metadata", "-1", file,
  ]);
  child.child.stdin.end(Buffer.from(pcm.buffer));
  await child;
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) if (f.endsWith(".mp3")) rmSync(path.join(outDir, f));

const manifest = {};
const jobs = [];
for (const [id, voice] of Object.entries(VOICES)) {
  manifest[id] = {};
  for (const [layer, hits] of Object.entries(voice.layers)) {
    manifest[id][layer] = [];
    hits.forEach((hit, i) =>
      jobs.push(async () => {
        const pcm = trim(await mixHit(voice, hit), voice.length, voice.onset ?? 0.1);
        const peak = peakOf(pcm);
        const drive = voice.drive ?? 0;
        for (let k = 0; k < pcm.length; k++) {
          const v = pcm[k] / peak;
          pcm[k] = 0.84 * (drive ? Math.tanh(v * drive) / Math.tanh(drive) : v);
        }
        const file = `${id}-${layer}-${i + 1}.mp3`;
        await encode(pcm, path.join(outDir, file));
        const gain = db(voice.level + LAYER_DB[layer] - loudness(pcm));
        manifest[id][layer][i] = { file, gain: Number(gain.toFixed(3)) };
      })
    );
  }
}
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) await job();
}));
writeFileSync(path.join(root, "src", "lib", "drumSampleManifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`${readdirSync(outDir).filter((f) => f.endsWith(".mp3")).length} samples → public/drums/`);
