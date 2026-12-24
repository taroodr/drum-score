import { getTag, tagLabel } from "@/lib/tags";
import { SITE_URL, SOCIAL_PROFILES } from "@/lib/site";
import { localePath } from "@/lib/locales";

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const APP_ID = `${SITE_URL}/#app`;

export function absoluteUrl(path: string) {
  return `${SITE_URL}${path === "/" ? "" : path}`;
}

/** Site-wide graph: Organization + WebSite + the editor WebApplication. */
export function siteGraph(locale: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: "Drum Score Lab",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/ogp.png`,
        sameAs: SOCIAL_PROFILES,
      },
      {
        "@type": "WebSite",
        "@id": SITE_ID,
        name: "Drum Score Lab",
        url: `${SITE_URL}/`,
        inLanguage: locale,
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "WebApplication",
        "@id": APP_ID,
        name: "Drum Score Lab",
        url: absoluteUrl(localePath(locale, "/editor")),
        description,
        screenshot: [
          `${SITE_URL}/lp/grid.webp`,
          `${SITE_URL}/lp/notation.webp`,
        ],
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: "Music notation editor",
        operatingSystem: "Web browser",
        browserRequirements: "Requires JavaScript",
        inLanguage: locale,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Click-to-place drum notation grid",
          "Live staff notation preview",
          "Audio playback with drum samples and adjustable BPM",
          "8th, triplet, 16th, sextuplet and 32nd-note divisions per beat",
          "Ghost notes, accents and flams",
          "PDF, PNG and MIDI export",
          "Cloud save with Google sign-in",
          "Public sharing to the community library",
        ],
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

export function breadcrumbList(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqPage(items: readonly { question: string; answer: string }[], locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function articleSchema(opts: {
  path: string;
  headline: string;
  description: string;
  datePublished: string;
  dateModified: string;
  locale: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.headline,
    description: opts.description,
    url: absoluteUrl(opts.path),
    mainEntityOfPage: absoluteUrl(opts.path),
    datePublished: opts.datePublished,
    dateModified: opts.dateModified,
    inLanguage: opts.locale,
    image: `${SITE_URL}/ogp.png`,
    author: { "@id": ORG_ID, "@type": "Organization", name: "Drum Score Lab" },
    publisher: { "@id": ORG_ID },
  };
}

export function scoreSchema(opts: {
  path: string;
  name: string;
  description: string;
  dateModified: Date;
  authorName?: string;
  authorUsername?: string;
  tags?: string[];
}) {
  const tags = opts.tags ?? [];
  const genres = tags.filter((id) => getTag(id)?.group === "genre").map((id) => tagLabel(id, "en"));
  return {
    "@context": "https://schema.org",
    "@type": "MusicComposition",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    dateModified: opts.dateModified.toISOString(),
    genre: genres.length ? genres : "Drum notation",
    ...(tags.length ? { keywords: tags.map((id) => tagLabel(id, "en")).join(", ") } : {}),
    ...(opts.authorName
      ? {
          author: {
            "@type": "Person",
            name: opts.authorName,
            ...(opts.authorUsername ? { url: absoluteUrl(`/${opts.authorUsername}`) } : {}),
          },
        }
      : {}),
    isPartOf: { "@id": SITE_ID },
  };
}

export function profileSchema(opts: {
  username: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  links?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl(`/${opts.username}`),
    mainEntity: {
      "@type": "Person",
      name: opts.displayName,
      alternateName: `@${opts.username}`,
      ...(opts.bio ? { description: opts.bio } : {}),
      ...(opts.avatarUrl ? { image: opts.avatarUrl } : {}),
      ...(opts.links && opts.links.length ? { sameAs: opts.links } : {}),
    },
  };
}
