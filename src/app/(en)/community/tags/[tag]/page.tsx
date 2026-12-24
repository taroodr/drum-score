import type { Metadata } from "next";
import TagPage, { tagPageMetadata } from "@/components/TagPage";

type PageProps = { params: Promise<{ tag: string }> };

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag } = await params;
  return tagPageMetadata("en", tag);
}

export default async function CommunityTagPage({ params }: PageProps) {
  const { tag } = await params;
  return <TagPage lang="en" id={tag} />;
}
