// Original practice drills used to seed the community page with
// official sample scores. Each drill is two measures of 4/4.
//
// Patterns are written per measure as lists of cell indexes on a grid of
// `division` cells per beat, e.g. with division 4 a measure has 16 cells
// (0 = beat 1, 2 = "&" of 1, 4 = beat 2 ...).

import { drumKit } from "@/lib/drumKit";
import { SCORE_DATA_VERSION, TICKS_PER_BEAT, type Division } from "@/lib/scoreData";

const BEATS = 4;

export type Voice = "hihat" | "open-hihat" | "snare" | "cross-stick" | "kick" | "crash" | "ride" | "tom1" | "tom2" | "tom3" | "hh-pedal";
export type NoteKind = "normal" | "ghost" | "accent" | "flam";

export type MeasureSpec = {
  /** Cells per beat for each of the four beats. */
  divisions: [Division, Division, Division, Division];
  /** Cell indexes (counted across the whole measure, beat by beat) per voice. */
  voices: Partial<Record<Voice, number[]>>;
  /** Cells of a voice to play as accent / ghost, keyed "voice:cell". */
  kinds?: Record<string, NoteKind>;
};

export type Workout = {
  slug: string;
  title: string;
  level: 1 | 2 | 3;
  measures: [MeasureSpec, MeasureSpec];
};

const rowOf = (voice: Voice) => {
  const instrument = drumKit.find((item) => item.id === voice);
  if (!instrument) throw new Error(`Unknown instrument: ${voice}`);
  return instrument.gridRow;
};

export const range = (from: number, to: number, step = 1) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** Four beats on the same division. */
export const all = (division: Division): MeasureSpec["divisions"] => [division, division, division, division];

// Common building blocks on a 16th-note grid (16 cells per measure).
export const HH8 = range(0, 14, 2);
export const HH16 = range(0, 15);
export const BACKBEAT = [4, 12];

// Building blocks on a triplet grid (12 cells per measure).
export const SHUFFLE_HH = [0, 2, 3, 5, 6, 8, 9, 11];
export const TRIPLET_BACKBEAT = [3, 9];

/** Left-hand snare of a paradiddle bar: backbeats accented, the rest ghosted. */
export const PARADIDDLE_SNARE: Record<string, NoteKind> = {
  "snare:1": "ghost",
  "snare:4": "accent",
  "snare:6": "ghost",
  "snare:9": "ghost",
  "snare:12": "accent",
  "snare:14": "ghost",
};

const kick16 = (cellsA: number[], cellsB: number[]): [MeasureSpec, MeasureSpec] => [
  { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: cellsA } },
  { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: cellsB } },
];

