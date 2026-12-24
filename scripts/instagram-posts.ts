// The first Instagram posts (@drumscorelab_). Each post is a carousel:
// slides below + a closing "open it in the editor" slide added by the renderer.
// Render with: npm run instagram:posts  → instagram/posts/<nn-slug>/<k>.png
//
// Scores reuse the blog examples and official drills so what is posted matches
// what people find on the site. Only original practice patterns, never songs.

import { blogArticles } from "@/lib/articles";
import { workouts, type MeasureSpec } from "@/lib/workouts";

export type Slide =
  | { kind: "cover"; eyebrow: string; title: string[]; subtitle?: string[]; score?: readonly MeasureSpec[] }
  | { kind: "score"; label?: string; heading: string[]; score: readonly MeasureSpec[]; note?: string[] }
  | { kind: "image"; heading: string[]; src: string; note?: string[] }
  | { kind: "text"; heading: string[]; bullets: string[] };

export type Post = {
  slug: string;
  slides: Slide[];
  caption: string;
  hashtags: string[];
};

const example = (slug: string, key: string): readonly MeasureSpec[] => {
  const article = blogArticles.find((a) => a.slug === slug);
  const spec = article?.examples[key];
  if (!spec) throw new Error(`No example ${slug}/${key}`);
  return spec;
};
const drill = (slug: string): readonly MeasureSpec[] => {
  const w = workouts.find((item) => item.slug === slug);
  if (!w) throw new Error(`No drill ${slug}`);
  return w.measures;
};

const BASE_TAGS = ["#ドラム", "#ドラム練習", "#ドラム譜", "#ドラマー", "#drums"];
const link = (path: string, campaign: string) =>
  `https://drumscorelab.com${path}?utm_source=instagram&utm_medium=social&utm_campaign=${campaign}`;

