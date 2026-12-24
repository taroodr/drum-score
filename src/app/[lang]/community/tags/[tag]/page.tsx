import type { Metadata } from "next";
import TagPage, { tagPageMetadata } from "@/components/TagPage";

type PageProps = { params: Promise<{ lang: string; tag: string }> };

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, tag } = await params;
  return tagPageMetadata(lang, tag);
}

export default async function CommunityTagPage({ params }: PageProps) {
  const { lang, tag } = await params;
  return <TagPage lang={lang} id={tag} />;
}
