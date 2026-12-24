import type { Metadata } from "next";
import { pageSeo } from "@/lib/locales";
import { listPublicScoresServer } from "@/lib/firestorePublicServer";
import { FEED_PAGE_SIZE, toFeedItem } from "@/lib/communityFeed";
import CommunityFeed from "@/components/CommunityFeed";
import TagNav from "@/components/TagNav";

export const metadata: Metadata = {
  title: "Free Drum Sheet Music by Drummers | Drum Score Lab",
  description: "Free drum sheet music shared by drummers: grooves, fills and practice patterns. Open any score to play it back, edit it and export it as PDF or MIDI.",
  ...pageSeo("en", "/community/scores"),
};

export default async function CommunityScoresPage() {
  const { items, nextPageToken } = await listPublicScoresServer(FEED_PAGE_SIZE);

  return (
    <main className="legal-page content-page community-page">
      <h1>Free drum sheet music from the community</h1>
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
