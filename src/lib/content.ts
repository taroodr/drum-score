export type LocalizedText = {
  title: string;
  description: string;
};

export type TutorialArticle = {
  slug: string;
  updatedAt: string;
  en: LocalizedText & {
    intro: string;
    steps: string[];
  };
  ja: LocalizedText & {
    intro: string;
    steps: string[];
  };
};

export type SampleScore = {
  slug: string;
  updatedAt: string;
  bpm: number;
  style: string;
  musicXmlPath?: string;
  en: LocalizedText & {
    pattern: string[];
    tips: string[];
  };
  ja: LocalizedText & {
    pattern: string[];
    tips: string[];
  };
};

export type FaqItem = {
  question: string;
  answer: string;
};

export const tutorialArticles: TutorialArticle[] = [
  {
    slug: "drum-notation-reading",
    updatedAt: "2026-02-06",
    en: {
      title: "How to Read Drum Notation",
      description:
        "A beginner-friendly tutorial for reading drum notation, understanding note heads, and counting subdivisions.",
      intro:
        "If you are searching for drum notation basics, start with staff layout and note positions before speed practice.",
      steps: [
        "Read the five-line staff top-down: cymbals on top, snare in the middle, kick on the bottom space.",
        "Count one beat as 1 e + a for 16th notes, or 1-trip-let for triplets.",
        "Start at 60 BPM and loop one bar until hand and foot timing is stable.",
        "Use accent marks to shape groove dynamics instead of only playing louder.",
      ],
    },
    ja: {
      title: "ドラム譜の読み方ガイド",
      description:
        "ドラム譜の読み方を初心者向けに解説。音符の位置、記号、カウント方法を短時間で理解できます。",
      intro:
        "「ドラム譜 読み方」を学ぶなら、まずは譜面上の配置とカウントをセットで覚えるのが最短です。",
      steps: [
        "五線譜は上がシンバル、中央がスネア、下側がキックの位置として読む。",
        "16分は「1 e + a」、三連符は「1-trip-let」でカウントする。",
        "最初は60 BPM程度で1小節を繰り返し、手足の同期を優先する。",
        "アクセント記号を意識して、強弱でグルーヴを作る。",
      ],
    },
  },
  {
    slug: "8beat-practice",
    updatedAt: "2026-02-06",
    en: {
      title: "8 Beat Drum Practice Routine",
      description:
        "A practical 8 beat drum practice plan with hi-hat timing, kick placement, and fill transitions.",
      intro:
        "For players searching 8 beat practice ideas, this plan builds consistency before adding fills.",
      steps: [
        "Play hi-hat 8th notes steadily with a metronome and keep each stroke even.",
        "Add snare on beats 2 and 4 while maintaining relaxed stick height.",
        "Place kick on beats 1 and 3 first, then add syncopation on the and of 3.",
        "Finish with a one-beat fill and return to groove without tempo drift.",
      ],
    },
    ja: {
      title: "8ビート練習メニュー",
      description:
        "8ビートの基礎練習を段階的に進めるチュートリアル。ハイハット、キック、フィルのつなぎまで解説。",
      intro:
        "「8ビート 練習」で安定した演奏を目指すなら、シンプルな反復とテンポ管理が重要です。",
      steps: [
        "メトロノームに合わせてハイハット8分を均等に刻む。",
        "スネアを2拍目と4拍目に置き、力みのないフォームを保つ。",
        "キックを1拍目・3拍目から始め、慣れたら3拍裏を追加する。",
        "1拍の短いフィルを入れて、テンポを崩さずグルーヴに戻る。",
      ],
    },
  },
];