export const posts: Post[] = [
  {
    slug: "01-intro",
    slides: [
      {
        kind: "cover",
        eyebrow: "はじめまして",
        title: ["ドラム譜を", "ブラウザで無料で", "作れるエディタ"],
        subtitle: ["Drum Score Lab", "インストール不要・登録なしで使えます"],
      },
      { kind: "image", heading: ["① クリックで音符を置く"], src: "lp/grid.webp", note: ["ハイハット・スネア・キックなどの", "マス目をクリックするだけ"] },
      { kind: "image", heading: ["② そのまま譜面になる"], src: "lp/notation.webp", note: ["入力した内容が", "リアルタイムでドラム譜に変わります"] },
      { kind: "image", heading: ["③ 再生して書き出す"], src: "lp/controls-ja.webp", note: ["BPMを変えて再生", "PDF・PNG・MIDIで保存"] },
    ],
    caption: `はじめまして、Drum Score Lab です🥁

ブラウザだけでドラム譜を作れる無料のエディタを作っています。

✅ マス目をクリックして入力
✅ その場で譜面に変換＆再生
✅ PDF・PNG・MIDIで書き出し
✅ インストール・登録なしで使える

このアカウントでは、練習フレーズを譜面つきで投稿していきます。
気になった譜面は、プロフィールのリンクからエディタで開いて再生できます。

Free drum notation editor in your browser — link in bio.`,
    hashtags: [...BASE_TAGS, "#ドラム初心者", "#楽譜作成", "#drumnotation"],
  },
  {
    slug: "02-8beat",
    slides: [
      { kind: "cover", eyebrow: "基本のリズム", title: ["8ビートの", "基本パターン"], subtitle: ["まずはここから"], score: example("8beat-practice", "basic").slice(0, 1) },
      { kind: "score", label: "STEP 1", heading: ["基本の8ビート"], score: example("8beat-practice", "basic"), note: ["ハイハットは8分音符、スネアは2・4拍目", "2小節目はキックを「3の&」に1つ追加"] },
      { kind: "score", label: "STEP 2", heading: ["キックを動かす"], score: example("8beat-practice", "variations"), note: ["1小節目：「2の&」にキック", "2小節目：「1のa」と「3の&」にキック"] },
    ],
    caption: `【8ビートの基本】保存して練習しよう📌

ロックやポップスでいちばん使うリズム「8ビート」。
ハイハットは8分音符でずっと刻み、スネアは2拍目と4拍目、キックは1拍目と3拍目が基本です。

STEP 1：基本形 → 2小節目でキックを1つ追加
STEP 2：キックの位置を動かしたバリエーション

最初はBPM 70くらいから。
ハイハットの粒をそろえることを意識すると、一気にそれっぽくなります。

譜面はプロフィールのリンクからエディタで開いて、テンポを変えて再生できます🎧`,
    hashtags: [...BASE_TAGS, "#8ビート", "#ドラム初心者", "#ドラムレッスン"],
  },
  {
    slug: "03-reading",
    slides: [
      { kind: "cover", eyebrow: "初心者向け", title: ["ドラム譜の", "読み方"], subtitle: ["3枚でざっくり理解"], score: example("drum-notation-reading", "basic") },
      {
        kind: "text",
        heading: ["どこに何が書いてある？"],
        bullets: [
          "上のほう：×（バツ）の音符はハイハット・シンバル",
          "真ん中あたり：スネアとタム",
          "いちばん下：バスドラム（キック）",
          "記号：（ ）付きはゴースト、○付きはオープンハイハット",
        ],
      },
      { kind: "score", label: "数え方 1", heading: ["16分音符は「1 e & a」"], score: example("drum-notation-reading", "sixteen"), note: ["1拍を4つに分けて「イチ・イ・ト・ア」", "アクセントは各拍の頭"] },
      { kind: "score", label: "数え方 2", heading: ["3連符は「1 ト レ」"], score: example("drum-notation-reading", "triplet"), note: ["1拍を3つに分けて数える", "シャッフルの土台になるリズム"] },
    ],
    caption: `【ドラム譜の読み方】これだけ覚えればOK📖

ドラム譜は「縦の位置＝楽器」「横＝タイミング」です。

🔸 上のほうの×：ハイハット・シンバル
🔸 真ん中：スネア・タム
🔸 いちばん下：バスドラム

数え方は
・16分音符 → 「1 e & a」（イチ・イ・ト・ア）
・3連符 → 「1 ト レ」

読めるようになると、練習できるフレーズが一気に増えます。
エディタで再生しながら見ると、音と譜面がつながって覚えやすいです🎧`,
    hashtags: [...BASE_TAGS, "#ドラム初心者", "#楽譜の読み方", "#ドラム譜の読み方"],
  },
  {
    slug: "04-kick-quiz",
    slides: [
      { kind: "cover", eyebrow: "キック練習", title: ["どこまで", "踏める？"], subtitle: ["①→④ だんだん難しくなります", "コメントで教えてください"] },
      { kind: "score", label: "①", heading: ["1・3拍目"], score: drill("kick-drill-01"), note: ["2小節目は「3の&」を追加"] },
      { kind: "score", label: "②", heading: ["「1の&」に入れる"], score: drill("kick-drill-02"), note: ["1拍目に8分で2つ踏む"] },
      { kind: "score", label: "③", heading: ["「2の&」に入れる"], score: drill("kick-drill-03"), note: ["スネアの直前に踏むので", "スネアとずれないように"] },
      { kind: "score", label: "④", heading: ["「1のa」に入れる"], score: drill("kick-drill-04"), note: ["16分の裏。いちばん難しい位置"] },
    ],
    caption: `【キックどこまで踏める？】①〜④で挑戦してみてください🦶

ハイハットとスネアは同じまま、キックの位置だけが変わっていきます。

① 1・3拍目（基本）
② 「1の&」に追加
③ 「2の&」に追加
④ 「1のa」に追加（16分の裏）

何番までいけたか、コメントで教えてください👇

全部の譜面はエディタで開いてテンポを落として再生できます。プロフィールのリンクからどうぞ。`,
    hashtags: [...BASE_TAGS, "#バスドラム", "#キック練習", "#ドラム基礎練"],
  },
  {
    slug: "05-16beat",
    slides: [
      { kind: "cover", eyebrow: "次のステップ", title: ["16ビートの", "基本"], subtitle: ["片手刻みと両手刻み"], score: example("16beat-basics", "oneHand").slice(0, 1) },
      { kind: "score", label: "STEP 1", heading: ["片手で16分を刻む"], score: example("16beat-basics", "oneHand"), note: ["各拍の頭にアクセント", "2小節目はキックを「1のa」と「3の&」に"] },
      { kind: "score", label: "STEP 2", heading: ["両手で刻む"], score: example("16beat-basics", "alternating"), note: ["右左交互に刻み、2・4拍目は", "ハイハットの代わりにスネア"] },
      { kind: "score", label: "STEP 3", heading: ["ゴーストノートを足す"], score: example("16beat-basics", "ghost"), note: ["「2のa」と「4のa」に小さいスネア", "（ ）付きの音符がゴースト"] },
    ],
    caption: `【16ビートの基本】8ビートの次はこれ🔥

STEP 1：片手で16分音符を刻む（各拍の頭にアクセント）
STEP 2：両手で交互に刻む。2・4拍目はスネア
STEP 3：ゴーストノート（小さく叩くスネア）を追加

速いテンポは両手刻み、ゆったりした曲は片手刻みが多いです。
ゴーストノートは「聞こえるか聞こえないか」くらいの音量で叩くのがコツ。

譜面はエディタで開くとゴーストの音量差も再生で確認できます🎧`,
    hashtags: [...BASE_TAGS, "#16ビート", "#ゴーストノート", "#ドラムレッスン"],
  },
  {
    slug: "06-fills",
    slides: [
      { kind: "cover", eyebrow: "フィルイン", title: ["はじめての", "フィルイン"], subtitle: ["4拍目から少しずつ"], score: example("drum-fill-basics", "snare").slice(1) },
      { kind: "score", label: "STEP 1", heading: ["スネアだけのフィル"], score: example("drum-fill-basics", "snare"), note: ["1小節目：4拍目に8分で2つ", "2小節目：4拍目に16分で4つ"] },
      { kind: "score", label: "STEP 2", heading: ["タムを回る"], score: example("drum-fill-basics", "toms"), note: ["3拍目からスネア→タム1→タム2→フロア", "次の小節の頭でクラッシュ"] },
      { kind: "score", label: "STEP 3", heading: ["3連符のフィル"], score: example("drum-fill-basics", "triplet"), note: ["4拍目だけ3連符で", "スネア→タム1→フロア"] },
    ],
    caption: `【はじめてのフィルイン】短いものから始めよう🥁

フィルインは、小節の終わりに入れる「つなぎ」のフレーズ。
いきなり1小節まるごとではなく、4拍目だけから始めるのがおすすめです。

STEP 1：スネアだけ（8分 → 16分）
STEP 2：タムを上から順に回る
STEP 3：3連符でリズムに変化をつける

大事なのは、フィルのあとに次の小節の頭（クラッシュ）へテンポを崩さず戻ること。

全部の譜面はプロフィールのリンクからエディタで再生できます。`,
    hashtags: [...BASE_TAGS, "#フィルイン", "#ドラムフィル", "#ドラム初心者"],
  },
  {
    slug: "07-shuffle",
    slides: [
      { kind: "cover", eyebrow: "ノリを出す", title: ["シャッフルの", "叩き方"], subtitle: ["3連符で考えるとわかりやすい"], score: example("shuffle-triplet-groove", "shuffle").slice(0, 1) },
      { kind: "score", label: "STEP 1", heading: ["まずは3連符を刻む"], score: example("shuffle-triplet-groove", "triplets"), note: ["1拍を3つに分けて「1 ト レ」"] },
      { kind: "score", label: "STEP 2", heading: ["真ん中を抜くとシャッフル"], score: example("shuffle-triplet-groove", "shuffle"), note: ["ハイハットは3連の1つ目と3つ目", "2小節目は2拍目の最後にキック"] },
      { kind: "score", label: "STEP 3", heading: ["ゴーストで跳ねる"], score: example("shuffle-triplet-groove", "ghost"), note: ["2・4拍目の3連の最後に", "小さいスネア"] },
    ],
    caption: `【シャッフルの叩き方】跳ねるノリの正体は3連符🎶

STEP 1：3連符で「1 ト レ」と刻む
STEP 2：真ん中を抜く → 「タッ・タ タッ・タ」のシャッフルに
STEP 3：ゴーストノートでさらに跳ねさせる

ブルース、ロックンロール、ファンクなど、いろいろなジャンルで出てくるリズムです。
まずはゆっくり、3連の真ん中を頭の中で数えながら叩いてみてください。

エディタで再生すると跳ね方がよくわかります🎧`,
    hashtags: [...BASE_TAGS, "#シャッフル", "#3連符", "#ドラムレッスン"],
  },
  {
    slug: "08-open-hihat",
    slides: [
      { kind: "cover", eyebrow: "アレンジ", title: ["オープン", "ハイハット"], subtitle: ["1つ足すだけで雰囲気が変わる"], score: example("8beat-practice", "openHat") },
      { kind: "score", label: "STEP 1", heading: ["4拍目の裏で開く"], score: example("8beat-practice", "openHat"), note: ["「4の&」でハイハットを開き", "次の1拍目で閉じる"] },
      { kind: "score", label: "STEP 2", heading: ["2か所で開く"], score: drill("hihat-drill-02"), note: ["2小節目は「2の&」と「4の&」で開く", "閉じる音は4分音符に"] },
    ],
    caption: `【オープンハイハット】いつもの8ビートに1つ足すだけ✨

ハイハットを「開いて叩く」と、シャーッと伸びる音になります。
いつもの8ビートの「4の&」で開くだけで、一気にノリが出ます。

STEP 1：4拍目の裏で開き、次の小節の頭でしっかり閉じる
STEP 2：2拍目と4拍目の裏、2か所で開く

ポイントは閉じるタイミング。足でペダルを踏んで「チッ」と止めるところまでがセットです。

譜面の○が付いた音符がオープンです。エディタで開いて再生してみてください🎧`,
    hashtags: [...BASE_TAGS, "#オープンハイハット", "#ハイハット", "#8ビート"],
  },
  {
    slug: "09-how-to",
    slides: [
      { kind: "cover", eyebrow: "使い方", title: ["ドラム譜を", "3ステップで", "作る方法"], subtitle: ["スマホでもパソコンでもOK"] },
      { kind: "image", heading: ["① マス目をクリック"], src: "lp/grid.webp", note: ["横がタイミング、縦が楽器", "1拍の分割（16分・3連など）も選べます"] },
      { kind: "image", heading: ["② ▶ で再生して確認"], src: "lp/controls-ja.webp", note: ["BPMを変えてゆっくり再生", "ゴースト・アクセントも切り替え可能"] },
      { kind: "image", heading: ["③ 書き出し・保存"], src: "lp/notation.webp", note: ["PDF・PNG・MIDIで書き出し", "Googleログインでクラウド保存"] },
    ],
    caption: `【使い方】ドラム譜は3ステップで作れます📝

① マス目をクリックして音符を置く
② ▶ボタンで再生して確認（BPMも変えられます）
③ PDF・PNG・MIDIで書き出し

インストールも登録も不要で、ブラウザを開けばすぐ使えます。
Googleでログインすると、作った譜面をクラウドに保存したり、みんなに公開したりもできます。

バンドのアレンジメモや、レッスンの宿題、耳コピの整理にどうぞ。
👉 プロフィールのリンクから無料で使えます`,
    hashtags: [...BASE_TAGS, "#楽譜作成", "#ドラム初心者", "#バンド"],
  },
];

export const editorLink = (slug: string) => link("/editor", slug);
