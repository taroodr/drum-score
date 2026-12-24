export type LandingFeature = {
  badge: string;
  title: string;
  body: string;
  bullets: string[];
  image?: { src: string; alt: string; width: number; height: number; light?: boolean };
};

export type LandingCopy = {
  badge: string;
  titleLines: [string, string];
  lead: string;
  definition: string;
  ctaPrimary: string;
  ctaSecondary: string;
  ctaNote: string;
  stepsTitle: [string, string];
  stepsLead: string;
  steps: { title: string; body: string }[];
  features: LandingFeature[];
  cards: { title: string; body: string }[];
  cardsTitle: string;
  faqTitle: string;
  linksTitle: string;
  links: { faq: string; blog: string; community: string };
  guidesTitle: string;
  heroAlt: string;
  openEditor: string;
  editorTitle: string;
  editorLead: string;
};

const gridImage = { src: "/lp/grid.webp", width: 1290, height: 413 };
export const notationImage = { src: "/lp/notation.webp", width: 600, height: 200, light: true };
const controlsImage = { src: "/lp/controls-ja.webp", width: 1892, height: 444 };
/** English UI, for every locale except ja. */
export const controlsImageEn = { src: "/lp/controls-en.webp", width: 1792, height: 442 };

/** Landing copy for en/ja. The other locales are in landingLocales.ts. */
export const fullLanding: Record<"en" | "ja", LandingCopy> = {
  ja: {
    badge: "無料のドラム譜エディタ",
    titleLines: ["ドラム譜作成を、", "ブラウザだけで。"],
    lead:
      "グリッドをクリックすると五線譜ができあがり、その場で音を鳴らして確かめられます。できた譜面は PDF・PNG・MIDI に書き出して、練習にもバンドでの共有にも。",
    definition:
      "Drum Score Lab は、ブラウザで使える無料のドラム譜作成エディタです。インストールもアカウントも不要で、すぐに書き始められます。",
    ctaPrimary: "エディタで書き始める",
    ctaSecondary: "みんなの譜面を見る",
    ctaNote: "インストール不要・登録不要・無料",
    stepsTitle: ["置いて、聴いて、", "書き出す。"],
    stepsLead: "五線に音符をひとつずつ書く必要はありません。マスを選ぶと、譜面はエディタが描きます。",
    steps: [
      {
        title: "クリックで置く",
        body: "ハイハット・スネア・キック・タム・シンバルが1行ずつ。拍のマスをクリックすると音符が入ります。8分・16分・三連符は拍ごとに切り替えられます。",
      },
      {
        title: "再生して確かめる",
        body: "再生ボタンを押すと、書いたとおりに鳴ります。テンポは 30〜400 BPM。ずれや抜けを耳で確かめながら直せます。",
      },
      {
        title: "書き出して使う",
        body: "PDF は譜面台やプリントに、PNG はチャットや SNS に、MIDI は DAW や電子ドラムの音源に。",
      },
    ],
    features: [
      {
        badge: "入力",
        title: "マスを選ぶだけで、きれいな五線譜に",
        body: "グリッドで入力した内容は、そのまま標準的なドラム譜の記譜で表示されます。符尾や連桁、休符の整理はエディタにおまかせ。",
        bullets: [
          "アクセント・ゴーストノート・フラムに対応",
          "1〜32小節まで自由に増やせる",
          "ロック・ポップ・シャッフルのサンプルから書き始められる",
        ],
        image: { ...notationImage, alt: "Drum Score Lab が描いた8ビートの五線譜" },
      },
      {
        badge: "編集",
        title: "音符の種類も、小節の増減もワンクリック",
        body: "ノートの種類を切り替えてからマスを押すだけで、強弱のついたフレーズが書けます。小節の追加や削除、表示の拡大縮小もツールバーからすぐに。",
        bullets: [
          "Normal / Ghosted / Accentuated / Flam を切り替えて入力",
          "表示ズームで細かい16分や三連符も見やすく",
          "書き出しメニューから PDF・PNG・MIDI を選ぶだけ",
        ],
        image: { ...controlsImage, alt: "再生、BPM、小節数、保存、書き出し、ノートの種類、サンプル、ズームをまとめたツールバー" },
      },
    ],
    cardsTitle: "保存も共有も、そのまま",
    cards: [
      { title: "ログインなしで試せる", body: "入力・再生・書き出しはログインなしで使えます。保存したくなったら Google でログインするだけ。" },
      { title: "クラウドに保存", body: "Google でログインすると、譜面をクラウドに保存して別の端末からも開けます。" },
      { title: "コミュニティに公開", body: "譜面を公開すると、ほかのドラマーが見たり、自分のエディタにコピーして練習したりできます。" },
    ],
    faqTitle: "よくある質問",
    heroAlt: "Drum Score Lab のドラム入力グリッド",
    openEditor: "エディタを全画面で開く",
    guidesTitle: "ドラム譜の書き方・読み方ガイド",
    linksTitle: "もっと知る",
    links: {
      faq: "よくある質問をすべて見る",
      blog: "ドラム譜の読み方・練習の記事",
      community: "コミュニティの公開ドラム譜",
    },
    editorTitle: "さっそく書いてみる",
    editorLead: "下のエディタはそのまま使えます。サンプルを読み込んで、マスをクリックしてみてください。",
  },
  en: {
    badge: "Free drum notation editor",
    titleLines: ["Make drum sheet music,", "right in your browser."],
    lead:
      "Click the grid and the staff writes itself. Play it back on the spot, then export the score as PDF, PNG or MIDI for practice or for your band.",
    definition:
      "Drum Score Lab is a free online drum sheet music maker and drum notation editor. No install and no account are needed to start writing.",
    ctaPrimary: "Start writing",
    ctaSecondary: "Browse community scores",
    ctaNote: "No install · No sign-up · Free",
    stepsTitle: ["Place it, hear it,", "export it."],
    stepsLead: "You don't have to draw notes on a staff one by one. Pick the cells and the editor engraves the score.",
    steps: [
      {
        title: "Click to place",
        body: "Hi-hat, snare, kick, toms and cymbals each get a row. Click a cell on the beat to add a note, and switch each beat between 8ths, 16ths and triplets.",
      },
      {
        title: "Play it back",
        body: "Press play and hear exactly what you wrote, at 30–400 BPM, so you can catch timing mistakes and missing notes by ear.",
      },
      {
        title: "Export and use it",
        body: "PDF for the music stand or printing, PNG for chats and social posts, MIDI for your DAW or e-drum module.",
      },
    ],
    features: [
      {
        badge: "Input",
        title: "Pick the cells, get clean notation",
        body: "Whatever you enter on the grid is shown in standard drum notation. Stems, beams and rests are handled by the editor.",
        bullets: [
          "Accents, ghost notes and flams",
          "Up to 32 measures per score",
          "Start from rock, pop or shuffle sample patterns",
        ],
        image: { ...notationImage, alt: "An 8-beat drum groove engraved by Drum Score Lab" },
      },
      {
        badge: "Editing",
        title: "Note types and measures in one click",
        body: "Switch the note type, then click a cell to write phrases with dynamics. Add or remove measures and zoom the view straight from the toolbar.",
        bullets: [
          "Normal, ghosted, accented and flam notes",
          "Zoom in to read dense 16ths and triplets",
          "Pick PDF, PNG or MIDI from the export menu",
        ],
        image: { ...controlsImageEn, alt: "Toolbar with playback, BPM, measures, save, export, note type, samples and zoom" },
      },
    ],
    cardsTitle: "Save and share as you go",
    cards: [
      { title: "Try it without signing in", body: "Writing, playback and export work without an account. Sign in with Google when you want to save." },
      { title: "Save to the cloud", body: "Sign in with Google to save scores to the cloud and open them on another device." },
      { title: "Publish to the community", body: "Publish a score so other drummers can view it or copy it into their own editor to practice." },
    ],
    faqTitle: "Frequently asked questions",
    heroAlt: "Drum Score Lab drum input grid",
    openEditor: "Open the full-screen editor",
    guidesTitle: "Drum notation guides",
    linksTitle: "Learn more",
    links: {
      faq: "All FAQ",
      blog: "Drum notation tutorials",
      community: "Community drum scores",
    },
    editorTitle: "Try it now",
    editorLead: "The editor below is ready to use. Load a sample and click a few cells.",
  },
};

export const heroImage = { ...gridImage };
