import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { articleSchema, breadcrumbList } from "@/lib/structuredData";
import { notFound } from "next/navigation";
import { getTutorialBySlug, tutorialArticles } from "@/lib/content";
import { pageSeo } from "@/lib/locales";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return tutorialArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getTutorialBySlug(slug);
  if (!article) return {};

  return {
    title: article.en.title,
    description: article.en.description,
    ...pageSeo("en", `/blog/${slug}`),
  };
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getTutorialBySlug(slug);
  if (!article) {
    notFound();
  }

  return (
    <main className="legal-page content-page">
      <JsonLd
        data={[
          articleSchema({
            path: `/blog/${slug}`,
            headline: article.en.title,
            description: article.en.description,
            datePublished: article.updatedAt,
            dateModified: article.updatedAt,
            locale: "en",
          }),
          breadcrumbList([
            { name: "Drum Score Lab", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: article.en.title, path: `/blog/${slug}` },
          ]),
        ]}
      />
      <h1>{article.en.title}</h1>
      <p className="legal-updated">Updated: {article.updatedAt}</p>
      <p className="legal-intro">{article.en.intro}</p>
      <section className="legal-section">
        <h2>Practice Steps</h2>
        <ul>
          {article.en.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
