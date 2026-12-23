// Instagram Reels (@drumscorelab_), rendered to MP4 by
// scripts/render-instagram-reels.ts (npm run instagram:reels).
//
// A reel plays a list of segments back to back. Each segment is a groove
// (one or two measures) at a tempo, repeated; the notation lights up as it
// plays. Only original practice patterns, never songs.

import { blogArticles } from "@/lib/articles";
import type { GrooveOffsets, GroovePreset } from "@/lib/groove";
import { workouts, type MeasureSpec } from "@/lib/workouts";

/** Playback feel: a preset name or per-instrument offsets in ms (see src/lib/groove.ts). */
export type ReelFeel = GroovePreset | GrooveOffsets;

export type ReelSegment = {
  /** Shown in the red pill above the notation, e.g. "BPM 80" or "① 1・3拍目". */
  label: string;
  score: readonly MeasureSpec[];
  bpm: number;
  repeats: number;
  /** Overrides the reel's feel for this segment. */
  feel?: ReelFeel;
};

/**
 * Scenes of a "demo" reel: one groove plays under the whole reel, and each
 * scene shows it differently for a number of measures.
 */
export type ReelScene =
  | { kind: "title"; eyebrow: string; title: string[]; subtitle?: string[]; measures: number }
  /** Notes appear on the grid and in the notation as they sound. */
  | { kind: "build"; eyebrow: string; title: string[]; measures: number }
  /** The notation lights up as it plays. */
  | { kind: "play"; eyebrow: string; title: string[]; measures: number }
  | { kind: "image"; eyebrow: string; title: string[]; src: string; badges?: string[]; measures: number };

export type Reel = {
  slug: string;
  eyebrow: string;
  title: string[];
  /** Practice reels: grooves played back to back. */
  segments?: ReelSegment[];
  /** Demo reels: scenes over one looping groove. */
  demo?: { groove: readonly MeasureSpec[]; bpm: number; scenes: ReelScene[] };
  /** Playback feel for the whole reel (default: straight). */
  feel?: ReelFeel;
  caption: string;
  hashtags: string[];
};

const example = (slug: string, key: string): readonly MeasureSpec[] => {
  const spec = blogArticles.find((a) => a.slug === slug)?.examples[key];
  if (!spec) throw new Error(`No example ${slug}/${key}`);
  return spec;
};
const drill = (slug: string): readonly MeasureSpec[] => {
  const w = workouts.find((item) => item.slug === slug);
  if (!w) throw new Error(`No drill ${slug}`);
  return w.measures;
};

/** Same groove, getting faster. */
const speedUp = (score: readonly MeasureSpec[], bpms: number[], repeats = 2): ReelSegment[] =>
  bpms.map((bpm) => ({ label: `BPM ${bpm}`, score, bpm, repeats }));

const TAGS = ["#ドラム", "#ドラム練習", "#ドラム譜", "#ドラマー", "#drums", "#drumgroove"];

