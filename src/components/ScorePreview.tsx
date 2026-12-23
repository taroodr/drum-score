"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { VerovioToolkit } from "verovio/esm";
import { buildMusicXml, type NoteType } from "@/lib/musicXml";
import { TICKS_PER_BEAT } from "@/lib/scoreData";
import type { FeedPreview } from "@/lib/communityFeed";

// One Verovio engine shared by every preview on the page. The wasm module
// is large, so it is loaded once, on first use.
let toolkitPromise: Promise<VerovioToolkit> | null = null;
const getToolkit = () => {
  if (!toolkitPromise) {
    toolkitPromise = Promise.all([
      import("verovio/wasm"),
      import("verovio/esm"),
    ]).then(async ([wasm, esm]) => {
      const verovioModule = await wasm.default();
      return new esm.VerovioToolkit(verovioModule);
    });
  }
  return toolkitPromise;
};

// Rendered SVG by preview key, so scrolling back does not render again.
const svgCache = new Map<string, string>();

const typeByCode: Record<string, NoteType> = {
  n: "normal",
  g: "ghost",
  a: "accent",
  f: "flam",
};

type Props = {
  id: string;
  preview: FeedPreview;
  label: string;
};

export default function ScorePreview({ id, preview, label }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [svg, setSvg] = useState<string | null>(() => svgCache.get(id) ?? null);
  const [visible, setVisible] = useState(false);

  const musicXml = useMemo(
    () =>
      buildMusicXml({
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
      }),
    [preview]
  );

  useEffect(() => {
    if (svg || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [svg]);

  useEffect(() => {
    if (!visible || svg) return;
    let cancelled = false;
    getToolkit()
      .then((toolkit) => {
        if (cancelled) return;
        // Keep both measures on one line and let CSS scale it to the card.
        toolkit.setOptions({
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
        });
        toolkit.loadData(musicXml);
        const rendered = toolkit.renderToSVG(1);
        svgCache.set(id, rendered);
        setSvg(rendered);
      })
      .catch((error) => console.error("Score preview failed", error));
    return () => {
      cancelled = true;
    };
  }, [visible, svg, musicXml, id]);

  return (
    <div
      ref={ref}
      className={`score-preview ${svg ? "ready" : ""}`}
      // Keep short examples at a natural size instead of stretching them.
      style={{ ["--preview-measures" as string]: preview.measures }}
      role="img"
      aria-label={label}
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}
