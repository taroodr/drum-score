import type { MetadataRoute } from "next";
import { blogArticles } from "@/lib/articles";
import { supportedLocales, contentLocales, localePath } from "@/lib/locales";
import { listPublicScoresForSitemap } from "@/lib/firestorePublicServer";
import { listPublicProfilesForSitemap } from "@/lib/publicProfilesServer";
import { SITE_URL } from "@/lib/site";
import { MIN_INDEXABLE_TAG_SCORES } from "@/lib/tags";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;
  const entries: MetadataRoute.Sitemap = [];
  const publicScores = await listPublicScoresForSitemap(300);
  const publicProfiles = await listPublicProfilesForSitemap(300);
  const tagCounts = new Map<string, number>();
  publicScores.forEach((score) =>
    score.tags.forEach((tag) => tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1))
  );

  // The editor home is translated into every locale.
  supportedLocales.forEach((lang) => {
    entries.push({
      url: `${base}${localePath(lang)}`,
      changeFrequency: "weekly",
      priority: 1,
    });
    entries.push({
      url: `${base}${localePath(lang, "/editor")}`,
      changeFrequency: "monthly",
      priority: 0.9,
    });
  });

  // Content pages only exist as real translations in en/ja; other locales are noindex.
  contentLocales.forEach((lang) => {
    const staticPages: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
      { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
      { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
      { path: "/community/scores", priority: 0.7, changeFrequency: "daily" },
      { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
      { path: "/contact", priority: 0.3, changeFrequency: "monthly" },
    ];
    staticPages.forEach((page) => {
      entries.push({
        url: `${base}${localePath(lang, page.path)}`,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
      });
    });

    blogArticles.forEach((article) => {
      entries.push({
        url: `${base}${localePath(lang, `/blog/${article.slug}`)}`,
        lastModified: new Date(article.updatedAt),
        changeFrequency: "monthly",
        priority: 0.8,
      });
    });

    tagCounts.forEach((count, tag) => {
      if (count < MIN_INDEXABLE_TAG_SCORES) return;
      entries.push({
        url: `${base}${localePath(lang, `/community/tags/${tag}`)}`,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    });

    publicScores.forEach((score) => {
      entries.push({
        url: `${base}${localePath(lang, `/community/scores/${score.id}`)}`,
        lastModified: score.updatedAt,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    });
  });

  publicProfiles.forEach((profile) => {
    entries.push({
      url: `${base}/${profile.username}`,
      lastModified: profile.updatedAt,
      changeFrequency: "weekly",
      priority: 0.5,
    });
  });

  return entries;
}
