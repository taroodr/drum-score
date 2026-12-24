import type { NoteType } from "@/lib/musicXml";
import manifest from "@/lib/drumSampleManifest.json";

// The acoustic kit: recordings of a real drum set (Virtuosity Drums, CC0) at
// several strengths, with a few takes of each. Built by
// scripts/build-drum-samples.mjs; used by the editor's playback and by the
// Instagram reel renderer.

type Layer = "ghost" | "normal" | "accent";
export type DrumSample = { file: string; gain: number };
/** One sample to play, `delay` seconds from the note's time. */
export type DrumHit = DrumSample & { delay: number };

const kit = manifest as Record<string, Partial<Record<Layer, DrumSample[]>> | undefined>;

export const DRUM_SAMPLE_DIR = "/drums/";
export const drumSampleFiles = Object.values(kit).flatMap((layers) =>
  Object.values(layers ?? {}).flatMap((takes) => (takes ?? []).map((take) => take.file))
);

/** Grace note of a flam: how far ahead of the main note it lands (seconds). */
const FLAM_LEAD = 0.03;
const FLAM_GRACE_GAIN = 1.3;
/** For a voice without a recording of the layer: the normal hit, scaled. */
const FALLBACK_GAIN: Record<Layer, number> = { ghost: 0.4, normal: 1, accent: 1.4 };
/** Random level difference between hits, either way (about 0.7 dB). */
const LEVEL_SPREAD = 0.08;

/** How long a choked open hi-hat takes to close (seconds). */
export const CHOKE_FADE = 0.04;
const HAT_VOICES = new Set(["hihat", "open-hihat", "hh-pedal"]);
/** Whether a hit on this voice closes an open hi-hat that is still ringing. */
export const chokesOpenHat = (voice: string) => HAT_VOICES.has(voice);

/** Drum kit instrument id (lib/drumKit) of a General MIDI drum note. */
export const midiToVoice = (midi: number): string | null => {
  switch (midi) {
    case 49:
      return "crash";
    case 51:
      return "ride";
    case 42:
      return "hihat";
    case 46:
      return "open-hihat";
    case 44:
      return "hh-pedal";
    case 48:
      return "tom1";
    case 45:
      return "tom2";
    case 43:
      return "tom3";
    case 38:
      return "snare";
    case 37:
      return "cross-stick";
    case 36:
      return "kick";
    default:
      return null;
  }
};

/**
 * Picks the samples for each note. It never plays the same take twice in a
 * row (when there is more than one) and varies the level slightly, so repeated
 * notes don't sound like a machine. Timing is left alone.
 */
export function createDrummer(random: () => number = Math.random) {
  const lastTake = new Map<string, number>();

  const pick = (voice: string, layer: Layer): DrumSample | null => {
    const layers = kit[voice];
    const recorded = layers?.[layer];
    const takes = recorded ?? layers?.normal;
    if (!takes?.length) return null;
    const key = `${voice}:${recorded ? layer : "normal"}`;
    const last = lastTake.get(key);
    let index = Math.floor(random() * (last === undefined ? takes.length : Math.max(1, takes.length - 1)));
    if (last !== undefined && takes.length > 1 && index >= last) index++;
    lastTake.set(key, index);
    const level = (recorded ? 1 : FALLBACK_GAIN[layer]) * (1 + (random() * 2 - 1) * LEVEL_SPREAD);
    return { file: takes[index].file, gain: takes[index].gain * level };
  };

  return (voice: string, type: NoteType): DrumHit[] => {
    const hits: DrumHit[] = [];
    if (type === "flam") {
      const grace = pick(voice, "ghost");
      if (grace) hits.push({ ...grace, gain: grace.gain * FLAM_GRACE_GAIN, delay: -FLAM_LEAD });
    }
    const main = pick(voice, type === "flam" ? "normal" : type);
    if (main) hits.push({ ...main, delay: 0 });
    return hits;
  };
}

/**
 * Where the attack starts in decoded audio, in frames. Some decoders leave the
 * MP3 encoder's silence at the start, which would play every hit late.
 */
export function attackFrame(channel: Float32Array, sampleRate: number): number {
  let peak = 0;
  for (const v of channel) peak = Math.max(peak, Math.abs(v));
  const first = channel.findIndex((v) => Math.abs(v) >= peak * 0.1);
  return Math.max(0, first - Math.round(0.002 * sampleRate));
}

export type LoadedSample = { buffer: AudioBuffer; offset: number };

export const loadDrumSamples = async (context: BaseAudioContext) => {
  const entries = await Promise.all(
    drumSampleFiles.map(async (file) => {
      const response = await fetch(DRUM_SAMPLE_DIR + file);
      if (!response.ok) {
        throw new Error(`Failed to fetch sample: ${file}`);
      }
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      const offset = attackFrame(buffer.getChannelData(0), buffer.sampleRate) / buffer.sampleRate;
      return [file, { buffer, offset }] as const;
    })
  );
  return new Map<string, LoadedSample>(entries);
};

/**
 * Output stage: a gentle bus compressor that glues the kit together and keeps
 * simultaneous loud hits (crash + kick + snare) from clipping.
 */
export function createDrumBus(context: BaseAudioContext): GainNode {
  const bus = context.createGain();
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -12;
  compressor.knee.value = 8;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.004;
  compressor.release.value = 0.12;
  const output = context.createGain();
  output.gain.value = DRUM_BUS_OUTPUT;
  bus.connect(compressor).connect(output).connect(context.destination);
  return bus;
}
const DRUM_BUS_OUTPUT = 0.7;
