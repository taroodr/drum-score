// Compact data for the community feed. Each item carries only what a
// feed card needs, including the first measures of the score for the
// notation preview, so pages stay small.

import type { PublicScore } from "@/lib/firestore";
import { isOfficialOwner } from "@/lib/official";
import {
  TICKS_PER_BEAT,
  divisionsPerBeat,
  upgradeSavedGrid,
  type SavedScoreData,
} from "@/lib/scoreData";

export const FEED_PAGE_SIZE = 20;
export const PREVIEW_MEASURES = 2;

const typeCodes = { normal: "n", ghost: "g", accent: "a", flam: "f" } as const;
export type FeedNoteCode = (typeof typeCodes)[keyof typeof typeCodes];

export type FeedPreview = {
  measures: number;
  beatsPerMeasure: number;
  divisions: number[];
  /** [row, tick, duration, type code] */
  notes: [number, number, number, FeedNoteCode][];
};

export type CommunityFeedItem = {
  id: string;
  title: string;
  official: boolean;
  author: {
    name: string | null;
    username: string | null;
    avatarUrl: string | null;
  } | null;
  /** Last update, which is also the feed order. */
  updatedAt: string;
  totalMeasures: number;
  beatsPerMeasure: number;
  tags: string[];
  preview: FeedPreview;
};

/** First measures of a saved score, in the compact preview format. */
export function buildPreview(raw: SavedScoreData, maxMeasures = PREVIEW_MEASURES): FeedPreview {
  const data = upgradeSavedGrid(raw);
  const beats = data.beatsPerMeasure || 4;
  const totalMeasures = Math.max(1, data.measures || 1);
  const measures = Math.min(maxMeasures, totalMeasures);
  const endTick = measures * beats * TICKS_PER_BEAT;
  const notes: FeedPreview["notes"] = [];
  (Array.isArray(data.notes) ? data.notes : []).forEach((note) => {
    if (typeof note !== "object" || note === null) return;
    if (typeof note.row !== "number" || typeof note.tick !== "number") return;
    if (note.tick < 0 || note.tick >= endTick) return;
    const code = typeCodes[(note.type as keyof typeof typeCodes) ?? "normal"] ?? "n";
    notes.push([note.row, note.tick, note.duration || TICKS_PER_BEAT / 4, code]);
  });
  return {
    measures,
    beatsPerMeasure: beats,
    divisions: divisionsPerBeat(data).slice(0, measures * beats),
    notes,
  };
}

export function toFeedItem(score: PublicScore): CommunityFeedItem {
  const data = upgradeSavedGrid(score.data as SavedScoreData);
  const beats = data.beatsPerMeasure || 4;
  const totalMeasures = Math.max(1, data.measures || 1);
  const showAuthor =
    score.authorNameVisible &&
    !!(score.authorDisplayNameSnapshot || score.authorUsernameSnapshot);
  return {
    id: score.id,
    title: score.title,
    official: isOfficialOwner(score.ownerUid),
    author: showAuthor
      ? {
          name: score.authorDisplayNameSnapshot,
          username: score.authorUsernameSnapshot,
          avatarUrl: score.authorAvatarUrlSnapshot,
        }
      : null,
    updatedAt: score.updatedAt.toISOString(),
    totalMeasures,
    beatsPerMeasure: beats,
    tags: score.tags ?? [],
    preview: buildPreview(score.data as SavedScoreData),
  };
}
