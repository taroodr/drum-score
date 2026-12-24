import type { Metadata } from "next";
import { pageSeo } from "@/lib/locales";
import { listPublicScoresServer } from "@/lib/firestorePublicServer";
import { FEED_PAGE_SIZE, toFeedItem } from "@/lib/communityFeed";
import CommunityFeed from "@/components/CommunityFeed";
import TagNav from "@/components/TagNav";

export const metadata: Metadata = {
  title: "Community Drum Scores | Drum Score Lab",
  description: "Browse public drum scores shared by all users.",
  ...pageSeo("en", "/community/scores"),
};

export default async function CommunityScoresPage() {
  const { items, nextPageToken } = await listPublicScoresServer(FEED_PAGE_SIZE);

  return (
    <main className="legal-page content-page community-page">
      <h1>Community Scores</h1>
      <p className="legal-intro">Publicly shared scores from all users.</p>
      <TagNav lang="en" />
      <CommunityFeed
        lang="en"
        initialItems={items.map(toFeedItem)}
        initialNextPageToken={nextPageToken}
      />
    </main>
  );
}
