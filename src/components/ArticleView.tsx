import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { blogArticles, type Article, type ArticleBlock } from "@/lib/articles";
import scoreManifest from "@/lib/articleScoreManifest.json";
import { localePath } from "@/lib/locales";
import { getOfficialScoreLinks } from "@/lib/officialScores";
import { articleSchema, breadcrumbList, faqPage } from "@/lib/structuredData";

const labels = {
  en: {
    blog: "Blog",
    updated: "Updated",
    faq: "FAQ",
    drills: "Practice these in the editor",
    drillsLead: "Official sample scores you can play back and copy into the editor:",
    tryTitle: "Try it in the free editor",
    tryBody: "Write the examples from this article, play them back, and export to PDF or MIDI.",
    tryCta: "Open the editor",
    more: "More articles",
  },
  ja: {
    blog: "ブログ",
    updated: "更新日",
    faq: "よくある質問",
    drills: "エディタで練習する",
    drillsLead: "再生したりエディタにコピーしたりできる、公式サンプル譜面です。",
    tryTitle: "無料のエディタで試す",
    tryBody: "この記事の譜例を自分で書いて再生し、PDF や MIDI に書き出せます。",
    tryCta: "エディタを開く",
    more: "ほかの記事",
  },
};

function Block({ block, article, lang }: { block: ArticleBlock; article: Article; lang: "en" | "ja" }) {
  switch (block.type) {
    case "p":
      return <p>{block.text}</p>;
    case "ul":
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case "tip":
      return <p className="article-tip">{block.text}</p>;
    case "link":
      return (
        <p className="article-link">
          <Link href={localePath(lang, `/blog/${block.slug}`)}>{block.text} →</Link>
        </p>
      );
    case "download":
      return (
        <div className="article-download">
          <ul>
            {block.files.map((file) => (
              <li key={file.href}>
                <a href={file.href} download>
                  {file.label}
                </a>
              </li>
            ))}
          </ul>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={block.preview.src}
            width={block.preview.width}
            height={block.preview.height}
            alt={block.preview.alt}
            decoding="async"
          />
        </div>
      );
    case "score": {
      // Pre-rendered by scripts/render-article-scores.ts (npm run blog:scores).
      const key = `${article.slug}-${block.example}`;
      const size = (scoreManifest as Record<string, { width: number; height: number; measures: number }>)[key];
      return (
        <figure className="article-score">
          <div className="feed-score">
            {size ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="article-score-img"
                src={`/blog-scores/${key}.svg`}
                width={size.width}
                height={size.height}
                alt={block.caption}
                loading="lazy"
                decoding="async"
                style={{ ["--preview-measures" as string]: size.measures }}
              />
            ) : null}
          </div>
          <figcaption>{block.caption}</figcaption>
        </figure>
      );
    }
  }
}

export default async function ArticleView({ article, lang }: { article: Article; lang: "en" | "ja" }) {
  const copy = article[lang];
  const text = labels[lang];
  const path = localePath(lang, `/blog/${article.slug}`);
  const drills = await getOfficialScoreLinks(article.relatedDrills);
  // The next three articles in the list, wrapping around, so every article gets linked.
  const index = blogArticles.findIndex((item) => item.slug === article.slug);
  const others = [1, 2, 3].map((step) => blogArticles[(index + step) % blogArticles.length]);

  return (
    <main className="legal-page content-page article-page">
      <JsonLd
        data={[
          articleSchema({
            path,
            headline: copy.title,
            description: copy.description,
            datePublished: article.publishedAt,
            dateModified: article.updatedAt,
            locale: lang,
          }),
          breadcrumbList([
            { name: "Drum Score Lab", path: localePath(lang) },
            { name: text.blog, path: localePath(lang, "/blog") },
            { name: copy.title, path },
          ]),
          ...(copy.faq.length > 0 ? [faqPage(copy.faq, lang)] : []),
        ]}
      />
      <p className="article-crumb">
        <Link href={localePath(lang, "/blog")}>{text.blog}</Link>
      </p>
      <h1>{copy.title}</h1>
      <p className="legal-updated">
        {text.updated}: <time dateTime={article.updatedAt}>{article.updatedAt}</time>
      </p>
      <p className="legal-intro">{copy.intro}</p>

      {copy.sections.map((section) => (
        <section key={section.heading} className="legal-section">
          <h2>{section.heading}</h2>
          {section.blocks.map((block, index) => (
            <Block key={index} block={block} article={article} lang={lang} />
          ))}
        </section>
      ))}

      {drills.length > 0 && (
        <section className="legal-section">
          <h2>{text.drills}</h2>
          <p>{text.drillsLead}</p>
          <ul>
            {drills.map((drill) => (
              <li key={drill.id}>
                <Link href={localePath(lang, `/community/scores/${drill.id}`)}>{drill.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {copy.faq.length > 0 && (
        <section className="legal-section">
          <h2>{text.faq}</h2>
          {copy.faq.map((item) => (
            <div key={item.question} className="article-faq">
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </div>
          ))}
        </section>
      )}

      <section className="article-cta">
        <h2>{text.tryTitle}</h2>
        <p>{text.tryBody}</p>
        <Link className="lp-btn lp-btn-primary" href={localePath(lang, "/editor")}>
          {text.tryCta}
        </Link>
      </section>

      <section className="legal-section">
        <h2>{text.more}</h2>
        <ul>
          {others.map((item) => (
            <li key={item.slug}>
              <Link href={localePath(lang, `/blog/${item.slug}`)}>{item[lang].title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
