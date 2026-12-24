// Score tags: a fixed vocabulary (not free text), so the same idea is always
// one tag and each tag page gathers enough scores to be useful.

export type TagGroup = "genre" | "rhythm" | "level";

export type TagDef = {
  id: string;
  group: TagGroup;
  en: string;
  ja: string;
  /** One-line description for the tag page. */
  descEn: string;
  descJa: string;
};

export const TAGS: TagDef[] = [
  // Genre
  { id: "rock", group: "genre", en: "Rock", ja: "ロック",
    descEn: "Rock drum grooves and fills: driving backbeats with kick and snare at the center.",
    descJa: "バスドラムとスネアのバックビートが軸になる、ロックのドラムパターンとフィルです。" },
  { id: "pop", group: "genre", en: "Pop", ja: "ポップス",
    descEn: "Pop drum patterns: simple, steady grooves that sit under a song.",
    descJa: "歌を支えるシンプルで安定したポップスのドラムパターンです。" },
  { id: "funk", group: "genre", en: "Funk", ja: "ファンク",
    descEn: "Funk grooves built on syncopated 16th notes and ghost notes.",
    descJa: "16分のシンコペーションとゴーストノートで作るファンクのグルーヴです。" },
  { id: "jazz", group: "genre", en: "Jazz", ja: "ジャズ",
    descEn: "Jazz drum patterns: swing ride figures, comping and brush-style grooves.",
    descJa: "スウィングのライドパターンやコンピングなど、ジャズのドラムパターンです。" },
  { id: "metal", group: "genre", en: "Metal", ja: "メタル",
    descEn: "Metal drum patterns: fast double bass, blast beats and heavy fills.",
    descJa: "速いツーバスやブラストビート、重いフィルなどメタルのドラムパターンです。" },
  { id: "punk", group: "genre", en: "Punk", ja: "パンク",
    descEn: "Punk drum beats: fast, straight and energetic.",
    descJa: "速くてまっすぐ、勢いのあるパンクのドラムビートです。" },
  { id: "rnb", group: "genre", en: "R&B", ja: "R&B",
    descEn: "R&B and soul grooves with a relaxed, laid-back feel.",
    descJa: "ゆったりとしたノリのR&B・ソウルのグルーヴです。" },
  { id: "bossa-nova", group: "genre", en: "Bossa nova", ja: "ボサノバ",
    descEn: "Bossa nova drum patterns with cross-stick and a light, steady pulse.",
    descJa: "クロススティックと軽いパルスで刻むボサノバのドラムパターンです。" },
  { id: "latin", group: "genre", en: "Latin", ja: "ラテン",
    descEn: "Latin drum-set grooves: samba, songo, cha-cha and more.",
    descJa: "サンバやソンゴ、チャチャなど、ドラムセットで叩くラテンのグルーヴです。" },
  // Rhythm / technique
  { id: "8beat", group: "rhythm", en: "8th-note beat", ja: "8ビート",
    descEn: "8th-note beats: the hi-hat plays eighth notes over kick and snare.",
    descJa: "ハイハットを8分音符で刻む8ビートのパターンです。ドラムの基本になります。" },
  { id: "16beat", group: "rhythm", en: "16th-note beat", ja: "16ビート",
    descEn: "16th-note beats: busier hi-hat and syncopated kicks.",
    descJa: "16分音符を軸にした16ビートのパターンです。細かいハイハットとシンコペーションが特徴です。" },
  { id: "shuffle", group: "rhythm", en: "Shuffle", ja: "シャッフル",
    descEn: "Shuffle grooves played on a triplet feel.",
    descJa: "3連符のノリで叩くシャッフルのグルーヴです。" },
  { id: "half-time", group: "rhythm", en: "Half-time", ja: "ハーフタイム",
    descEn: "Half-time grooves with the snare on beat 3 for a heavier feel.",
    descJa: "スネアを3拍目に置いて重いノリを出すハーフタイムのグルーヴです。" },
  { id: "fill", group: "rhythm", en: "Fill", ja: "フィルイン",
    descEn: "Drum fills that lead into the next section.",
    descJa: "次のセクションへつなぐドラムのフィルインです。" },
  { id: "ghost-notes", group: "rhythm", en: "Ghost notes", ja: "ゴーストノート",
    descEn: "Patterns that use quiet ghost notes on the snare.",
    descJa: "スネアの小さな音（ゴーストノート）を使うパターンです。" },
  { id: "double-bass", group: "rhythm", en: "Double bass", ja: "ツーバス",
    descEn: "Patterns with fast double-bass kick figures.",
    descJa: "速いバスドラムの連打（ツーバス）を使うパターンです。" },
  { id: "open-hihat", group: "rhythm", en: "Open hi-hat", ja: "オープンハイハット",
    descEn: "Patterns that use open hi-hat accents.",
    descJa: "オープンハイハットをアクセントに使うパターンです。" },
  // Level
  { id: "beginner", group: "level", en: "Beginner", ja: "初心者向け",
    descEn: "Drum scores for beginners: simple patterns to start with.",
    descJa: "初心者向けのドラム譜です。最初に練習したいシンプルなパターンを集めています。" },
  { id: "intermediate", group: "level", en: "Intermediate", ja: "中級",
    descEn: "Intermediate drum scores for players who know the basics.",
    descJa: "基本に慣れた人向けの、中級のドラム譜です。" },
  { id: "advanced", group: "level", en: "Advanced", ja: "上級",
    descEn: "Advanced drum scores with fast or complex figures.",
    descJa: "速いフレーズや複雑なリズムを含む、上級のドラム譜です。" },
];

export const TAG_GROUPS: TagGroup[] = ["genre", "rhythm", "level"];
export const MAX_TAGS = 5;
/** A tag page is shown to search engines only with at least this many scores. */
export const MIN_INDEXABLE_TAG_SCORES = 3;

const byId = new Map(TAGS.map((tag) => [tag.id, tag]));

export const getTag = (id: string) => byId.get(id) ?? null;

/** Label in the page language; tags exist in English and Japanese only. */
export const tagLabel = (id: string, lang: string) => {
  const tag = byId.get(id);
  if (!tag) return id;
  return lang === "ja" ? tag.ja : tag.en;
};

export const tagDescription = (tag: TagDef, lang: string) => (lang === "ja" ? tag.descJa : tag.descEn);

/** Known tags only, no duplicates, at most MAX_TAGS, in vocabulary order. */
export function sanitizeTags(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const wanted = new Set(input.filter((value): value is string => typeof value === "string"));
  return TAGS.filter((tag) => wanted.has(tag.id))
    .map((tag) => tag.id)
    .slice(0, MAX_TAGS);
}
