import type { Metadata } from "next";
import { pageSeo } from "@/lib/locales";

const copy = {
  en: {
    title: "Drum Score Editor Online (Free) | Drum Score Lab",
    description:
      "Open the free online drum score editor: click to place notes, play them back, and export PDF, PNG or MIDI.",
  },
  ja: {
    title: "ドラム譜作成アプリ（ブラウザ版・無料）| Drum Score Lab",
    description:
      "スマホでもPCでも、インストールなしで使える無料のドラム譜作成アプリ。タップやクリックで音符を置いて再生し、PDF・PNG・MIDIで書き出せます。",
  },
};

export function editorMetadata(lang: string): Metadata {
  const text = lang === "ja" ? copy.ja : copy.en;
  return {
    title: text.title,
    description: text.description,
    openGraph: { title: text.title, description: text.description, images: ["/ogp.png"] },
    ...pageSeo(lang, "/editor", { allLocales: true }),
  };
}
