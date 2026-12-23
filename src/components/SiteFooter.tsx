"use client";

import { useLanguage } from "@/components/LanguageProvider";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { localePath } from "@/lib/locales";
import { INSTAGRAM_URL } from "@/lib/site";

export default function SiteFooter() {
  const { locale, t } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-links">
          <a href={localePath(locale, "/blog")}>Blog</a>
          <span className="footer-sep">·</span>
          <a href={localePath(locale, "/community/scores")}>Community</a>
          <span className="footer-sep">·</span>
          <a href={localePath(locale, "/my/scores")}>My Scores</a>
          <span className="footer-sep">·</span>
          <a href={localePath(locale, "/faq")}>FAQ</a>
          <span className="footer-sep">·</span>
          <a href={localePath(locale, "/privacy")}>{t("footer.privacy")}</a>
          <span className="footer-sep">·</span>
          <a href={localePath(locale, "/contact")}>{t("footer.contact")}</a>
          <span className="footer-sep">·</span>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer me">
            Instagram
          </a>
        </div>
        <LanguageSwitcher variant="footer" />
      </div>
      <span className="footer-copy">© 2026 Drum Score Lab</span>
    </footer>
  );
}
