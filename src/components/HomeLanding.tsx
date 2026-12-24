import Image from "next/image";
import Link from "next/link";
import DrumGrid from "@/components/DrumGridClient";
import JsonLd from "@/components/JsonLd";
import TrackedLink from "@/components/TrackedLink";
import { getArticleBySlug } from "@/lib/articles";
import { faqContent } from "@/lib/content";
import { fullLanding, heroImage } from "@/lib/homeIntroContent";
import { localeLanding } from "@/lib/landingLocales";
import { isContentLocale, localePath } from "@/lib/locales";
import { faqPage } from "@/lib/structuredData";

// Guides linked from the home page.
const GUIDE_SLUGS = [
  "how-to-write-drum-sheet-music",
  "drum-notation-reading",
  "drum-notation-symbols",
  "basic-drum-beats",
  "blank-drum-sheet-music",
];

// Landing page with the editor embedded at the bottom. Everything above the editor
// is server-rendered, so crawlers and AI see real text even though the editor
// itself only renders in the browser.
export default function HomeLanding({ lang }: { lang: string }) {
  const contentLang = lang === "ja" ? "ja" : "en";
  const translated = localeLanding[lang];
  const copy = translated ?? fullLanding[contentLang];
  const faqs = translated ? translated.faqs : faqContent[contentLang].items;
  // The FAQ, blog and community pages exist in English and Japanese only.
  const linkLang = isContentLocale(lang) ? lang : "en";
  const linkHrefLang = linkLang === lang ? undefined : linkLang;

  return (
    <div className="lp" dir={lang === "ar" ? "rtl" : undefined}>
      <section className="lp-hero">
        <p className="lp-badge">{copy.badge}</p>
        <h1 className="lp-title">
          {copy.titleLines[0]}
          <br />
          <span className="lp-accent">{copy.titleLines[1]}</span>
        </h1>
        <p className="lp-lead">{copy.lead}</p>
        <div className="lp-cta-row">
          <TrackedLink className="lp-btn lp-btn-primary" href={localePath(lang, "/editor")} event="open_editor_from_lp">
            {copy.ctaPrimary}
          </TrackedLink>
          <Link className="lp-btn lp-btn-ghost" href={localePath(linkLang, "/community/scores")} hrefLang={linkHrefLang}>
            {copy.ctaSecondary}
          </Link>
        </div>
        <p className="lp-cta-note">{copy.ctaNote}</p>
        <div className="lp-hero-shot">
          <Image
            src={heroImage.src}
            width={heroImage.width}
            height={heroImage.height}
            alt={copy.heroAlt}
            priority
            unoptimized
          />
        </div>
      </section>

      <section className="lp-section">
        <h2 className="lp-h2">
          {copy.stepsTitle[0]}
          {/* Japanese and Chinese do not put a space after a comma. */}
          {lang === "ja" || lang === "zh" ? "" : " "}
          <span className="lp-accent">{copy.stepsTitle[1]}</span>
        </h2>
        <p className="lp-section-lead">{copy.stepsLead}</p>
        <p className="lp-definition">{copy.definition}</p>
        <ol className="lp-steps">
          {copy.steps.map((step, index) => (
            <li key={step.title} className="lp-card">
              <span className="lp-step-num">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {copy.features.map((feature, index) => (
        <section key={feature.title} className={`lp-feature${index % 2 === 1 ? " lp-feature-reverse" : ""}`}>
          <div className="lp-feature-text">
            <p className="lp-badge lp-badge-solid">{feature.badge}</p>
            <h2 className="lp-h2 lp-h2-left">{feature.title}</h2>
            <p className="lp-section-lead lp-left">{feature.body}</p>
            <ul className="lp-bullets">
              {feature.bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          {feature.image && (
            <div className={`lp-feature-shot${feature.image.light ? " lp-feature-shot-light" : ""}`}>
              <Image
                src={feature.image.src}
                width={feature.image.width}
                height={feature.image.height}
                alt={feature.image.alt}
                unoptimized
              />
            </div>
          )}
        </section>
      ))}

      <section className="lp-section">
        <h2 className="lp-h2">{copy.cardsTitle}</h2>
        <div className="lp-steps lp-cards">
          {copy.cards.map((card) => (
            <div key={card.title} className="lp-card">
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section lp-narrow">
        <h2 className="lp-h2">{copy.guidesTitle}</h2>
        <ul className="lp-guides">
          {GUIDE_SLUGS.map((slug) => {
            const guide = getArticleBySlug(slug)?.[contentLang];
            return guide ? (
              <li key={slug}>
                <Link dir="auto" href={localePath(linkLang, `/blog/${slug}`)} hrefLang={linkHrefLang}>{guide.title}</Link>
              </li>
            ) : null;
          })}
        </ul>
      </section>

      <section className="lp-section lp-narrow">
        <JsonLd data={faqPage(faqs, lang)} />
        <h2 className="lp-h2">{copy.faqTitle}</h2>
        <div className="lp-faq">
          {faqs.map((item) => (
            <details key={item.question} className="lp-faq-item">
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
        <nav className="lp-links" aria-label={copy.linksTitle}>
          <Link href={localePath(linkLang, "/faq")} hrefLang={linkHrefLang}>{copy.links.faq}</Link>
          <Link href={localePath(linkLang, "/blog")} hrefLang={linkHrefLang}>{copy.links.blog}</Link>
          <Link href={localePath(linkLang, "/community/scores")} hrefLang={linkHrefLang}>{copy.links.community}</Link>
        </nav>
      </section>

      <section id="try" className="lp-try" aria-labelledby="lp-try-title">
        <h2 id="lp-try-title" className="lp-h2">
          {copy.editorTitle}
        </h2>
        <p className="lp-section-lead">{copy.editorLead}</p>
        <p className="lp-try-open">
          <TrackedLink href={localePath(lang, "/editor")} event="open_editor_fullscreen">
            {copy.openEditor} {lang === "ar" ? "←" : "→"}
          </TrackedLink>
        </p>
      </section>
      <div dir="ltr">
        <DrumGrid showHeader={false} />
      </div>
    </div>
  );
}
