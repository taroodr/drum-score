// Server-side lookup of the official sample scores by title, used to link
// articles to the matching drills in the community.

import { listPublicScoresForSitemap } from "@/lib/firestorePublicServer";
import { isOfficialOwner } from "@/lib/official";

export async function getOfficialScoreLinks(titles: readonly string[]) {
  if (titles.length === 0) return [];
  const scores = await listPublicScoresForSitemap(200);
  const byTitle = new Map(
    scores.filter((score) => isOfficialOwner(score.ownerUid)).map((score) => [score.title, score.id])
  );
  return titles.flatMap((title) => {
    const id = byTitle.get(title);
    return id ? [{ title, id }] : [];
  });
}
