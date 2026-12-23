import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleView from "@/components/ArticleView";
import { blogArticles, getArticleBySlug } from "@/lib/articles";
import { routeLocales, pageSeo } from "@/lib/locales";

type PageProps = {
  params: Promise<{ lang: string; slug: string }>;
};

export function generateStaticParams() {
  return routeLocales.flatMap((lang) =>
    blogArticles.map((article) => ({ lang, slug: article.slug }))
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolved = await params;
  const article = getArticleBySlug(resolved.slug);
  if (!article) return {};
  const copy = resolved.lang === "ja" ? article.ja : article.en;
  return {
    title: copy.title,
    description: copy.description,
    ...pageSeo(resolved.lang, `/blog/${resolved.slug}`),
  };
}

export default async function BlogArticlePage({ params }: PageProps) {
  const resolved = await params;
  const article = getArticleBySlug(resolved.slug);
  if (!article) notFound();
  return <ArticleView article={article} lang={resolved.lang === "ja" ? "ja" : "en"} />;
}
