import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EditorPage from "@/components/EditorPage";
import { editorMetadata } from "@/lib/editorSeo";
import { routeLocales } from "@/lib/locales";

type PageProps = {
  params: Promise<{ lang: string }>;
};

function isRouteLocale(value: string) {
  return routeLocales.includes(value as (typeof routeLocales)[number]);
}

export function generateStaticParams() {
  return routeLocales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  return isRouteLocale(lang) ? editorMetadata(lang) : {};
}

export default async function Page({ params }: PageProps) {
  const { lang } = await params;
  if (!isRouteLocale(lang)) notFound();
  return <EditorPage lang={lang} />;
}
