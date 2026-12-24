import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import Script from "next/script";
import { LanguageProvider } from "@/components/LanguageProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { pageSeo } from "@/lib/locales";
import "../globals.css";
import { SITE_URL } from "@/lib/site";
import { gtagInitScript } from "@/lib/gtagInit";
import JsonLd from "@/components/JsonLd";
import { siteGraph } from "@/lib/structuredData";

const defaultDescription =
  "Drum Score Lab is a free online drum notation editor: click to place notes, play them back, and export PDF, PNG or MIDI.";

export const metadata: Metadata = {
  title: "Free Online Drum Sheet Music Maker & Editor - Drum Score Lab",
  description:
    "Make drum sheet music online for free. Click a grid to write drum notation, play it back, and export PDF, PNG or MIDI. No install, no sign-up.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "Free Online Drum Sheet Music Maker & Editor - Drum Score Lab",
    description:
      "Make drum sheet music online for free. Click a grid to write drum notation, play it back, and export PDF, PNG or MIDI. No install, no sign-up.",
    images: ["/ogp.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Online Drum Sheet Music Maker & Editor - Drum Score Lab",
    description:
      "Make drum sheet music online for free. Click a grid to write drum notation, play it back, and export PDF, PNG or MIDI. No install, no sign-up.",
    images: ["/ogp.png"],
  },
  ...pageSeo("en", "", { allLocales: true }),
};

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

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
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
          <LanguageProvider initialLocale="en">
            <AuthProvider>
              <JsonLd data={siteGraph("en", defaultDescription)} />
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
