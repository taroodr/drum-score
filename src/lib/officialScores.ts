// Server-side lookup of the official sample scores by title, used to link
// articles to the matching drills in the community.

import { listPublicScoresForSitemap } from "@/lib/firestorePublicServer";
import { isOfficialOwner } from "@/lib/official";

// Article pages are rendered on every request, so keep the title → id map in
// memory for a while instead of listing Firestore each time.
const CACHE_MS = 10 * 60 * 1000;
let cache: { at: number; byTitle: Map<string, string> } | null = null;
let pending: Promise<Map<string, string>> | null = null;

async function officialIdsByTitle() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.byTitle;
  if (!pending) {
    pending = listPublicScoresForSitemap(200)
      .then((scores) => {
        const byTitle = new Map(
          scores.filter((score) => isOfficialOwner(score.ownerUid)).map((score) => [score.title, score.id])
        );
        // An empty result is usually a failed request: don't keep it long.
        cache = { at: byTitle.size > 0 ? Date.now() : Date.now() - CACHE_MS + 30_000, byTitle };
        return byTitle;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

export async function getOfficialScoreLinks(titles: readonly string[]) {
  if (titles.length === 0) return [];
  const byTitle = await officialIdsByTitle().catch(() => new Map<string, string>());
  return titles.flatMap((title) => {
    const id = byTitle.get(title);
    return id ? [{ title, id }] : [];
  });
}
