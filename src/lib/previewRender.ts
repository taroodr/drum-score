// Shared between the in-browser preview (ScorePreview) and the build-time
// script that pre-renders the blog examples (scripts/render-article-scores.ts),
// so both draw notation the same way.

import type { FeedPreview } from "@/lib/communityFeed";
import { buildMusicXml, type NoteType } from "@/lib/musicXml";
import { TICKS_PER_BEAT } from "@/lib/scoreData";

const typeByCode: Record<string, NoteType> = {
  n: "normal",
  g: "ghost",
  a: "accent",
  f: "flam",
};

export function previewMusicXml(preview: FeedPreview) {
  return buildMusicXml({
    measures: preview.measures,
    beatsPerMeasure: preview.beatsPerMeasure,
    ticksPerBeat: TICKS_PER_BEAT,
    notes: new Map(
      preview.notes.map(([row, tick, duration, code]) => [
        `${row}:${tick}`,
        { duration, type: typeByCode[code] ?? "normal" },
      ])
    ),
    subdivisionsByBeat: preview.divisions,
  });
}

// Keep all measures on one line and let CSS scale it to the card.
export const PREVIEW_VEROVIO_OPTIONS = {
  scale: 40,
  breaks: "none",
  adjustPageWidth: true,
  adjustPageHeight: true,
  footer: "none",
  header: "none",
  pageMarginTop: 0,
  pageMarginBottom: 0,
  pageMarginLeft: 0,
  pageMarginRight: 0,
} as const;
