import type { Metadata } from "next";
import { routeLocales, pageSeo } from "@/lib/locales";
import { listPublicScoresServer } from "@/lib/firestorePublicServer";
import { FEED_PAGE_SIZE, toFeedItem } from "@/lib/communityFeed";
import CommunityFeed from "@/components/CommunityFeed";
import AdBanner from "@/components/AdBanner";

type PageProps = {
  params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
  return routeLocales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolved = await params;
  const isJa = resolved.lang === "ja";
  return {
    title: isJa ? "公開コミュニティ譜面 | Drum Score Lab" : "Community Drum Scores | Drum Score Lab",
    description: isJa
      ? "ユーザーが公開したドラム譜面を一覧できます。"
      : "Browse public drum scores shared by all users.",
    ...pageSeo(resolved.lang, "/community/scores"),
  };
}

export default async function CommunityScoresPage({ params }: PageProps) {
  const resolved = await params;
  const isJa = resolved.lang === "ja";
  const { items, nextPageToken } = await listPublicScoresServer(FEED_PAGE_SIZE);

  return (
    <main className="legal-page content-page community-page">
      <h1>{isJa ? "公開コミュニティ譜面" : "Community Scores"}</h1>
      <p className="legal-intro">
        {isJa
          ? "全ユーザーが公開した譜面の一覧です。"
          : "Publicly shared scores from all users."}
      </p>
      <AdBanner slot="2847591630" format="horizontal" />
      <CommunityFeed
        lang={isJa ? "ja" : "en"}
        initialItems={items.map(toFeedItem)}
        initialNextPageToken={nextPageToken}
      />
    </main>
  );
}
