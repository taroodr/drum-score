import type { Metadata } from "next";
import { pageSeo } from "@/lib/locales";

const copy = {
  en: {
    title: "Drum Score Editor | Drum Score Lab",
    description:
      "Open the free online drum score editor: click to place notes, play them back, and export PDF, PNG or MIDI.",
  },
  ja: {
    title: "ドラム譜エディタ | Drum Score Lab",
    description:
      "無料のオンラインドラム譜エディタ。クリックで音符を置いて再生し、PDF・PNG・MIDIで書き出せます。",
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
