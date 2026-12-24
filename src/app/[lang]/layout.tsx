import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import Script from "next/script";
import { LanguageProvider } from "@/components/LanguageProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import {
  supportedLocales,
  routeLocales,
  pageSeo,
  type SupportedLocale,
} from "@/lib/locales";
import "../globals.css";
import { SITE_URL } from "@/lib/site";
import { gtagInitScript } from "@/lib/gtagInit";
import JsonLd from "@/components/JsonLd";
import { localeLanding } from "@/lib/landingLocales";
import { siteGraph } from "@/lib/structuredData";

const jaMeta = {
  title: "ドラム譜作成が無料｜ブラウザで書けるエディタ - Drum Score Lab",
  description:
    "ドラム譜をブラウザで無料作成。マスをクリックするだけで五線譜になり、音で確認してPDF・画像・MIDIに書き出せます。インストールも登録も不要のドラム譜作成ツールです。",
};

const defaultMeta = {
  title: "Free Online Drum Sheet Music Maker & Editor - Drum Score Lab",
  description:
    "Make drum sheet music online for free. Click a grid to write drum notation, play it back, and export PDF, PNG or MIDI. No install, no sign-up.",
};

const metaFor = (lang: string) =>
  lang === "ja" ? jaMeta : (localeLanding[lang]?.meta ?? defaultMeta);

export async function generateStaticParams() {
  return routeLocales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const resolved = await params;
  const meta = metaFor(resolved.lang);
  return {
    title: meta.title,
    description: meta.description,
    metadataBase: new URL(SITE_URL),
    openGraph: {
      title: meta.title,
      description: meta.description,
      images: ["/ogp.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: ["/ogp.png"],
    },
    ...pageSeo(resolved.lang, "", { allLocales: true }),
  };
}

const themeScript = `
(function() {
  try {
    var theme = localStorage.getItem('theme');
    if (theme === 'light' || theme === 'dark') {
      document.documentElement.setAttribute('data-theme', theme);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default async function LangLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: React.ReactNode;
}) {
  const resolved = await params;
  const lang = (
    supportedLocales.includes(resolved.lang as SupportedLocale)
      ? (resolved.lang as SupportedLocale)
      : "en"
  ) as SupportedLocale;
  return (
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <meta
          name="google-adsense-account"
          content="ca-pub-1785368984015044"
        />
        <meta
          name="google-site-verification"
          content="wgg4ZJDsT72_ZuL73pESVOUTf_ZMqs35qigFKydLpus"
        />
      </head>
      <body>
        <Script
          id="gtag-src"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-ZH793J5EM6"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {gtagInitScript}
        </Script>
        <Script
          id="adsbygoogle-init"
          async
          strategy="lazyOnload"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1785368984015044"
          crossOrigin="anonymous"
        />
        <ThemeProvider>
          <LanguageProvider initialLocale={lang}>
            <AuthProvider>
              <JsonLd data={siteGraph(lang, metaFor(lang).description)} />
              <SiteHeader />
              {children}
              <SiteFooter />
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
