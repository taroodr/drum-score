import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CommunityFeed from "@/components/CommunityFeed";
import JsonLd from "@/components/JsonLd";
import { blogArticles } from "@/lib/articles";
import { toFeedItem } from "@/lib/communityFeed";
import { listPublicScoresByTagServer } from "@/lib/firestorePublicServer";
import { isContentLocale, localePath, pageSeo } from "@/lib/locales";
import { breadcrumbList } from "@/lib/structuredData";
import { MIN_INDEXABLE_TAG_SCORES, TAGS, getTag, tagDescription, tagLabel } from "@/lib/tags";

/** Blog articles that explain a tag, linked from its page. */
const TAG_ARTICLES: Record<string, string[]> = {
  "8beat": ["8beat-practice", "basic-drum-beats"],
  "16beat": ["16beat-basics", "basic-drum-beats"],
  fill: ["drum-fill-basics"],
  shuffle: ["shuffle-triplet-groove", "basic-drum-beats"],
  "half-time": ["basic-drum-beats"],
  funk: ["basic-drum-beats", "16beat-basics"],
  jazz: ["basic-drum-beats", "shuffle-triplet-groove"],
  "bossa-nova": ["basic-drum-beats"],
  "open-hihat": ["16beat-basics"],
  "ghost-notes": ["16beat-basics"],
  beginner: ["basic-drum-beats", "8beat-practice", "drum-notation-reading", "how-to-write-drum-sheet-music"],
  rock: ["8beat-practice", "kick-drum-practice"],
};

const textLangOf = (lang: string) => (lang === "ja" ? "ja" : "en");

const headingOf = (id: string, lang: string) =>
  textLangOf(lang) === "ja" ? `${tagLabel(id, "ja")}のドラム譜` : `${tagLabel(id, "en")} drum scores`;

export async function tagPageMetadata(lang: string, id: string): Promise<Metadata> {
  const tag = getTag(id);
  if (!tag) return {};
  const scores = await listPublicScoresByTagServer(id);
  const textLang = textLangOf(lang);
  const seo = pageSeo(lang, `/community/tags/${id}`);
  // Few scores = a thin page: keep it out of search results until it fills up.
  const thin = scores.length < MIN_INDEXABLE_TAG_SCORES;
  return {
    title: `${headingOf(id, lang)} | Drum Score Lab`,
    description:
      textLang === "ja"
        ? `${tagDescription(tag, "ja")}無料のエディタでそのまま開いて再生・編集できます。（${scores.length}件）`
        : `${tagDescription(tag, "en")} Open any of them in the free editor to play back and edit. (${scores.length} scores)`,
    ...seo,
    ...(thin ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function TagPage({ lang, id }: { lang: string; id: string }) {
  const tag = getTag(id);
  if (!tag) notFound();
  const textLang = textLangOf(lang);
  const scores = await listPublicScoresByTagServer(id);
  const heading = headingOf(id, lang);
  const seoLang = isContentLocale(lang) ? lang : "en";
  const articles = (TAG_ARTICLES[id] ?? [])
    .map((slug) => blogArticles.find((article) => article.slug === slug))
    .filter((article): article is NonNullable<typeof article> => Boolean(article));
  const related = TAGS.filter((other) => other.group === tag.group && other.id !== id);

  return (
    <main className="legal-page content-page community-page">
      <JsonLd
        data={breadcrumbList([
          { name: "Drum Score Lab", path: localePath(seoLang) },
          { name: textLang === "ja" ? "公開コミュニティ譜面" : "Community Scores", path: localePath(seoLang, "/community/scores") },
          { name: heading, path: localePath(seoLang, `/community/tags/${id}`) },
        ])}
      />
      <p className="tag-page-eyebrow">
        <Link href={localePath(lang, "/community/scores")}>
          {textLang === "ja" ? "← コミュニティ譜面" : "← Community scores"}
        </Link>
      </p>
      <h1>{heading}</h1>
      <p className="legal-intro">
        {tagDescription(tag, textLang)}{" "}
        {textLang === "ja" ? `${scores.length}件の譜面があります。` : `${scores.length} ${scores.length === 1 ? "score" : "scores"}.`}
      </p>

      {articles.length > 0 && (
        <aside className="tag-page-articles">
          <h2>{textLang === "ja" ? "解説記事" : "Learn more"}</h2>
          <ul>
            {articles.map((article) => (
              <li key={article.slug}>
                <Link href={localePath(seoLang, `/blog/${article.slug}`)}>{article[textLang].title}</Link>
              </li>
            ))}
          </ul>
        </aside>
      )}

      {scores.length > 0 ? (
        <CommunityFeed lang={lang} initialItems={scores.map(toFeedItem)} initialNextPageToken={null} />
      ) : (
        <p className="feed-empty">
          {textLang === "ja"
            ? "このタグの譜面はまだありません。エディタで作って、保存するときにタグを付けて公開してみましょう。"
            : "No scores with this tag yet. Make one in the editor and add this tag when you publish it."}{" "}
          <Link href={localePath(lang, "/editor")}>{textLang === "ja" ? "エディタを開く →" : "Open the editor →"}</Link>
        </p>
      )}

      <nav className="tag-page-related" aria-label={textLang === "ja" ? "ほかのタグ" : "Other tags"}>
        <h2>{textLang === "ja" ? "ほかのタグ" : "Other tags"}</h2>
        <ul className="tag-chips">
          {related.map((other) => (
            <li key={other.id}>
              <Link href={localePath(lang, `/community/tags/${other.id}`)} className="tag-chip-link">
                #{tagLabel(other.id, textLang)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
