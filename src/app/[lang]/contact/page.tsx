type PageProps = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolved = await params;
  const isJa = resolved.lang === "ja";
  return {
    title: isJa ? "お問い合わせ | Drum Score Lab" : "Contact | Drum Score Lab",
    description: isJa ? "Drum Score Lab へのご質問、ご要望、ご相談はこちらから。" : "Contact Drum Score Lab for questions, feedback, or business inquiries.",
    ...pageSeo(resolved.lang, "/contact"),
  };
}

export function generateStaticParams() {
  return routeLocales.map((lang) => ({ lang }));
}

const content = {
  en: {
    title: "Contact",
    intro:
      "For questions, feedback, or business inquiries, please use the form below.",
    responseNote: "We typically respond within 2–3 business days.",
  },
  ja: {
    title: "お問い合わせ",
    intro:
      "ご質問・ご要望・ご相談は、以下のフォームからご連絡ください。",
    responseNote: "通常2〜3営業日以内に返信いたします。",
  },
} as const;

export default async function ContactPage({ params }: PageProps) {
  const resolved = await params;
  const copy = content[resolved.lang === "ja" ? "ja" : "en"];
  return (
    <main className="legal-page">
      <h1>{copy.title}</h1>
      <p>{copy.intro}</p>
      <div className="contact-form">
        <iframe
          src="https://docs.google.com/forms/d/e/1FAIpQLSftolPQPn0tbax9IJK32hDHAelneZSryFKavU5BpZcbUZU56g/viewform?embedded=true"
          title="Contact form"
          frameBorder="0"
          marginHeight={0}
          marginWidth={0}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        >
          Loading…
        </iframe>
      </div>
      <p className="legal-updated">{copy.responseNote}</p>
    </main>
  );
}
import type { Metadata } from "next";
import { routeLocales, pageSeo } from "@/lib/locales";
