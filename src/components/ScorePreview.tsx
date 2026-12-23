"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { VerovioToolkit } from "verovio/esm";
import type { FeedPreview } from "@/lib/communityFeed";
import { PREVIEW_VEROVIO_OPTIONS, previewMusicXml } from "@/lib/previewRender";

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

type Props = {
  id: string;
  preview: FeedPreview;
  label: string;
};

export default function ScorePreview({ id, preview, label }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [svg, setSvg] = useState<string | null>(() => svgCache.get(id) ?? null);
  const [visible, setVisible] = useState(false);

  const musicXml = useMemo(() => previewMusicXml(preview), [preview]);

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
        toolkit.setOptions({ ...PREVIEW_VEROVIO_OPTIONS });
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