export const workouts: Workout[] = [
  // ----- Kick drills: 8th-note hi-hat, backbeat snare, moving kick -----
  { slug: "kick-drill-01", title: "Kick Drill 01 · Downbeats", level: 1, measures: kick16([0, 8], [0, 8, 10]) },
  { slug: "kick-drill-02", title: "Kick Drill 02 · The & of 1", level: 1, measures: kick16([0, 2, 8], [0, 2, 8, 10]) },
  { slug: "kick-drill-03", title: "Kick Drill 03 · The & of 2", level: 1, measures: kick16([0, 6, 8], [0, 6, 8, 14]) },
  { slug: "kick-drill-04", title: "Kick Drill 04 · First 16th offbeat", level: 1, measures: kick16([0, 3, 8], [0, 3, 8, 11]) },
  { slug: "kick-drill-05", title: "Kick Drill 05 · Doubles on 3", level: 1, measures: kick16([0, 8, 9], [0, 1, 8, 9]) },
  { slug: "kick-drill-06", title: "Kick Drill 06 · Pushed 3", level: 2, measures: kick16([0, 7, 10], [0, 7, 10, 15]) },
  { slug: "kick-drill-07", title: "Kick Drill 07 · The 'e' counts", level: 2, measures: kick16([0, 5, 8, 13], [0, 5, 8, 10, 13]) },
  { slug: "kick-drill-08", title: "Kick Drill 08 · Dotted-8th kick", level: 2, measures: kick16([0, 3, 6, 9, 12], [0, 3, 6, 9, 14]) },
  { slug: "kick-drill-09", title: "Kick Drill 09 · Doubles everywhere", level: 2, measures: kick16([0, 1, 8, 9, 14], [0, 1, 6, 8, 9, 14, 15]) },
  {
    slug: "kick-drill-10",
    title: "Kick Drill 10 · 16th hi-hat, offbeat kick",
    level: 2,
    measures: [
      { divisions: all(4), voices: { hihat: HH16, snare: BACKBEAT, kick: [0, 7, 10] }, kinds: accentHats(HH8) },
      { divisions: all(4), voices: { hihat: HH16, snare: BACKBEAT, kick: [0, 3, 7, 10, 15] }, kinds: accentHats(HH8) },
    ],
  },
  {
    slug: "kick-drill-11",
    title: "Kick Drill 11 · Shuffle kick",
    level: 2,
    measures: [
      { divisions: all(3), voices: { hihat: SHUFFLE_HH, snare: TRIPLET_BACKBEAT, kick: [0, 6] } },
      { divisions: all(3), voices: { hihat: SHUFFLE_HH, snare: TRIPLET_BACKBEAT, kick: [0, 5, 6, 11] } },
    ],
  },
  {
    slug: "kick-drill-12",
    title: "Kick Drill 12 · Triplet pickups",
    level: 3,
    measures: [
      { divisions: all(3), voices: { hihat: SHUFFLE_HH, snare: TRIPLET_BACKBEAT, kick: [0, 2, 6, 8] } },
      { divisions: all(3), voices: { hihat: SHUFFLE_HH, snare: TRIPLET_BACKBEAT, kick: [0, 1, 2, 6, 7, 8] } },
    ],
  },
  {
    slug: "kick-drill-13",
    title: "Kick Drill 13 · Mixed 16ths and triplets",
    level: 3,
    measures: [
      // Beats 1-3 in 16ths (cells 0-11), beat 4 as a triplet (cells 12-14).
      { divisions: [4, 4, 4, 3], voices: { hihat: [0, 2, 4, 6, 8, 10, 12, 14], snare: [4, 12], kick: [0, 3, 8, 13, 14] } },
      { divisions: [4, 4, 4, 3], voices: { hihat: [0, 2, 4, 6, 8, 10, 12, 14], snare: [4, 12], kick: [0, 3, 8, 11, 13, 14] } },
    ],
  },
  {
    slug: "kick-drill-14",
    title: "Kick Drill 14 · Sextuplet doubles",
    level: 3,
    measures: [
      // Beats 1-3 in 16ths (cells 0-11), beat 4 as a sextuplet (cells 12-17).
      { divisions: [4, 4, 4, 6], voices: { hihat: [0, 2, 4, 6, 8, 10, 12, 15], snare: [4, 12], kick: [0, 8, 10, 13, 14] } },
      { divisions: [4, 4, 4, 6], voices: { hihat: [0, 2, 4, 6, 8, 10, 12, 15], snare: [4, 12], kick: [0, 3, 8, 10, 13, 14, 16, 17] } },
    ],
  },
  {
    slug: "kick-drill-15",
    title: "Kick Drill 15 · 32nd-note kick flicks",
    level: 3,
    measures: [
      // Beat 3 in 32nds (cells 8-15), the rest in 16ths.
      { divisions: [4, 4, 8, 4], voices: { hihat: [0, 2, 4, 6, 8, 12, 16, 18], snare: [4, 16], kick: [0, 8, 9, 14] } },
      { divisions: [4, 4, 8, 4], voices: { hihat: [0, 2, 4, 6, 8, 12, 16, 18], snare: [4, 16], kick: [0, 3, 8, 9, 14, 15, 19] } },
    ],
  },

  // ----- Hi-hat drills: steady kick and snare, changing hi-hat -----
  {
    slug: "hihat-drill-01",
    title: "Hi-Hat Drill 01 · Accented 16ths",
    level: 1,
    measures: [
      { divisions: all(4), voices: { hihat: HH16, snare: BACKBEAT, kick: [0, 8] }, kinds: accentHats([0, 4, 8, 12]) },
      { divisions: all(4), voices: { hihat: HH16, snare: BACKBEAT, kick: [0, 8, 10] }, kinds: accentHats(HH8) },
    ],
  },
  {
    slug: "hihat-drill-02",
    title: "Hi-Hat Drill 02 · Open hi-hat on the &",
    level: 1,
    measures: [
      { divisions: all(4), voices: { hihat: [0, 2, 4, 6, 8, 10, 12], "open-hihat": [14], snare: BACKBEAT, kick: [0, 8] } },
      { divisions: all(4), voices: { hihat: [0, 4, 8, 12], "open-hihat": [6, 14], snare: BACKBEAT, kick: [0, 8, 10] } },
    ],
  },
  {
    slug: "hihat-drill-03",
    title: "Hi-Hat Drill 03 · Gallop hi-hat",
    level: 2,
    measures: [
      { divisions: all(4), voices: { hihat: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15], snare: BACKBEAT, kick: [0, 8] } },
      { divisions: all(4), voices: { hihat: [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14], snare: BACKBEAT, kick: [0, 7, 10] } },
    ],
  },
  {
    slug: "hihat-drill-04",
    title: "Hi-Hat Drill 04 · Triplet hi-hat",
    level: 2,
    measures: [
      { divisions: all(3), voices: { hihat: range(0, 11), snare: TRIPLET_BACKBEAT, kick: [0, 6] }, kinds: accentHats([0, 3, 6, 9]) },
      { divisions: all(3), voices: { hihat: range(0, 11), snare: TRIPLET_BACKBEAT, kick: [0, 5, 6, 8] }, kinds: accentHats([0, 3, 6, 9]) },
    ],
  },
  {
    slug: "hihat-drill-05",
    title: "Hi-Hat Drill 05 · 16ths into sextuplets",
    level: 3,
    measures: [
      // Beats 1 and 3 in 16ths, beats 2 and 4 as sextuplets.
      // Cells: beat 1 = 0-3, beat 2 = 4-9, beat 3 = 10-13, beat 4 = 14-19.
      { divisions: [4, 6, 4, 6], voices: { hihat: [0, 1, 2, 3, ...range(4, 9), 10, 11, 12, 13, ...range(14, 19)], snare: [4, 14], kick: [0, 10] }, kinds: accentHats([0, 4, 10, 14]) },
      { divisions: [4, 6, 4, 6], voices: { hihat: [0, 2, ...range(4, 9), 10, 12, ...range(14, 19)], snare: [4, 14], kick: [0, 3, 10, 13] }, kinds: accentHats([0, 4, 10, 14]) },
    ],
  },

  // ----- Linear drills: hands and feet never play at the same time -----
  {
    slug: "linear-drill-01",
    title: "Linear Drill 01 · Paradiddle with kick",
    level: 2,
    // Paradiddle sticking (RLRR LRLL) with the second note of each double on the kick: RLRK LRLK.
    measures: [
      {
        divisions: all(4),
        voices: { crash: [0], hihat: [2, 5, 8, 10, 13], snare: [1, 4, 6, 9, 12, 14], kick: [3, 7, 11, 15] },
        kinds: { ...PARADIDDLE_SNARE, "hihat:8": "accent" },
      },
      {
        divisions: all(4),
        voices: { hihat: [0, 2, 5], tom1: [8, 10], tom3: [13], snare: [1, 4, 6, 9, 12, 14], kick: [3, 7, 11, 15] },
        kinds: { ...PARADIDDLE_SNARE, "hihat:0": "accent", "tom1:8": "accent" },
      },
    ],
  },
];

