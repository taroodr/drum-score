import { NextResponse } from "next/server";
import { listPublicScoresServer } from "@/lib/firestorePublicServer";
import { FEED_PAGE_SIZE, toFeedItem } from "@/lib/communityFeed";

// Next page of the community feed, used by infinite scroll.
export async function GET(request: Request) {
  const pageToken = new URL(request.url).searchParams.get("pageToken") || undefined;
  if (pageToken && pageToken.length > 1000) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const { items, nextPageToken } = await listPublicScoresServer(FEED_PAGE_SIZE, pageToken);
  return NextResponse.json(
    { items: items.map(toFeedItem), nextPageToken },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=60" } }
  );
}
