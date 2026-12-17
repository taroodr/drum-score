import type { MetadataRoute } from "next";
import { tutorialArticles } from "@/lib/content";
import { supportedLocales, localePath } from "@/lib/locales";
import { listPublicScoresForSitemap } from "@/lib/firestorePublicServer";
import { listPublicProfilesForSitemap } from "@/lib/publicProfilesServer";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;
  const entries: MetadataRoute.Sitemap = [];
  const publicScores = await listPublicScoresForSitemap(300);
  const publicProfiles = await listPublicProfilesForSitemap(300);

  supportedLocales.forEach((lang) => {
    const prefix = localePath(lang);
    entries.push({
      url: `${base}${prefix}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    });
    entries.push({
      url: `${base}${localePath(lang, "/faq")}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    });
    entries.push({
      url: `${base}${localePath(lang, "/blog")}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    });
    entries.push({
      url: `${base}${localePath(lang, "/community/scores")}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.7,
    });
    entries.push({
      url: `${base}${localePath(lang, "/my/scores")}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.4,
    });
    entries.push({
      url: `${base}${localePath(lang, "/privacy")}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    });
    entries.push({
      url: `${base}${localePath(lang, "/contact")}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    });

    tutorialArticles.forEach((article) => {
      entries.push({
        url: `${base}${localePath(lang, `/blog/${article.slug}`)}`,
        lastModified: new Date(article.updatedAt),
        changeFrequency: "monthly",
        priority: 0.8,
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
