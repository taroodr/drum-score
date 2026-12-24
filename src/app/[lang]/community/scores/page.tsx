import type { Metadata } from "next";
import { routeLocales, pageSeo } from "@/lib/locales";
import { listPublicScoresServer } from "@/lib/firestorePublicServer";
import { FEED_PAGE_SIZE, toFeedItem } from "@/lib/communityFeed";
import CommunityFeed from "@/components/CommunityFeed";
import TagNav from "@/components/TagNav";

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
    title: isJa ? "無料のドラム譜一覧｜みんなの公開譜面 | Drum Score Lab" : "Free Drum Sheet Music by Drummers | Drum Score Lab",
    description: isJa
      ? "ドラマーが公開した無料のドラム譜の一覧です。グルーヴ、フィル、練習パターンを、その場で再生・編集して PDF や MIDI に書き出せます。"
      : "Free drum sheet music shared by drummers: grooves, fills and practice patterns. Open any score to play it back, edit it and export it as PDF or MIDI.",
    ...pageSeo(resolved.lang, "/community/scores"),
  };
}

export default async function CommunityScoresPage({ params }: PageProps) {
  const resolved = await params;
  const isJa = resolved.lang === "ja";
  const { items, nextPageToken } = await listPublicScoresServer(FEED_PAGE_SIZE);

  return (
    <main className="legal-page content-page community-page">
      <h1>{isJa ? "みんなの無料ドラム譜" : "Free drum sheet music from the community"}</h1>
      <p className="legal-intro">
        {isJa
          ? "全ユーザーが公開した譜面の一覧です。"
          : "Publicly shared scores from all users."}
      </p>
      <TagNav lang={resolved.lang} />
      <CommunityFeed
        lang={isJa ? "ja" : "en"}
        initialItems={items.map(toFeedItem)}
        initialNextPageToken={nextPageToken}
      />
    </main>
  );
}
