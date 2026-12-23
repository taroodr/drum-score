import type { Metadata } from "next";
import BlogIndex from "@/components/BlogIndex";
import { routeLocales, pageSeo } from "@/lib/locales";

type PageProps = {
  params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
  return routeLocales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolved = await params;
  const lang = resolved.lang === "ja" ? "ja" : "en";
  return {
    title: lang === "ja" ? "ドラムのブログ・チュートリアル | Drum Score Lab" : "Drum Blog and Tutorials | Drum Score Lab",
    description:
      lang === "ja"
        ? "ドラム譜の書き方・読み方、8ビート・16ビート、フィル、シャッフル、キックの練習方法を譜例つきで解説する記事の一覧です。"
        : "Guides to writing and reading drum sheet music, 8-beat and 16-beat grooves, fills, shuffles and kick drum practice, with notation examples.",
    ...pageSeo(resolved.lang, "/blog"),
  };
}

export default async function BlogIndexPage({ params }: PageProps) {
  const resolved = await params;
  return <BlogIndex lang={resolved.lang === "ja" ? "ja" : "en"} />;
}
