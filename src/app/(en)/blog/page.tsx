import type { Metadata } from "next";
import BlogIndex from "@/components/BlogIndex";
import { pageSeo } from "@/lib/locales";

export const metadata: Metadata = {
  title: "Drum Blog and Tutorials | Drum Score Lab",
  description:
    "Guides to writing and reading drum sheet music, 8-beat and 16-beat grooves, fills, shuffles and kick drum practice, with notation examples.",
  ...pageSeo("en", "/blog"),
};

export default function BlogIndexPage() {
  return <BlogIndex lang="en" />;
}
