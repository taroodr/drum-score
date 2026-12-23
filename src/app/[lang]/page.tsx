import type { Metadata } from "next";
import DrumGrid from "@/components/DrumGridClient";
import JsonLd from "@/components/JsonLd";
import HomeIntro from "@/components/HomeIntro";
import { profileSchema } from "@/lib/structuredData";
import PublicProfilePageClient from "@/components/PublicProfilePageClientLoader";
import { routeLocales } from "@/lib/locales";
import { notFound } from "next/navigation";
import { getPublicProfileServer } from "@/lib/publicProfilesServer";
import { isPublicUsername, normalizeUsername } from "@/lib/username";

type PageProps = {
  params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
  return routeLocales.map((lang) => ({ lang }));
}

function isRouteLocaleSegment(value: string) {
  return routeLocales.includes(value as (typeof routeLocales)[number]);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolved = await params;
  if (isRouteLocaleSegment(resolved.lang)) {
    return {};
  }

  const username = normalizeUsername(resolved.lang);
  if (!isPublicUsername(username)) {
    return {
      title: "Profile not found | Drum Score Lab",
      robots: { index: false, follow: false },
    };
  }

  const profile = await getPublicProfileServer(username);
  if (!profile) {
    return {
      title: "Profile not found | Drum Score Lab",
      robots: { index: false, follow: false },
    };
  }

  const title = `${profile.displayName} (@${profile.username}) | Drum Score Lab`;
  const description =
    profile.bio || `Public profile for @${profile.username} on Drum Score Lab.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/${profile.username}`,
    },
    openGraph: {
      title,
      description,
      images: [profile.avatarUrl || "/ogp.png"],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [profile.avatarUrl || "/ogp.png"],
    },
  };
}

export default async function LangPage({ params }: PageProps) {
  const resolved = await params;
  if (isRouteLocaleSegment(resolved.lang)) {
    return (
      <>
        <DrumGrid />
        <HomeIntro lang={resolved.lang} />
      </>
    );
  }

  const username = normalizeUsername(resolved.lang);
  if (!isPublicUsername(username)) {
    notFound();
  }

  const profile = await getPublicProfileServer(username);
  if (!profile) {
    notFound();
  }

  return (
    <>
      <JsonLd
        data={profileSchema({
          username: profile.username,
          displayName: profile.displayName,
          bio: profile.bio,
          avatarUrl: profile.avatarUrl,
          links: profile.links,
        })}
      />
      <PublicProfilePageClient
      initialProfile={{
        username: profile.username,
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl,
        bio: profile.bio,
        links: profile.links,
      }}
      />
    </>
  );
}