export function accentHats(cells: number[]): Record<string, NoteKind> {
  return Object.fromEntries(cells.map((cell) => [`hihat:${cell}`, "accent" as const]));
}

/** Tick of a cell index within a measure, given the measure's divisions. */
const cellTick = (divisions: MeasureSpec["divisions"], cell: number) => {
  let remaining = cell;
  for (let beat = 0; beat < BEATS; beat += 1) {
    const division = divisions[beat];
    if (remaining < division) return beat * TICKS_PER_BEAT + remaining * (TICKS_PER_BEAT / division);
    remaining -= division;
  }
  throw new Error(`Cell ${cell} is outside the measure`);
};

const cellStep = (divisions: MeasureSpec["divisions"], cell: number) => {
  let remaining = cell;
  for (let beat = 0; beat < BEATS; beat += 1) {
    if (remaining < divisions[beat]) return TICKS_PER_BEAT / divisions[beat];
    remaining -= divisions[beat];
  }
  return TICKS_PER_BEAT / 4;
};

/** Saved-score data (format version 9) for any list of 4/4 measures. */
export function measuresScoreData(measures: readonly MeasureSpec[]) {
  const notes: { row: number; tick: number; duration: number; type: NoteKind }[] = [];
  const subdivisionsPerBeat: number[] = [];
  measures.forEach((measure, measureIndex) => {
    subdivisionsPerBeat.push(...measure.divisions);
    const offset = measureIndex * BEATS * TICKS_PER_BEAT;
    (Object.entries(measure.voices) as [Voice, number[]][]).forEach(([voice, cells]) => {
      cells.forEach((cell) => {
        notes.push({
          row: rowOf(voice),
          tick: offset + cellTick(measure.divisions, cell),
          duration: cellStep(measure.divisions, cell),
          type: measure.kinds?.[`${voice}:${cell}`] ?? "normal",
        });
      });
    });
  });
  return {
    version: SCORE_DATA_VERSION as 9,
    measures: measures.length,
    beatsPerMeasure: BEATS,
    subdivisions: 4,
    subdivisionsPerBeat,
    notes,
  };
}

