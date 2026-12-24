import Image from "next/image";
import Link from "next/link";
import DrumGrid from "@/components/DrumGridClient";
import JsonLd from "@/components/JsonLd";
import TrackedLink from "@/components/TrackedLink";
import { getArticleBySlug } from "@/lib/articles";
import { faqContent } from "@/lib/content";
import { fullLanding, heroImage, shortLanding } from "@/lib/homeIntroContent";
import { translate, type Locale } from "@/lib/i18n";
import { localePath } from "@/lib/locales";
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
  const copy = lang === "en" || lang === "ja" ? fullLanding[lang] : null;
  const short = copy ? null : shortLanding[lang];

  const title: [string, string] = copy
    ? copy.titleLines
    : [translate(lang as Locale, "hero.title"), ""];
  const lead = copy ? copy.lead : short?.lead ?? "";
  const ctaPrimary = copy ? copy.ctaPrimary : short?.cta ?? "Start writing";
  const ctaSecondary = copy ? copy.ctaSecondary : short?.community ?? "Community scores";
  const communityHref = localePath(copy ? lang : "en", "/community/scores");
  const faqs = copy ? faqContent[lang as "en" | "ja"].items : [];

  return (
    <div className="lp">
      <section className="lp-hero">
        <p className="lp-badge">{copy ? copy.badge : translate(lang as Locale, "hero.eyebrow")}</p>
        <h1 className="lp-title">
          {title[0]}
          {title[1] && (
            <>
              <br />
              <span className="lp-accent">{title[1]}</span>
            </>
          )}
        </h1>
        <p className="lp-lead">{lead}</p>
        <div className="lp-cta-row">
          <TrackedLink className="lp-btn lp-btn-primary" href={localePath(lang, "/editor")} event="open_editor_from_lp">
            {ctaPrimary}
          </TrackedLink>
          <Link className="lp-btn lp-btn-ghost" href={communityHref}>
            {ctaSecondary}
          </Link>
        </div>
        {copy && <p className="lp-cta-note">{copy.ctaNote}</p>}
        <div className="lp-hero-shot">
          <Image
            src={heroImage.src}
            width={heroImage.width}
            height={heroImage.height}
            alt={lang === "ja" ? "Drum Score Lab のドラム入力グリッド" : "Drum Score Lab drum input grid"}
            priority
            unoptimized
          />
        </div>
      </section>

      {copy && (
        <>
          <section className="lp-section">
            <h2 className="lp-h2">
              {copy.stepsTitle[0]}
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
                const guide = getArticleBySlug(slug)?.[lang as "en" | "ja"];
                return guide ? (
                  <li key={slug}>
                    <Link href={localePath(lang, `/blog/${slug}`)}>{guide.title}</Link>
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
              <Link href={localePath(lang, "/faq")}>{copy.links.faq}</Link>
              <Link href={localePath(lang, "/blog")}>{copy.links.blog}</Link>
              <Link href={localePath(lang, "/community/scores")}>{copy.links.community}</Link>
            </nav>
          </section>
        </>
      )}

      {short && (
        <section className="lp-section">
          <div className="lp-steps lp-cards lp-cards-4">
            {short.features.map((item) => (
              <div key={item} className="lp-card">
                <h3>{item}</h3>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="try" className="lp-try" aria-labelledby="lp-try-title">
        <h2 id="lp-try-title" className="lp-h2">
          {copy ? copy.editorTitle : ctaPrimary}
        </h2>
        {copy && <p className="lp-section-lead">{copy.editorLead}</p>}
        <p className="lp-try-open">
          <TrackedLink href={localePath(lang, "/editor")} event="open_editor_fullscreen">
            {lang === "ja" ? "エディタを全画面で開く →" : "Open the full-screen editor →"}
          </TrackedLink>
        </p>
      </section>
      <DrumGrid showHeader={false} />
    </div>
  );
}
