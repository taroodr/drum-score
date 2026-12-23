import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { pageSeo } from "@/lib/locales";

export const metadata: Metadata = {
  title: "Contact | Drum Score Lab",
  description: "Contact Drum Score Lab for questions, feedback, or business inquiries.",
  ...pageSeo("en", "/contact"),
};

export default function ContactPage() {
  return (
    <main className="legal-page">
      <h1>Contact</h1>
      <p>
        For questions, feedback, or business inquiries, please use the form
        below.
      </p>
      <ContactForm lang={"en"} />
      <p className="legal-updated">
        We typically respond within 2–3 business days.
      </p>
    </main>
  );
}
