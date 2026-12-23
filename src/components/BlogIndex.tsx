import Link from "next/link";
import { blogArticles } from "@/lib/articles";
import { localePath } from "@/lib/locales";

const copy = {
  en: {
    title: "Blog and Tutorials",
    intro:
      "Practical guides to writing and reading drum sheet music, grooves, fills and practice routines, with notation examples you can play back in the free editor.",
    updated: "Updated",
    read: "Read article →",
  },
  ja: {
    title: "ブログ・チュートリアル",
    intro:
      "ドラム譜の書き方・読み方、グルーヴ、フィル、練習方法をまとめた記事です。譜例は無料のエディタで再生して確かめられます。",
    updated: "更新日",
    read: "記事を読む →",
  },
};

export default function BlogIndex({ lang }: { lang: "en" | "ja" }) {
  const text = copy[lang];
  return (
    <main className="legal-page content-page">
      <h1>{text.title}</h1>
      <p className="legal-intro">{text.intro}</p>
      <ol className="blog-list">
        {blogArticles.map((article) => {
          const item = article[lang];
          const href = localePath(lang, `/blog/${article.slug}`);
          return (
            <li key={article.slug} className="content-card blog-card">
              <h2>
                <Link href={href}>{item.title}</Link>
              </h2>
              <p>{item.description}</p>
              <p className="legal-updated">
                {text.updated}: <time dateTime={article.updatedAt}>{article.updatedAt}</time>
                {" · "}
                <Link href={href}>{text.read}</Link>
              </p>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
