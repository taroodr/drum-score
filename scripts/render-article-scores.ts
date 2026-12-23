// Pre-renders the notation examples of the blog articles to static SVG files
// in public/blog-scores/, plus a size manifest, so article pages do not have
// to load the (large) Verovio engine in the browser.
//
// Run after changing an article's examples or the notation code:
//   npm run blog:scores

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import createVerovioModule from "verovio/wasm";
import { VerovioToolkit } from "verovio/esm";
import { blogArticles } from "@/lib/articles";
import { buildPreview } from "@/lib/communityFeed";
import { PREVIEW_VEROVIO_OPTIONS, previewMusicXml } from "@/lib/previewRender";
import type { SavedScoreData } from "@/lib/scoreData";
import { measuresScoreData } from "@/lib/workouts";

const root = process.cwd();
const outDir = path.join(root, "public", "blog-scores");
const manifestPath = path.join(root, "src", "lib", "articleScoreManifest.json");

const toolkit = new VerovioToolkit(await createVerovioModule());
toolkit.setOptions({ ...PREVIEW_VEROVIO_OPTIONS, svgViewBox: true });

mkdirSync(outDir, { recursive: true });
for (const file of readdirSync(outDir)) {
  if (file.endsWith(".svg")) rmSync(path.join(outDir, file));
}

const manifest: Record<string, { width: number; height: number; measures: number }> = {};
for (const article of blogArticles) {
  for (const [example, spec] of Object.entries(article.examples)) {
    const preview = buildPreview(measuresScoreData(spec) as SavedScoreData, 4);
    toolkit.loadData(previewMusicXml(preview));
    const svg = toolkit.renderToSVG(1);
    const match = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    if (!match) throw new Error(`No viewBox for ${article.slug}/${example}`);
    const key = `${article.slug}-${example}`;
    writeFileSync(path.join(outDir, `${key}.svg`), svg);
    manifest[key] = {
      width: Math.round(Number(match[1])),
      height: Math.round(Number(match[2])),
      measures: preview.measures,
    };
  }
}
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Rendered ${Object.keys(manifest).length} examples to public/blog-scores/`);
