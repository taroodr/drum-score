export const supportedLocales = [
  "nl",
  "id",
  "de",
  "en",
  "es",
  "fr",
  "it",
  "pl",
  "pt",
  "vi",
  "tr",
  "ru",
  "ar",
  "th",
  "ja",
  "zh",
  "ko",
] as const;

export type SupportedLocale = (typeof supportedLocales)[number];

/** Locales that use a /[lang] URL prefix (everything except "en"). */
export const routeLocales = supportedLocales.filter(
  (l): l is Exclude<SupportedLocale, "en"> => l !== "en"
);

/** Return the URL path for a given locale. English maps to root. */
export function localePath(locale: string, path = ""): string {
  return locale === "en" ? path || "/" : `/${locale}${path}`;
}

/** Locales whose content pages (FAQ, blog, community, legal) are actually translated. */
export const contentLocales = ["en", "ja"] as const;

export function isContentLocale(locale: string): boolean {
  return (contentLocales as readonly string[]).includes(locale);
}

type PageSeo = {
  alternates: {
    canonical: string;
    languages: Record<string, string>;
  };
  robots?: { index: boolean; follow: boolean };
};

/**
 * canonical / hreflang / robots for a page.
 * - allLocales: the page is translated into every supported locale (the editor home).
 * - otherwise only contentLocales are real translations; other locales render the
 *   English copy, so they are noindex and canonicalize to the English URL.
 */
export function pageSeo(
  locale: string,
  path = "",
  { allLocales = false }: { allLocales?: boolean } = {}
): PageSeo {
  const targets = allLocales ? supportedLocales : contentLocales;
  const languages: Record<string, string> = Object.fromEntries(
    targets.map((code) => [code, localePath(code, path)])
  );
  languages["x-default"] = localePath("en", path);

  if (allLocales || isContentLocale(locale)) {
    return { alternates: { canonical: localePath(locale, path), languages } };
  }
  return {
    alternates: { canonical: localePath("en", path), languages },
    robots: { index: false, follow: true },
  };
}

/** Top-level sections that exist under every locale (see app/(en) and app/[lang]). */
const LOCALIZED_SECTIONS = new Set(["blog", "community", "contact", "editor", "faq", "my", "privacy"]);

/**
 * The same page in another locale: /ja/faq → /faq (en) or /de/faq.
 * Pages without a localized version (profiles, dev tools) go to that locale's home.
 */
export function switchLocalePath(pathname: string, target: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length && (supportedLocales as readonly string[]).includes(segments[0])) segments.shift();
  if (segments.length === 0 || !LOCALIZED_SECTIONS.has(segments[0])) return localePath(target);
  return localePath(target, `/${segments.join("/")}`);
}
