import { blogArticles } from "@/lib/articles";
import { faqContent } from "@/lib/content";
import { localePath, supportedLocales } from "@/lib/locales";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const url = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

// /llms.txt (https://llmstxt.org): a plain-Markdown map of the site for AI
// assistants. Generated from the same data as the pages so it stays in sync.
export function GET() {
  const lines = [
    "# Drum Score Lab",
    "",
    "> Drum Score Lab is a free online drum notation editor that runs in the browser. Click a grid to place notes, play them back with drum samples, and export PDF, PNG or MIDI. No install or account needed; sign in with Google to save scores to the cloud and share them.",
    "",
    "- Price: free (no paid plan)",
    "- Platform: any modern web browser, desktop or mobile",
    "- Instruments: crash, ride, open/closed hi-hat, toms 1-3, snare, cross stick, kick, hi-hat pedal",
    "- Rhythm: each beat can be split into 8ths, triplets, 16ths, sextuplets or 32nds; normal, ghost, accent and flam notes",
    "- Export: PDF, PNG, MIDI",
    `- Interface languages: ${supportedLocales.length} (guides and FAQ in English and Japanese)`,
    "",
    "## Main pages",
    "",
    `- [Drum score editor](${url("/editor")}): the editor itself, full screen`,
    `- [Home](${url("/")}): what Drum Score Lab does and how to use it`,
    `- [Community scores](${url("/community/scores")}): drum scores shared by users, including official practice drills`,
    `- [FAQ](${url("/faq")}): common questions about the editor, notation and export`,
    `- [Blog](${url("/blog")}): drum notation and practice guides`,
    "",
    "## Guides",
    "",
    ...blogArticles.map(
      (a) => `- [${a.en.title}](${url(localePath("en", `/blog/${a.slug}`))}): ${a.en.description}`
    ),
    "",
    "## FAQ",
    "",
    ...faqContent.en.items.flatMap((item) => [`### ${item.question}`, "", item.answer, ""]),
    "## 日本語",
    "",
    `- [ドラム譜エディタ](${url("/ja/editor")}): 無料のオンラインドラム譜エディタ`,
    `- [トップ](${url("/ja")}): Drum Score Lab の紹介と使い方`,
    `- [よくある質問](${url("/ja/faq")})`,
    ...blogArticles.map(
      (a) => `- [${a.ja.title}](${url(localePath("ja", `/blog/${a.slug}`))}): ${a.ja.description}`
    ),
    "",
    "## Optional",
    "",
    `- [Contact](${url("/contact")})`,
    `- [Privacy policy](${url("/privacy")})`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
