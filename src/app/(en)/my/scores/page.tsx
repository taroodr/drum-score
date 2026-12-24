import type { Metadata } from "next";
import MyScoresPageClient from "@/components/MyScoresPageClientLoader";
import { pageSeo } from "@/lib/locales";

export const metadata: Metadata = {
  title: "My Cloud Scores | Drum Score Lab",
  description: "Manage your cloud scores and check public links.",
  ...pageSeo("en", "/my/scores"),
  robots: { index: false, follow: false },
};

export default function MyScoresPage() {
  return (
    <main className="legal-page content-page community-page">
      <h1>My Cloud Scores</h1>
      <p className="legal-intro">
        View your saved scores, publication status, and public URLs.
      </p>
      <MyScoresPageClient lang="en" />
    </main>
  );
}
