import DrumGrid from "@/components/DrumGridClient";
import { translate, type Locale } from "@/lib/i18n";

// Editor-only page (/editor). The heading is server-rendered so the page has
// real text for crawlers; the editor itself only renders in the browser.
export default function EditorPage({ lang }: { lang: string }) {
  return (
    <main className="editor-page">
      <h1 className="editor-page-title">{translate(lang as Locale, "hero.title")}</h1>
      <DrumGrid showHeader={false} />
    </main>
  );
}