/** Saved-score data (format version 9) for a drill. */
export function workoutScoreData(workout: Workout) {
  return measuresScoreData(workout.measures);
}

// Tags for each official drill (see lib/tags.ts). The level tag comes from `level`.
const WORKOUT_TAGS: Record<string, string[]> = {
  "kick-drill-01": ["rock", "8beat"],
  "kick-drill-02": ["rock", "8beat"],
  "kick-drill-03": ["rock", "8beat"],
  "kick-drill-04": ["rock", "8beat", "16beat"],
  "kick-drill-05": ["rock", "8beat", "16beat"],
  "kick-drill-06": ["rock", "16beat"],
  "kick-drill-07": ["rock", "16beat"],
  "kick-drill-08": ["rock", "16beat"],
  "kick-drill-09": ["rock", "16beat"],
  "kick-drill-10": ["16beat"],
  "kick-drill-11": ["shuffle"],
  "kick-drill-12": ["shuffle"],
  "kick-drill-13": ["16beat", "shuffle"],
  "kick-drill-14": ["16beat"],
  "kick-drill-15": ["16beat"],
  "hihat-drill-01": ["16beat"],
  "hihat-drill-02": ["8beat", "open-hihat"],
  "hihat-drill-03": ["16beat"],
  "hihat-drill-04": ["shuffle"],
  "hihat-drill-05": ["16beat"],
  "linear-drill-01": ["funk", "16beat"],
};

const LEVEL_TAG = { 1: "beginner", 2: "intermediate", 3: "advanced" } as const;

export const workoutTags = (workout: Workout): string[] => [
  ...(WORKOUT_TAGS[workout.slug] ?? []),
  LEVEL_TAG[workout.level],
];
