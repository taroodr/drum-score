"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import type { Locale } from "@/lib/i18n";
import { switchLocalePath } from "@/lib/locales";

export const languageOptions = [
  { code: "nl", label: "Nederlands" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "de", label: "Deutsch" },
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "it", label: "Italiano" },
  { code: "pl", label: "Polski" },
  { code: "pt", label: "Português" },
  { code: "vi", label: "Tiếng Việt" },
  { code: "tr", label: "Türkçe" },
  { code: "ru", label: "Русский" },
  { code: "ar", label: "العربية" },
  { code: "th", label: "ไทย" },
  { code: "ja", label: "日本語" },
  { code: "zh", label: "简体中文" },
  { code: "ko", label: "한국어" },
] as const satisfies readonly { code: Locale; label: string }[];

/**
 * Language picker. Switching keeps the current page (/ja/faq → /de/faq).
 * - "header": compact "🌐 JA" button; the native list opens on click.
 * - "footer": the full language name in a pill.
 */
export default function LanguageSwitcher({ variant }: { variant: "header" | "footer" }) {
  const { locale, setLocale } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const current = languageOptions.find((o) => o.code === locale) ?? languageOptions.find((o) => o.code === "en")!;

  const select = (
    <select
      className={variant === "header" ? "lang-switch-select" : "select footer-select"}
      value={current.code}
      onChange={(event) => {
        const next = languageOptions.find((o) => o.code === event.target.value);
        if (!next) return;
        setLocale(next.code);
        const target = switchLocalePath(pathname, next.code);
        if (target !== pathname) router.push(target);
      }}
      aria-label="Language"
    >
      {languageOptions.map((option) => (
        <option key={option.code} value={option.code}>
          {option.label}
        </option>
      ))}
    </select>
  );

  if (variant === "header") {
    return (
      <label className="lang-switch" title={current.label}>
        <span aria-hidden>🌐</span>
        <span className="lang-switch-code" aria-hidden>
          {current.code.toUpperCase()}
        </span>
        {select}
      </label>
    );
  }

  return (
    <div className="footer-language">
      <span className="select-icon" aria-hidden>
        🌐
      </span>
      {select}
    </div>
  );
}
