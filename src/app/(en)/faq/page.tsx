import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { faqPage, breadcrumbList } from "@/lib/structuredData";
import { faqContent } from "@/lib/content";
import { pageSeo } from "@/lib/locales";

export const metadata: Metadata = {
  title: "FAQ | Drum Score Lab",
  description:
    "Common questions about drum notation reading, 8 beat practice, and export workflow.",
  ...pageSeo("en", "/faq"),
};

export default function FaqPage() {
  const copy = faqContent.en;

  return (
    <main className="legal-page content-page">
      <JsonLd
        data={[
          faqPage(copy.items, "en"),
          breadcrumbList([
            { name: "Drum Score Lab", path: "/" },
            { name: copy.title, path: "/faq" },
          ]),
        ]}
      />
      <h1>{copy.title}</h1>
      <p className="legal-updated">{copy.updated}</p>
      <div className="faq-list">
        {copy.items.map((item) => (
          <section key={item.question} className="faq-item">
            <h2>{item.question}</h2>
            <p>{item.answer}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
