import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleView from "@/components/ArticleView";
import { blogArticles, getArticleBySlug } from "@/lib/articles";
import { pageSeo } from "@/lib/locales";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return blogArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};
  const { title, description } = article.en;
  return {
    title,
    description,
    openGraph: { type: "article", title, description, images: ["/ogp.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/ogp.png"] },
    ...pageSeo("en", `/blog/${slug}`),
  };
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();
  return <ArticleView article={article} lang="en" />;
}