export const sampleScores: SampleScore[] = [
  {
    slug: "power-grunge-intro",
    updatedAt: "2026-02-06",
    bpm: 117,
    style: "Grunge Rock",
    musicXmlPath: "/samples/power-grunge-intro.musicxml",
    en: {
      title: "Power Grunge Intro Drum Score (Sample Groove)",
      description:
        "Public sample drum score for a 90s-style grunge intro groove with beginner-friendly sticking notes.",
      pattern: [
        "Closed hat: steady 8th notes with medium accents",
        "Snare: strong backbeat on 2 and 4",
        "Kick: 1, 1+, 3, 3+ (repeat for intro drive)",
      ],
      tips: [
        "Keep backbeat height consistent before increasing tempo.",
        "Use compact kick motion to avoid rushing the and-counts.",
      ],
    },
    ja: {
      title: "パワーグランジ・イントロ ドラム譜（サンプル）",
      description:
        "90年代グランジ系イントロを想定した公開用サンプル譜面。既存曲名なしで練習に使えます。",
      pattern: [
        "クローズドハット: 8分を一定に刻む",
        "スネア: 2拍目と4拍目を強く置く",
        "キック: 1拍、1拍裏、3拍、3拍裏（イントロで反復）",
      ],
      tips: [
        "先にバックビートの高さをそろえると安定します。",
        "キックは小さく踏んで裏拍の走りを防ぎます。",
      ],
    },
  },
  {
    slug: "seven-nation-army",
    updatedAt: "2026-02-06",
    bpm: 124,
    style: "Garage Rock",
    en: {
      title: "Seven Nation Army Drum Score (Sample Groove)",
      description:
        "Sample drum notation inspired by Seven Nation Army groove for timing and dynamic control practice.",
      pattern: [
        "Hi-hat: closed 8th notes",
        "Snare: backbeat with occasional ghost notes",
        "Kick: simple downbeat support",
      ],
      tips: [
        "Leave space between notes and avoid overplaying fills.",
        "Focus on consistency over volume.",
      ],
    },
    ja: {
      title: "Seven Nation Army ドラム譜（サンプル）",
      description:
        "Seven Nation Army風グルーヴのサンプル譜面。シンプルなビートの安定化に最適です。",
      pattern: [
        "ハイハット: クローズの8分",
        "スネア: バックビート中心、必要に応じてゴースト",
        "キック: ダウンビートを支える配置",
      ],
      tips: [
        "詰め込みすぎず音価の余白を意識する。",
        "音量よりタイムの安定を優先する。",
      ],
    },
  },
  {
    slug: "uptown-funk",
    updatedAt: "2026-02-06",
    bpm: 115,
    style: "Funk",
    en: {
      title: "Uptown Funk Drum Score (Sample Groove)",
      description:
        "Sample drum score inspired by Uptown Funk style pocket groove, focusing on 16th-note feel.",
      pattern: [
        "Hi-hat: tight 16th with slight accents",
        "Snare: 2 and 4 plus ghost-note texture",
        "Kick: syncopated pattern around beat 1 and 3",
      ],
      tips: [
        "Mute hi-hat ring with foot pressure for clean pocket.",
        "Practice ghost notes at low velocity first.",
      ],
    },
    ja: {
      title: "Uptown Funk ドラム譜（サンプル）",
      description:
        "Uptown Funk風ポケットグルーヴのサンプル譜面。16分フィールの練習向け。",
      pattern: [
        "ハイハット: タイトな16分に軽いアクセント",
        "スネア: 2拍目/4拍目＋ゴースト",
        "キック: 1拍・3拍周辺のシンコペーション",
      ],
      tips: [
        "左足でハイハットの余韻を抑えて輪郭を出す。",
        "ゴーストは小さい音量で先にコントロールする。",
      ],
    },
  },
];

