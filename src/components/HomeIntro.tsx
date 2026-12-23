import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { faqContent } from "@/lib/content";
import { fullHomeIntro, shortHomeIntro } from "@/lib/homeIntroContent";
import { localePath } from "@/lib/locales";
import { faqPage } from "@/lib/structuredData";

// Server-rendered description of the editor, shown below it. The editor itself is
// client-only (Firebase), so without this the home page has almost no crawlable text.
export default function HomeIntro({ lang }: { lang: string }) {
  if (lang === "en" || lang === "ja") {
    const copy = fullHomeIntro[lang];
    const faqs = faqContent[lang].items.filter((_, i) => [0, 3, 4].includes(i));
    return (
      <section className="home-intro" aria-labelledby="home-intro-heading">
        <JsonLd data={faqPage(faqs, lang)} />
        <h2 id="home-intro-heading">{copy.heading}</h2>
        <p className="home-intro-lead">{copy.lead}</p>

        <h3>{copy.featuresHeading}</h3>
        <ul className="home-intro-features">
          {copy.features.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        {copy.steps && (
          <>
            <h3>{copy.stepsHeading}</h3>
            <ol className="home-intro-steps">
              {copy.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </>
        )}

        <h3>{copy.faqHeading}</h3>
        <dl className="home-intro-faq">
          {faqs.map((item) => (
            <div key={item.question}>
              <dt>{item.question}</dt>
              <dd>{item.answer}</dd>
            </div>
          ))}
        </dl>

        <h3>{copy.linksHeading}</h3>
        <ul className="home-intro-links">
          <li><Link href={localePath(lang, "/faq")}>{copy.links.faq}</Link></li>
          <li><Link href={localePath(lang, "/blog")}>{copy.links.blog}</Link></li>
          <li><Link href={localePath(lang, "/community/scores")}>{copy.links.community}</Link></li>
        </ul>
      </section>
    );
  }

  const copy = shortHomeIntro[lang];
  if (!copy) return null;
  return (
    <section className="home-intro" aria-labelledby="home-intro-heading">
      <h2 id="home-intro-heading">{copy.heading}</h2>
      <p className="home-intro-lead">{copy.lead}</p>
      <ul className="home-intro-features">
        {copy.features.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <ul className="home-intro-links">
        <li><Link href={localePath("en", "/community/scores")}>{copy.community}</Link></li>
      </ul>
    </section>
  );
}
