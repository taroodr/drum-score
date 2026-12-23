// Playback feel: shift each instrument group a few milliseconds off the grid.
// Positive = behind the beat (laid back), negative = ahead (pushing).
//
// Used by the editor's playback (useAudioPlayback) and by the Instagram reel
// renderer (scripts/render-instagram-reels.ts). Notation, PDF and MIDI export
// always stay on the grid.

export const GROOVE_GROUPS = ["kick", "snare", "hihat", "tom", "cymbal"] as const;
export type GrooveGroup = (typeof GROOVE_GROUPS)[number];
export type GrooveOffsets = Record<GrooveGroup, number>;

export const GROOVE_MIN_MS = -30;
export const GROOVE_MAX_MS = 60;

export const GROOVE_PRESETS = {
  straight: { kick: 0, snare: 0, hihat: 0, tom: 0, cymbal: 0 },
  // Backbeat dragged, hats slightly late, kick close to the grid.
  laidback: { kick: 0, snare: 25, hihat: 10, tom: 15, cymbal: 10 },
  deep: { kick: 8, snare: 45, hihat: 20, tom: 30, cymbal: 18 },
} as const satisfies Record<string, GrooveOffsets>;
export type GroovePreset = keyof typeof GROOVE_PRESETS;
export const GROOVE_PRESET_NAMES = Object.keys(GROOVE_PRESETS) as GroovePreset[];

/** Group of a General MIDI drum note (as used by lib/midi and lib/drumSamples). */
export function grooveGroupOfMidi(midi: number): GrooveGroup | null {
  switch (midi) {
    case 36:
      return "kick";
    case 37:
    case 38:
      return "snare";
    case 42:
    case 44:
    case 46:
      return "hihat";
    case 43:
    case 45:
    case 48:
      return "tom";
    case 49:
    case 51:
      return "cymbal";
    default:
      return null;
  }
}

/** Group of a drum kit instrument id (lib/drumKit). */
export function grooveGroupOfInstrument(id: string): GrooveGroup | null {
  if (id === "kick") return "kick";
  if (id === "snare" || id === "cross-stick") return "snare";
  if (id === "hihat" || id === "open-hihat" || id === "hh-pedal") return "hihat";
  if (id === "tom1" || id === "tom2" || id === "tom3") return "tom";
  if (id === "crash" || id === "ride") return "cymbal";
  return null;
}

const clampMs = (ms: number) => Math.min(GROOVE_MAX_MS, Math.max(GROOVE_MIN_MS, Math.round(ms)));

/** Offset in seconds for a group (0 for unknown instruments). */
export function grooveOffsetSeconds(offsets: GrooveOffsets, group: GrooveGroup | null): number {
  return group ? clampMs(offsets[group] ?? 0) / 1000 : 0;
}

/** Most negative offset in seconds (≤ 0): playback must start that much later. */
export function grooveLeadSeconds(offsets: GrooveOffsets): number {
  return Math.min(0, ...GROOVE_GROUPS.map((g) => clampMs(offsets[g] ?? 0))) / 1000;
}

/** The preset these offsets match exactly, or "custom". */
export function groovePresetOf(offsets: GrooveOffsets): GroovePreset | "custom" {
  const match = GROOVE_PRESET_NAMES.find((name) =>
    GROOVE_GROUPS.every((g) => GROOVE_PRESETS[name][g] === offsets[g])
  );
  return match ?? "custom";
}

/** Parse stored offsets; anything invalid falls back to straight. */
export function parseGrooveOffsets(value: unknown): GrooveOffsets {
  const base: GrooveOffsets = { ...GROOVE_PRESETS.straight };
  if (!value || typeof value !== "object") return base;
  for (const g of GROOVE_GROUPS) {
    const v = (value as Record<string, unknown>)[g];
    if (typeof v === "number" && Number.isFinite(v)) base[g] = clampMs(v);
  }
  return base;
}