export const faqContent = {
  en: {
    title: "FAQ",
    updated: "Last updated: 2026-12-23",
    items: [
      {
        question: "How do I write drum notation?",
        answer:
          "Click the grid to place notes; each row is one instrument and each column is one count of the beat. The staff under the grid updates as you go, so you can check the notation while you write. When you are done, export it as PDF, PNG or MIDI.",
      },
      {
        question: "Can I export drum scores as PDF and MIDI?",
        answer:
          "Yes. Use the export controls to download PDF, image, or MIDI directly from the editor.",
      },
      {
        question: "Can I save my drum scores?",
        answer:
          "You can save locally in your browser, and signed-in users can save and load scores from cloud storage.",
      },
      {
        question: "How do I change the division of a beat?",
        answer:
          "Click the beat number in the Division row above the grid. A menu opens where you can choose 2 (8th notes), 3 (triplets), 4 (16th notes), 6 (sextuplets) or 8 (32nd notes). Switch to \"Whole measure\" to change all four beats of that measure at once. Notes that do not fit the new grid move to the nearest cell.",
      },
      {
        question: "Can I mix triplets and 16th notes in the same measure?",
        answer:
          "Yes. Every beat has its own division, so a measure can hold 16th notes on beats 1–3 and a triplet fill on beat 4. Triplets and sextuplets are drawn with a tuplet bracket in the notation.",
      },
      {
        question: "Can I copy a beat to another beat?",
        answer:
          "Yes. Open the division menu of the beat you want to copy and choose \"Copy this beat\". Then open the menu of the target beat and choose \"Paste\". The division and every note in the beat are copied, and the target beat is replaced.",
      },
      {
        question: "What do the letters above the grid mean?",
        answer:
          "They are the spoken counts of each cell: \"1 e & a\" for 16th notes, \"1 & a\" for triplets and \"1 la li & la li\" for sextuplets. The bold number is the beat in the measure.",
      },
      {
        question: "How do I write ghost notes, accents and flams?",
        answer:
          "Choose Ghost, Accent or Flam under Note type before you click a cell. Ghost notes are drawn in parentheses, accents get an accent mark (>) and flams get a grace note. Clicking a note with a different type selected changes its type; clicking it with the same type removes it.",
      },
      {
        question: "Is Drum Score Lab free? Do I need an account?",
        answer:
          "It is free and runs in the browser with nothing to install. You can write, play back, export and save in your browser without an account. Signing in with Google is only needed for cloud saving and for publishing scores to the community.",
      },
      {
        question: "How long can a score be, and what tempos can I use?",
        answer:
          "A score can have up to 32 measures in 4/4. Playback tempo can be set from 30 to 400 BPM.",
      },
      {
        question: "How do I publish a score to the community?",
        answer:
          "Sign in, save the score to the cloud, then open \"Load from Cloud\" and press the lock icon (🔒) next to that score to make it public; it turns into a globe (🌍). You can also choose whether your author name is shown. Public scores appear on the Community page, and you can make them private again at any time.",
      },
      {
        question: "Can I edit a score someone else published?",
        answer:
          "Yes. Press \"Edit This Score\" on its community page to copy it into your editor. This replaces what is in your editor and its browser save, so save your own work first if you want to keep it.",
      },
    ] as FaqItem[],
  },
  ja: {
    title: "よくある質問",
    updated: "最終更新日: 2026-12-23",
    items: [
      {
        question: "ドラム譜の書き方は？",
        answer:
          "グリッドのマスをクリックして音符を置きます。行が楽器、列が拍の中の位置です。グリッドの下の五線譜が入力に合わせて更新されるので、譜面を確かめながら書けます。できたら PDF・PNG・MIDI に書き出せます。",
      },
      {
        question: "PDFやMIDIに書き出せますか？",
        answer:
          "可能です。エディタのエクスポート操作からPDF・画像・MIDIを保存できます。",
      },
      {
        question: "譜面データの保存はできますか？",
        answer:
          "ブラウザのローカル保存に対応しています。ログイン時はクラウド保存と読み込みも使えます。",
      },
      {
        question: "拍の分割（8分・3連符・16分など）はどう変えますか？",
        answer:
          "グリッドの上の「分割」の欄で、変えたい拍の数字をクリックします。メニューが開くので、2（8分）、3（3連符）、4（16分）、6（6連符）、8（32分）から選びます。「この小節全体」に切り替えると、その小節の4拍をまとめて変えられます。新しいマスに乗らない音符は、一番近いマスに移ります。",
      },
      {
        question: "1小節の中で3連符と16分音符を混ぜられますか？",
        answer:
          "できます。分割は拍ごとに設定できるので、1〜3拍目は16分、4拍目だけ3連符のフィル、といった書き方ができます。3連符と6連符は、五線譜に連符の括弧付きで表示されます。",
      },
      {
        question: "拍をコピーして別の拍に貼り付けられますか？",
        answer:
          "できます。コピーしたい拍の分割メニューを開いて「この拍をコピー」を押し、貼り付けたい拍のメニューで「貼り付け」を押します。分割と、その拍の音符がまとめてコピーされ、貼り付け先の拍は置き換わります。",
      },
      {
        question: "グリッドの上の「1 e & a」は何ですか？",
        answer:
          "各マスの数え方です。16分なら「1 e & a」、3連符なら「1 & a」、6連符なら「1 la li & la li」と表示されます。太字の数字は、小節の中で何拍目かを表します。",
      },
      {
        question: "ゴーストノート・アクセント・フラムはどう書きますか？",
        answer:
          "マスをクリックする前に、NOTE TYPE で Ghosted・Accentuated・Flam を選びます。ゴーストノートは括弧付き、アクセントはアクセント記号（>）付き、フラムは装飾音付きで五線譜に表示されます。別の種類を選んだまま置いてある音符をクリックすると種類が変わり、同じ種類のままクリックすると消えます。",
      },
      {
        question: "無料ですか？アカウント登録は必要ですか？",
        answer:
          "無料で、ブラウザだけで使えます。インストールは不要です。譜面の入力・再生・書き出し・ブラウザへの保存は、ログインしなくても使えます。Google でのログインが必要なのは、クラウド保存とコミュニティへの公開だけです。",
      },
      {
        question: "何小節まで書けますか？テンポの範囲は？",
        answer:
          "4/4拍子で最大32小節まで書けます。再生のテンポは 30〜400 BPM の範囲で設定できます。",
      },
      {
        question: "譜面をコミュニティに公開するには？",
        answer:
          "ログインして譜面をクラウドに保存し、「クラウドから読込」の一覧で、その譜面の横にある鍵のアイコン（🔒）を押すと公開されます（地球のアイコン 🌍 に変わります）。作者名を表示するかどうかも選べます。公開した譜面はコミュニティのページに載り、いつでも非公開に戻せます。",
      },
      {
        question: "ほかの人が公開した譜面を編集できますか？",
        answer:
          "できます。公開ページの「この譜面を編集する」を押すと、自分のエディタにコピーされます。このとき、エディタの内容とブラウザへの保存は置き換わるので、残したい譜面は先に保存しておいてください。",
      },
    ] as FaqItem[],
  },
} as const;

export function getTutorialBySlug(slug: string) {
  return tutorialArticles.find((item) => item.slug === slug);
}

export function getSampleScoreBySlug(slug: string) {
  return sampleScores.find((item) => item.slug === slug);
}
