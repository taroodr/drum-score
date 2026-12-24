// Shared definitions for the saved score format.
//
// Time is measured in ticks. One beat (a quarter note) is TICKS_PER_BEAT
// ticks, chosen so that every supported division (2, 3, 4, 6, 8) lands on
// whole ticks. Scores saved before version 9 used 12 ticks per beat and are
// upgraded on load by doubling every tick and duration.

export const TICKS_PER_BEAT = 24;
export const SCORE_DATA_VERSION = 9;

/**
 * One-shot hand-off of a score into the editor (e.g. "Edit This Score" on a
 * community page). The editor loads it once and removes it.
 */
export const EDITOR_HANDOFF_KEY = "drum-score:handoff";

/** Optional field of the handoff: the cloud score it came from, so saving overwrites it. */
export type HandoffCloudScore = {
  id: string;
  title: string;
  isPublic?: boolean;
  publicId?: string | null;
  authorNameVisible?: boolean;
  tags?: string[];
};
/**
 * Where the old "save in browser" feature kept a score. Saving is cloud-only
 * now: the editor still opens a score found here, and removes it after the
 * first successful cloud save, so nobody loses work.
 */
export const LEGACY_LOCAL_SAVE_KEY = "drum-score:v1";
const LEGACY_TICKS_PER_BEAT = 12;

/** Divisions offered in the editor, in menu order. */
export const DIVISION_OPTIONS = [2, 3, 4, 6, 8] as const;
export type Division = (typeof DIVISION_OPTIONS)[number];
export const DEFAULT_DIVISION: Division = 4;

export const isDivision = (value: unknown): value is Division =>
  typeof value === "number" &&
  (DIVISION_OPTIONS as readonly number[]).includes(value);

export type SavedNote = {
  row: number;
  tick: number;
  duration: number;
  type?: string;
};

export type SavedScoreData = {
  version: number;
  measures: number;
  beatsPerMeasure: number;
  subdivisions: number;
  notes: (SavedNote | string)[];
  subdivisionsPerMeasure?: number[];
  subdivisionsPerBeat?: number[];
  tripletBeats?: string[];
};

/**
 * Bring saved data from any older version up to the current tick resolution.
 * Version 1 stores column indexes, which callers already convert with the
 * current resolution, so it is returned unchanged.
 */
export function upgradeSavedGrid<T extends SavedScoreData>(data: T): T {
  if (!data || typeof data !== "object") return data;
  if (typeof data.version !== "number" || data.version < 1) return data;
  if (data.version >= SCORE_DATA_VERSION || data.version === 1) return data;

  const scale = TICKS_PER_BEAT / LEGACY_TICKS_PER_BEAT;
  const fallbackSubdivisions =
    typeof data.subdivisions === "number" && data.subdivisions > 0
      ? data.subdivisions
      : DEFAULT_DIVISION;
  const notes = (Array.isArray(data.notes) ? data.notes : []).flatMap(
    (note): SavedNote[] => {
      if (typeof note === "string") {
        const [rowStr, tickStr] = note.split(":");
        const row = Number(rowStr);
        const tick = Number(tickStr);
        if (Number.isNaN(row) || Number.isNaN(tick)) return [];
        return [
          {
            row,
            tick: tick * scale,
            duration: Math.round(TICKS_PER_BEAT / fallbackSubdivisions),
            type: "normal",
          },
        ];
      }
      if (typeof note !== "object" || note === null) return [];
      return [
        {
          ...note,
          tick: note.tick * scale,
          duration: note.duration * scale,
        },
      ];
    }
  );
  return { ...data, version: SCORE_DATA_VERSION, notes };
}

/** Per-beat divisions for a score, falling back to older per-measure data. */
export function divisionsPerBeat(data: SavedScoreData): number[] {
  const measures = Math.max(1, data.measures || 1);
  const beats = data.beatsPerMeasure || 4;
  const total = measures * beats;
  const fallback = isDivision(data.subdivisions)
    ? data.subdivisions
    : DEFAULT_DIVISION;
  if (data.subdivisionsPerBeat?.length === total) {
    return data.subdivisionsPerBeat.map((value) =>
      isDivision(value) ? value : fallback
    );
  }
  if (data.subdivisionsPerMeasure?.length === measures) {
    return Array.from({ length: total }, (_, index) => {
      const value = data.subdivisionsPerMeasure?.[Math.floor(index / beats)];
      return isDivision(value) ? value : fallback;
    });
  }
  return Array.from({ length: total }, () => fallback);
}

/**
 * The coarsest division that puts every given in-beat tick on a grid line.
 * Used when a score arrives without division data (e.g. from MusicXML).
 */
export function inferDivision(ticksInBeat: number[]): Division {
  if (ticksInBeat.length === 0) return DEFAULT_DIVISION;
  const order: Division[] = [4, 3, 8, 6];
  for (const division of order) {
    const step = TICKS_PER_BEAT / division;
    if (ticksInBeat.every((tick) => tick % step === 0)) return division;
  }
  return 8;
}
