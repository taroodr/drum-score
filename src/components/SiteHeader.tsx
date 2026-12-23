"use client";

import dynamic from "next/dynamic";
import { useLanguage } from "@/components/LanguageProvider";
import { useTheme } from "@/components/ThemeProvider";
import Link from "next/link";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { localePath } from "@/lib/locales";

// AuthButton transitively imports the Firebase JS SDK (lib/auth, lib/firestore).
// Firebase's Firestore module picks the Node/gRPC target when the
// `nodejs_compat` compat flag is active, which relies on protobufjs' dynamic
// `Function()` based codegen. Cloudflare Workers disallow runtime code
// generation, so merely including this module in the SSR path (SiteHeader is
// rendered on every page) causes an "EvalError: Code generation from strings
// disallowed" during SSR. Loading AuthButton only on the client avoids that.
const AuthButton = dynamic(() => import("@/components/AuthButton"), {
  ssr: false,
});

export default function SiteHeader() {
  const { locale } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href={localePath(locale)} className="site-logo">
          <span className="site-logo-icon">🥁</span>
          <span className="site-logo-text">Drum Score Lab</span>
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link href={localePath(locale, "/editor")}>Editor</Link>
          <Link href={localePath(locale, "/community/scores")}>Community</Link>
          <Link href={localePath(locale, "/my/scores")}>My Scores</Link>
          <Link href={localePath(locale, "/faq")}>FAQ</Link>
        </nav>
        <div className="header-actions">
          <LanguageSwitcher variant="header" />
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
