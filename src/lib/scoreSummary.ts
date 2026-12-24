import { instrumentByRow } from "@/lib/drumKit";
import { tagLabel } from "@/lib/tags";

type ScoreLike = {
  title: string;
  data: {
    measures?: number;
    beatsPerMeasure?: number;
    notes?: { row?: number }[];
  };
  authorNameVisible: boolean;
  authorDisplayNameSnapshot: string | null;
  tags?: string[];
};

const jaInstrumentNames: Record<string, string> = {
  crash: "クラッシュ",
  ride: "ライド",
  "open-hihat": "オープンハイハット",
  hihat: "ハイハット",
  tom1: "タム1",
  tom2: "タム2",
  tom3: "フロアタム",
  snare: "スネア",
  "cross-stick": "クロススティック",
  kick: "バスドラム",
  "hh-pedal": "ハイハットペダル",
};

export type ScoreFacts = {
  measures: number;
  timeSignature: string;
  noteCount: number;
  instruments: string[];
  author: string | null;
};

/** Plain facts about a public score, rendered as text so search engines and AI can read it. */
export function scoreFacts(score: ScoreLike, lang: string): ScoreFacts {
  const notes = Array.isArray(score.data.notes) ? score.data.notes : [];
  const rows = new Set<number>();
  notes.forEach((note) => {
    if (typeof note.row === "number") rows.add(note.row);
  });
  const instruments = [...rows]
    .sort((a, b) => a - b)
    .map((row) => instrumentByRow.get(row))
    .filter((inst): inst is NonNullable<typeof inst> => Boolean(inst))
    .map((inst) => (lang === "ja" ? jaInstrumentNames[inst.id] ?? inst.label : inst.label));
  const beats = score.data.beatsPerMeasure || 4;
  return {
    measures: score.data.measures || 1,
    timeSignature: `${beats}/4`,
    noteCount: notes.length,
    instruments,
    author:
      score.authorNameVisible && score.authorDisplayNameSnapshot
        ? score.authorDisplayNameSnapshot
        : null,
  };
}

export function scoreDescriptionText(score: ScoreLike, lang: string): string {
  const f = scoreFacts(score, lang);
  if (lang === "ja") {
    const by = f.author ? `${f.author} が公開した` : "";
    const inst = f.instruments.length ? `${f.instruments.join("・")}を使用。` : "";
    const tags = score.tags?.length ? `タグ：${score.tags.map((id) => tagLabel(id, "ja")).join("・")}。` : "";
    return `「${score.title}」は${by}${f.timeSignature}拍子・${f.measures}小節のドラム譜です。${tags}${inst}Drum Score Lab のエディタで開いて再生・編集できます。`;
  }
  const by = f.author ? ` by ${f.author}` : "";
  const tags = score.tags?.length ? ` Tags: ${score.tags.map((id) => tagLabel(id, "en")).join(", ")}.` : "";
  const inst = f.instruments.length ? ` Uses ${f.instruments.join(", ")}.` : "";
  return `"${score.title}" is a ${f.measures}-measure drum score in ${f.timeSignature}${by}.${tags}${inst} Open it in the Drum Score Lab editor to play it back and edit it.`;
}