export const reels: Reel[] = [
  {
    slug: "r00-intro",
    eyebrow: "はじめまして",
    title: ["Drum Score Lab"],
    demo: {
      groove: example("8beat-practice", "basic"),
      bpm: 100,
      scenes: [
        {
          kind: "title",
          eyebrow: "はじめまして",
          title: ["ドラム譜を", "ブラウザで", "無料で作れる"],
          subtitle: ["インストール不要・登録なしで使えます"],
          measures: 2,
        },
        { kind: "build", eyebrow: "使い方 1/3", title: ["クリックで", "音符を置く"], measures: 2 },
        { kind: "play", eyebrow: "使い方 2/3", title: ["そのまま譜面になって", "再生できる"], measures: 2 },
        {
          kind: "image",
          eyebrow: "使い方 3/3",
          title: ["PDF・PNG・MIDIで", "書き出し"],
          src: "lp/notation.webp",
          badges: ["PDF", "PNG", "MIDI"],
          measures: 2,
        },
      ],
    },
    caption: `はじめまして、Drum Score Lab です🥁

ブラウザだけでドラム譜を作れる無料のエディタを作っています。

✅ マス目をクリックして入力
✅ その場で譜面に変換＆再生
✅ PDF・PNG・MIDIで書き出し
✅ インストール・登録なしで使える

このアカウントでは、練習フレーズを譜面つきで投稿していきます。
プロフィールのリンクから無料で使えます。

Free drum notation editor in your browser — link in bio.`,
    hashtags: [...TAGS, "#ドラム初心者", "#楽譜作成", "#drumnotation"],
  },
  {
    slug: "r01-8beat",
    eyebrow: "基本のリズム",
    title: ["8ビート", "叩ける？"],
    segments: speedUp(example("8beat-practice", "basic"), [80, 110]),
    caption: `【8ビート】BPM 80 → 110 で叩いてみよう🥁

ハイハットは8分音符、スネアは2・4拍目、キックは1・3拍目。
2小節目はキックが1つ増えます。

まずは80でハイハットの粒をそろえて、慣れたら110へ。

譜面はプロフィールのリンクからエディタで開いて、好きなテンポで再生できます。`,
    hashtags: [...TAGS, "#8ビート", "#ドラム初心者"],
  },
  {
    slug: "r02-kick-quiz",
    eyebrow: "キック練習",
    title: ["どこまで", "踏める？"],
    segments: [
      { label: "① 1・3拍目", score: drill("kick-drill-01"), bpm: 90, repeats: 1 },
      { label: "② 1の&", score: drill("kick-drill-02"), bpm: 90, repeats: 1 },
      { label: "③ 2の&", score: drill("kick-drill-03"), bpm: 90, repeats: 1 },
      { label: "④ 1のa", score: drill("kick-drill-04"), bpm: 90, repeats: 1 },
    ],
    caption: `【キックどこまで踏める？】①→④でだんだん難しくなります🦶

① 1・3拍目
② 「1の&」に追加
③ 「2の&」に追加
④ 「1のa」に追加（16分の裏）

何番までいけたかコメントで教えてください👇
全部の譜面はプロフィールのリンクからエディタで再生できます。`,
    hashtags: [...TAGS, "#バスドラム", "#キック練習"],
  },
  {
    slug: "r03-16beat-ghost",
    eyebrow: "16ビート",
    title: ["ゴーストノートで", "グルーヴを出す"],
    segments: speedUp(example("16beat-basics", "ghost"), [70, 95], 3),
    caption: `【ゴーストノート】小さいスネアでグルーヴが変わる👻

（ ）が付いた音符がゴーストノート。「聞こえるか聞こえないか」くらいの音量で叩きます。
赤く光る音符を目で追いながら、一緒に叩いてみてください。

BPM 70 → 95
譜面はプロフィールのリンクからエディタで再生できます。`,
    hashtags: [...TAGS, "#16ビート", "#ゴーストノート"],
  },
  {
    slug: "r04-shuffle",
    eyebrow: "ノリを出す",
    title: ["シャッフルの", "跳ね方"],
    segments: speedUp(example("shuffle-triplet-groove", "shuffle"), [80, 110]),
    caption: `【シャッフル】跳ねるノリの正体は3連符🎶

ハイハットは3連符の1つ目と3つ目。真ん中を抜くと「タッ・タ タッ・タ」と跳ねます。
2小節目は2拍目の最後にキックが入ります。

BPM 80 → 110
譜面はプロフィールのリンクからエディタで再生できます。`,
    hashtags: [...TAGS, "#シャッフル", "#3連符"],
  },
  {
    slug: "r05-tom-fill",
    eyebrow: "フィルイン",
    title: ["タムを回る", "フィルイン"],
    segments: speedUp(example("drum-fill-basics", "toms"), [70, 95]),
    caption: `【タム回しフィル】3拍目からスネア→タム→フロア🥁

16分音符で上から順にタムを回って、次の小節の頭でクラッシュ。
フィルのあとにテンポを崩さず戻るのがいちばん大事です。

BPM 70 → 95
譜面はプロフィールのリンクからエディタで再生できます。`,
    hashtags: [...TAGS, "#フィルイン", "#ドラムフィル"],
  },
  {
    slug: "r06-open-hihat",
    eyebrow: "アレンジ",
    title: ["オープン", "ハイハット"],
    segments: speedUp(drill("hihat-drill-02"), [85, 110]),
    caption: `【オープンハイハット】○の音符でハイハットを開く✨

1小節目は「4の&」、2小節目は「2の&」と「4の&」で開きます。
開いたら、次の音でペダルを踏んでしっかり閉じるのがコツ。

BPM 85 → 110
譜面はプロフィールのリンクからエディタで再生できます。`,
    hashtags: [...TAGS, "#オープンハイハット", "#ハイハット"],
  },
  {
    slug: "r07-laidback",
    eyebrow: "聴き比べ",
    title: ["正確 vs", "レイドバック"],
    segments: [
      { label: "正確", score: example("8beat-practice", "basic"), bpm: 84, repeats: 2, feel: "straight" },
      { label: "レイドバック", score: example("8beat-practice", "basic"), bpm: 84, repeats: 2, feel: "laidback" },
    ],
    caption: `【聴き比べ】同じ8ビートでもノリが変わる🎧

前半は譜面どおり「正確」に、後半は「レイドバック」で再生しています。
レイドバックは、スネアを少し（約25ミリ秒）後ろに、ハイハットもわずかに後ろにずらした演奏です。キックはほぼジャスト。

ゆったりした曲で「タメ」を出したいときの感覚です。
エディタの「ノリ」から、楽器ごとにずらす量も自分で調整できます。`,
    hashtags: [...TAGS, "#レイドバック", "#グルーヴ", "#8ビート"],
  },
];
