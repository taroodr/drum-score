// Reference articles for search queries people use before they need an editor:
// drum notation symbols, blank printable sheets and basic beats.
// Same format as articles.ts (which merges them into blogArticles).

import type { Article } from "@/lib/articles";
import {
  BACKBEAT,
  HH16,
  HH8,
  SHUFFLE_HH,
  TRIPLET_BACKBEAT,
  all,
  range,
} from "@/lib/workouts";

const PUBLISHED = "2026-12-24";
const QUARTERS = range(0, 12, 4);

const beatExamples: Article["examples"] = {
  eight: [{ divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 8] } }],
  eightPush: [{ divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 8, 10] } }],
  fourFloor: [{ divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: QUARTERS } }],
  disco: [
    {
      divisions: all(4),
      voices: { hihat: QUARTERS, "open-hihat": range(2, 14, 4), snare: BACKBEAT, kick: QUARTERS },
    },
  ],
  sixteen: [{ divisions: all(4), voices: { hihat: HH16, snare: BACKBEAT, kick: [0, 8, 10] } }],
  halfTime: [{ divisions: all(4), voices: { hihat: HH8, snare: [8], kick: [0, 6] } }],
  funk: [
    {
      divisions: all(4),
      voices: { hihat: HH8, snare: [4, 7, 9, 12], kick: [0, 2, 10] },
      kinds: { "snare:7": "ghost", "snare:9": "ghost", "snare:4": "accent", "snare:12": "accent" },
    },
  ],
  shuffle: [{ divisions: all(3), voices: { hihat: SHUFFLE_HH, snare: TRIPLET_BACKBEAT, kick: [0, 6] } }],
  jazz: [{ divisions: all(3), voices: { ride: [0, 3, 5, 6, 9, 11], "hh-pedal": TRIPLET_BACKBEAT } }],
  bossa: [
    {
      divisions: all(4),
      voices: { hihat: HH8, "cross-stick": [0, 6, 12], kick: [0, 6, 8, 14] },
    },
    {
      divisions: all(4),
      voices: { hihat: HH8, "cross-stick": [4, 10], kick: [0, 6, 8, 14] },
    },
  ],
};

const blankFiles = {
  barsA4: "/downloads/blank-drum-sheet-4-bars-a4.pdf",
  plainA4: "/downloads/blank-drum-sheet-plain-a4.pdf",
  barsLetter: "/downloads/blank-drum-sheet-4-bars-letter.pdf",
  plainLetter: "/downloads/blank-drum-sheet-plain-letter.pdf",
};
const blankPreview = { src: "/downloads/blank-drum-sheet-preview.svg", width: 595, height: 842 };

export const referenceArticles: Article[] = [
  // ------------------------------------------------------------------
  {
    slug: "drum-notation-symbols",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    examples: {
      cymbals: [
        { divisions: all(4), voices: { crash: [0], ride: [4], hihat: [8], "open-hihat": [12] } },
        { divisions: all(4), voices: { "hh-pedal": [0, 4, 8, 12] } },
      ],
      drums: [
        { divisions: all(4), voices: { tom1: [0], tom2: [4], tom3: [8], snare: [12] } },
        { divisions: all(4), voices: { "cross-stick": [0, 4], kick: [8, 12] } },
      ],
      dynamics: [
        {
          divisions: all(4),
          voices: { snare: [0, 4, 8, 12] },
          kinds: { "snare:4": "accent", "snare:8": "ghost", "snare:12": "flam" },
        },
      ],
    },
    relatedDrills: ["Kick Drill 01 · Downbeats", "Hi-Hat Drill 02 · Open hi-hat on the &"],
    en: {
      title: "Drum Notation Key: Drum Sheet Music Symbols Explained",
      description:
        "A drum notation key with examples: where the hi-hat, ride, crash, snare, toms and kick sit on the staff, plus symbols for accents, ghost notes, flams, rolls, open hi-hat and repeats.",
      intro:
        "Use this page as a drum key while you read or write a chart. It lists the staff position of each drum and cymbal first, then the symbols that change how a note is played. Publishers differ in small details, so if a chart prints its own key, follow that one.",
      sections: [
        {
          heading: "Cymbals and hi-hat (x note heads)",
          blocks: [
            {
              type: "ul",
              items: [
                "Crash cymbal: x on a ledger line above the staff.",
                "Hi-hat, played with a stick: x in the space above the top line.",
                "Ride cymbal: x on the top line.",
                "Open hi-hat: a hi-hat note with a small o above it. A + means closed.",
                "Hi-hat pedal, played with the foot: x below the bottom line.",
              ],
            },
            { type: "score", example: "cymbals", caption: "Measure 1: crash, ride, closed hi-hat, open hi-hat. Measure 2: hi-hat with the foot." },
          ],
        },
        {
          heading: "Drums (round note heads)",
          blocks: [
            {
              type: "ul",
              items: [
                "High tom: top space.",
                "Mid tom: second line from the top.",
                "Snare drum: third space from the bottom.",
                "Cross stick (side stick): x in the snare space.",
                "Floor tom: second space from the bottom.",
                "Bass drum (kick): bottom space.",
              ],
            },
            { type: "score", example: "drums", caption: "Measure 1: high tom, mid tom, floor tom, snare. Measure 2: cross stick twice, kick twice." },
          ],
        },
        {
          heading: "Dynamics and strokes",
          blocks: [
            {
              type: "ul",
              items: [
                "Accent (>): louder than the notes around it.",
                "Ghost note (note head in parentheses): very soft, usually on the snare.",
                "Flam (one small grace note): a soft stroke just before the main note.",
                "Drag or ruff (two small grace notes): two soft strokes just before the main note.",
                "Roll (slashes through the stem): fast repeated strokes for the length of the note.",
              ],
            },
            { type: "score", example: "dynamics", caption: "Four snare notes: normal, accent, ghost note, flam." },
          ],
        },
        {
          heading: "Repeats and form",
          blocks: [
            {
              type: "ul",
              items: [
                "Repeat signs (double bar with two dots): play the section between them again.",
                "One-bar repeat (% sign): play the previous measure again.",
                "1st and 2nd endings (numbered brackets): take the first ending, repeat, then skip to the second.",
                "D.C. / D.S.: go back to the beginning, or to the segno sign.",
                "Fill, written over slashes: improvise a fill for those beats.",
              ],
            },
          ],
        },
        {
          heading: "Write the symbols yourself",
          blocks: [
            {
              type: "p",
              text: "In the Drum Score Lab editor every row is labelled with its instrument, and accent, ghost note and flam are note types you choose before clicking a cell. The editor puts each note in the staff position listed above.",
            },
            { type: "link", slug: "drum-notation-reading", text: "Next: how to count rhythms and read a full groove" },
            { type: "link", slug: "blank-drum-sheet-music", text: "Blank drum sheet music with this key printed at the top (PDF)" },
          ],
        },
      ],
      faq: [
        {
          question: "What does an x mean in drum notation?",
          answer: "An x note head normally means a cymbal or hi-hat. An x in the snare space means a cross stick, where the stick is laid across the drum and struck on the rim.",
        },
        {
          question: "What does a + above a hi-hat note mean?",
          answer: "It means closed. An open hi-hat is marked with a small o, and a + after it often shows where to close the hi-hat again.",
        },
        {
          question: "Is drum notation the same in every book?",
          answer: "No. Snare and bass drum positions are almost always the same, but cymbals and toms can move by a line or space. Check the key at the front of the book or the top of the chart.",
        },
        {
          question: "What does a note in parentheses mean?",
          answer: "It is a ghost note: a very quiet stroke, usually on the snare, that you feel more than hear.",
        },
      ],
    },
    ja: {
      title: "ドラム譜の記号一覧｜音符の位置と奏法記号の意味",
      description:
        "ドラム譜の記号を譜例つきで一覧にしました。ハイハット・ライド・クラッシュ・スネア・タム・バスドラムの位置、アクセント、ゴーストノート、フラム、ロール、オープンハイハット、繰り返し記号の意味がわかります。",
      intro:
        "ドラム譜を読むとき・書くときに見返せる記号の一覧です。前半は「どの位置がどの楽器か」、後半は叩き方を表す記号をまとめています。楽譜によって細かな違いがあるので、譜面に凡例が付いている場合はそちらに従ってください。",
      sections: [
        {
          heading: "シンバル・ハイハットの記号（×の符頭）",
          blocks: [
            {
              type: "ul",
              items: [
                "クラッシュシンバル: 五線の上に短い線（加線）を足した位置の×。",
                "ハイハット（手で叩く）: 一番上の線のすぐ上の×。",
                "ライドシンバル: 一番上の線の×。",
                "オープンハイハット: ハイハットの音符の上に小さな o。+ はクローズの意味です。",
                "ハイハットペダル（足で踏む）: 一番下の線のすぐ下の×。",
              ],
            },
            { type: "score", example: "cymbals", caption: "1小節目: クラッシュ、ライド、クローズハイハット、オープンハイハット。2小節目: 足で踏むハイハット。" },
          ],
        },
        {
          heading: "太鼓の記号（丸い符頭）",
          blocks: [
            {
              type: "ul",
              items: [
                "ハイタム: 一番上の間。",
                "ロータム（ミッドタム）: 上から2番目の線。",
                "スネアドラム: 下から3番目の間。",
                "クロススティック（リムを使う奏法）: スネアの位置の×。",
                "フロアタム: 下から2番目の間。",
                "バスドラム（キック）: 一番下の間。",
              ],
            },
            { type: "score", example: "drums", caption: "1小節目: ハイタム、ロータム、フロアタム、スネア。2小節目: クロススティック2回、バスドラム2回。" },
          ],
        },
        {
          heading: "強弱・奏法の記号",
          blocks: [
            {
              type: "ul",
              items: [
                "アクセント（>）: まわりの音より強く叩きます。",
                "ゴーストノート（かっこ付きの音符）: ごく弱く叩きます。主にスネアで使います。",
                "フラム（小さな装飾音符が1つ）: 本音の直前に弱い音を1つ入れます。",
                "ドラッグ／ラフ（小さな装飾音符が2つ）: 本音の直前に弱い音を2つ入れます。",
                "ロール（符尾に斜線）: 音符の長さのあいだ細かく連打します。",
              ],
            },
            { type: "score", example: "dynamics", caption: "スネア4つ。左から、通常、アクセント、ゴーストノート、フラム。" },
          ],
        },
        {
          heading: "繰り返し・曲の進行の記号",
          blocks: [
            {
              type: "ul",
              items: [
                "リピート記号（2つの点が付いた複縦線）: はさまれた部分をもう一度演奏します。",
                "1小節リピート（% に似た記号）: 直前の小節をもう一度演奏します。",
                "1番カッコ・2番カッコ: 1回目は1番カッコ、繰り返した2回目は2番カッコへ進みます。",
                "D.C.／D.S.: 曲の最初、またはセーニョ記号の位置に戻ります。",
                "Fill（斜線の上に書かれる）: その拍に自由にフィルインを入れます。",
              ],
            },
          ],
        },
        {
          heading: "記号を自分で書いてみる",
          blocks: [
            {
              type: "p",
              text: "Drum Score Lab のエディタは、行ごとに楽器名が付いています。アクセント・ゴーストノート・フラムは、ノートの種類を選んでからマスをクリックするだけです。音符は、上の一覧と同じ位置に自動で書かれます。",
            },
            { type: "link", slug: "drum-notation-reading", text: "次に読む: リズムの数え方とドラム譜の読み方" },
            { type: "link", slug: "blank-drum-sheet-music", text: "この記号の一覧が上部に入った、白紙のドラム譜（PDF）" },
          ],
        },
      ],
      faq: [
        {
          question: "ドラム譜の×印は何の記号ですか？",
          answer: "×の符頭は、ふつうシンバルかハイハットを表します。スネアの位置に×がある場合はクロススティック（スティックを寝かせてリムを叩く奏法）です。",
        },
        {
          question: "ドラム譜の＋（プラス）は何の記号ですか？",
          answer: "ハイハットを閉じて叩く「クローズ」の記号です。開いて叩く「オープン」は小さな o で書かれ、o の後の + で閉じる場所を示すことがよくあります。",
        },
        {
          question: "ドラム譜の記号はどの楽譜でも同じですか？",
          answer: "スネアとバスドラムの位置はほぼ共通ですが、シンバルやタムの位置は楽譜によって線1つ分ほど違うことがあります。本の最初や譜面の上にある凡例を確認してください。",
        },
        {
          question: "かっこで囲まれた音符はどういう意味ですか？",
          answer: "ゴーストノートです。主にスネアで、聴こえるか聴こえないかくらいの弱い音で叩きます。",
        },
      ],
    },
  },
  // ------------------------------------------------------------------
  {
    slug: "blank-drum-sheet-music",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    examples: { sample: beatExamples.eightPush },
    relatedDrills: [],
    en: {
      title: "Blank Drum Sheet Music: Free Printable PDF (A4 & Letter)",
      description:
        "Free blank drum sheet music to print: PDF drum staff paper with a percussion clef and a drum key at the top, in A4 and US Letter, with or without bar lines. No sign-up.",
      intro:
        "Print these blank drum sheets to write grooves by hand, transcribe songs or teach. Each page has ten staves with a percussion clef, space for a title and tempo, and a drum key at the top so you don't have to remember the positions.",
      sections: [
        {
          heading: "Download the blank drum sheets",
          blocks: [
            {
              type: "download",
              files: [
                { href: blankFiles.barsLetter, label: "4 bars per line, US Letter (PDF)" },
                { href: blankFiles.barsA4, label: "4 bars per line, A4 (PDF)" },
                { href: blankFiles.plainLetter, label: "No bar lines, US Letter (PDF)" },
                { href: blankFiles.plainA4, label: "No bar lines, A4 (PDF)" },
              ],
              preview: { ...blankPreview, alt: "Blank drum sheet music page with a drum key and ten staves of four bars" },
            },
            { type: "p", text: "The files are free for personal use, lessons and bands. No account is needed." },
          ],
        },
        {
          heading: "Which version to print",
          blocks: [
            {
              type: "ul",
              items: [
                "4 bars per line: best for grooves and song charts, because most phrases are 4 or 8 bars long.",
                "No bar lines: best for fills, dense 16th notes and odd time signatures, where bars need different widths.",
                "Print at 100% (actual size). Letter is the standard size in the US and Canada; A4 is standard almost everywhere else.",
              ],
            },
          ],
        },
        {
          heading: "How to fill it in",
          blocks: [
            {
              type: "ol",
              items: [
                "Write the time signature after the clef, and the tempo at the top.",
                "Write the hi-hat or ride first, with x note heads.",
                "Add the snare, usually on beats 2 and 4, then the kick.",
                "Line up notes that are played together vertically.",
              ],
            },
            { type: "score", example: "sample", caption: "One bar of a basic rock beat, as it looks when filled in." },
            { type: "link", slug: "drum-notation-symbols", text: "See the full drum notation key" },
            { type: "link", slug: "basic-drum-beats", text: "10 basic drum beats to copy onto the page" },
          ],
        },
        {
          heading: "Or write it online and print the result",
          blocks: [
            {
              type: "p",
              text: "If you want a clean chart, enter the groove in the free Drum Score Lab editor instead: click the cells, listen to it, fix mistakes and export the finished score as a PDF.",
            },
          ],
        },
      ],
      faq: [
        {
          question: "Can I use normal staff paper for drums?",
          answer: "Yes. Drum notation uses the same five-line staff. The only difference is the percussion clef, two short vertical bars, in place of a treble or bass clef.",
        },
        {
          question: "Can I hand these sheets out in lessons?",
          answer: "Yes. You can print and copy them for students and band members for free.",
        },
      ],
    },
    ja: {
      title: "白紙のドラム譜（ドラム用五線譜）｜無料PDFダウンロード",
      description:
        "印刷してすぐ使える、白紙のドラム譜（ドラム用五線譜）の無料PDFです。ダウンロードしてA4でそのまま印刷できます。打楽器用の記号と、音符の位置がわかる一覧つき。A4・レターサイズ、4小節区切り・小節線なしから選べます。登録は不要です。",
      intro:
        "手書きでグルーヴを書きとめたり、耳コピをしたり、レッスンで使ったりできる、白紙のドラム譜です。1ページに10段あり、曲名とテンポの記入欄と、どの位置がどの楽器かの一覧が上部に入っています。",
      sections: [
        {
          heading: "白紙のドラム譜をダウンロード",
          blocks: [
            {
              type: "download",
              files: [
                { href: blankFiles.barsA4, label: "A4・1段4小節（PDF）" },
                { href: blankFiles.plainA4, label: "A4・小節線なし（PDF）" },
                { href: blankFiles.barsLetter, label: "レターサイズ・1段4小節（PDF）" },
                { href: blankFiles.plainLetter, label: "レターサイズ・小節線なし（PDF）" },
              ],
              preview: { ...blankPreview, alt: "音符の位置の一覧と、4小節ずつ区切られた10段の五線が入った白紙のドラム譜" },
            },
            { type: "p", text: "個人の練習、レッスン、バンドで無料で使えます。アカウント登録は必要ありません。" },
          ],
        },
        {
          heading: "どちらを使うか",
          blocks: [
            {
              type: "ul",
              items: [
                "1段4小節: グルーヴや曲の構成を書くのに向いています。多くの曲は4小節・8小節のまとまりでできているためです。",
                "小節線なし: フィルインや細かい16分音符、変拍子など、小節の幅を変えたいときに向いています。",
                "印刷するときは、倍率を100%（実際のサイズ）にしてください。日本ではA4が標準です。",
              ],
            },
          ],
        },
        {
          heading: "書き込み方",
          blocks: [
            {
              type: "ol",
              items: [
                "左端の記号の右に拍子を、上の欄にテンポを書きます。",
                "最初に、ハイハットかライドを×の符頭で書きます。",
                "次に、スネア（多くは2・4拍目）、最後にバスドラムを書きます。",
                "同時に叩く音は、縦の位置をそろえます。",
              ],
            },
            { type: "score", example: "sample", caption: "基本の8ビートを1小節書き込んだ例。" },
            { type: "link", slug: "drum-notation-symbols", text: "ドラム譜の記号一覧を見る" },
            { type: "link", slug: "basic-drum-beats", text: "書き写して練習できる、ドラムの基本パターン10選" },
          ],
        },
        {
          heading: "ブラウザで書いて印刷する方法も",
          blocks: [
            {
              type: "p",
              text: "きれいな譜面にしたいときは、無料の Drum Score Lab エディタで入力するのが手軽です。マスをクリックして音を確かめ、間違いを直してから、完成した譜面をPDFで書き出せます。",
            },
          ],
        },
      ],
      faq: [
        {
          question: "ふつうの五線紙でもドラム譜は書けますか？",
          answer: "書けます。ドラム譜も同じ五線を使います。違いは、ト音記号やヘ音記号の代わりに、打楽器用の記号（短い縦の太線2本）を書くことです。",
        },
        {
          question: "レッスンで生徒に配ってもいいですか？",
          answer: "はい。生徒やバンドのメンバーに、無料で印刷・コピーして配れます。",
        },
      ],
    },
  },
  // ------------------------------------------------------------------
  {
    slug: "basic-drum-beats",
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    examples: beatExamples,
    relatedDrills: [
      "Kick Drill 01 · Downbeats",
      "Hi-Hat Drill 01 · Accented 16ths",
      "Hi-Hat Drill 02 · Open hi-hat on the &",
      "Kick Drill 11 · Shuffle kick",
    ],
    en: {
      title: "10 Basic Drum Beats for Beginners (with Sheet Music)",
      description:
        "Ten basic drum beats every beginner should know, each with sheet music: rock, four-on-the-floor, disco, 16th-note, half-time, funk, shuffle, jazz swing and bossa nova.",
      intro:
        "These ten beats cover the grooves behind most pop, rock, funk and jazz songs. They are ordered roughly from easy to hard. Start each one at 60 BPM, count out loud, and move on when you can loop it for a minute without stopping.",
      sections: [
        {
          heading: "1. Basic rock beat (8-beat)",
          blocks: [
            { type: "p", text: "8th notes on the hi-hat, snare on 2 and 4, kick on 1 and 3. Every other beat on this page is a variation of this one." },
            { type: "score", example: "eight", caption: "Basic rock beat. Count: 1 & 2 & 3 & 4 &." },
            { type: "link", slug: "8beat-practice", text: "Step-by-step practice routine for the 8-beat" },
          ],
        },
        {
          heading: "2. Rock beat with an extra kick",
          blocks: [
            { type: "p", text: "Add a kick on the & of 3. The hands stay exactly the same, and the groove starts to push forward." },
            { type: "score", example: "eightPush", caption: "Kick on 1, 3 and the & of 3." },
          ],
        },
        {
          heading: "3. Four on the floor",
          blocks: [
            { type: "p", text: "The kick plays all four beats. This is the pulse of dance music and many pop choruses. On 2 and 4, land the kick and snare exactly together." },
            { type: "score", example: "fourFloor", caption: "Kick on every beat, snare on 2 and 4." },
          ],
        },
        {
          heading: "4. Disco beat",
          blocks: [
            { type: "p", text: "Keep four on the floor and open the hi-hat on every &. Close it with your foot on each beat so the open sound stays short." },
            { type: "score", example: "disco", caption: "Closed hi-hat on the beats, open hi-hat on every &." },
          ],
        },
        {
          heading: "5. 16th-note beat",
          blocks: [
            { type: "p", text: "The hi-hat plays four notes per beat. Use one hand at slow tempos; at faster tempos alternate your hands and move the right hand to the snare on 2 and 4." },
            { type: "score", example: "sixteen", caption: "16th-note hi-hat. Count: 1 e & a 2 e & a." },
            { type: "link", slug: "16beat-basics", text: "More on 16-beat grooves" },
          ],
        },
        {
          heading: "6. Half-time beat",
          blocks: [
            { type: "p", text: "Move the snare to beat 3 only. The tempo does not change, but the groove feels half as fast and much heavier. It works well for choruses and breakdowns." },
            { type: "score", example: "halfTime", caption: "One backbeat per measure, on beat 3." },
          ],
        },
        {
          heading: "7. Funk beat with ghost notes",
          blocks: [
            { type: "p", text: "Play the snare on 2 and 4 loud and the notes in parentheses very softly, with the stick only a few centimetres above the head. The contrast makes the groove." },
            { type: "score", example: "funk", caption: "Accented backbeat with ghost notes around it." },
          ],
        },
        {
          heading: "8. Shuffle",
          blocks: [
            { type: "p", text: "Split each beat into triplets and leave out the middle note. It is the standard blues feel and also appears in plenty of rock and pop." },
            { type: "score", example: "shuffle", caption: "First and third triplet notes on the hi-hat." },
            { type: "link", slug: "shuffle-triplet-groove", text: "How to feel and practise the shuffle" },
          ],
        },
        {
          heading: "9. Jazz swing",
          blocks: [
            { type: "p", text: "The ride cymbal carries the time, and the left foot closes the hi-hat on 2 and 4. Leave the snare and kick out until the ride feels relaxed." },
            { type: "score", example: "jazz", caption: "Swing ride pattern with the hi-hat foot on 2 and 4." },
          ],
        },
        {
          heading: "10. Bossa nova",
          blocks: [
            { type: "p", text: "A two-bar pattern: steady 8th notes on the hi-hat, a repeating kick, and a cross stick rhythm on top. Learn the kick and hi-hat first, then add the cross stick." },
            { type: "score", example: "bossa", caption: "Two-bar bossa nova with cross stick." },
          ],
        },
        {
          heading: "How to practise these beats",
          blocks: [
            {
              type: "ul",
              items: [
                "Learn one beat at a time and loop it with a metronome.",
                "When a beat falls apart, take out the kick, fix the hands, then put the kick back.",
                "Raise the tempo by 5 BPM only after a clean minute.",
                "Then play three bars of a beat and one bar of a fill.",
              ],
            },
            {
              type: "tip",
              text: "Write any of these beats in the free editor to hear them at your own tempo, then change one kick note to make your own version.",
            },
            { type: "link", slug: "drum-fill-basics", text: "First fills to go with these beats" },
          ],
        },
      ],
      faq: [
        {
          question: "What is the easiest drum beat to learn first?",
          answer: "The basic rock beat: 8th notes on the hi-hat, snare on beats 2 and 4, kick on beats 1 and 3.",
        },
        {
          question: "What tempo should beginners start at?",
          answer: "Around 60 BPM. If you can't count out loud while you play, go slower.",
        },
        {
          question: "Can I practise these beats without a drum kit?",
          answer: "Yes. Tap the hi-hat part on your leg with one hand, the snare with the other, and the kick with your foot on the floor. The coordination carries over to the kit.",
        },
      ],
    },
    ja: {
      title: "ドラムの基本リズムパターン10選｜初心者向け・楽譜つき",
      description:
        "ドラム初心者が最初に覚えたい基本パターン10個を楽譜つきで紹介。8ビート、4つ打ち、ディスコ、16ビート、ハーフタイム、ファンク、シャッフル、ジャズ、ボサノバの叩き方とコツがわかります。",
      intro:
        "ポップス、ロック、ファンク、ジャズなど、多くの曲の土台になる10個のリズムパターンです。おおよそ簡単な順に並べました。どれもまずは 60 BPM で、声に出して数えながら叩きます。1分間止まらずに続けられたら、次へ進みましょう。",
      sections: [
        {
          heading: "1. 基本の8ビート",
          blocks: [
            { type: "p", text: "ハイハットを8分音符で刻み、スネアを2・4拍目、バスドラムを1・3拍目に入れます。ほかのパターンも、この形を変えたものが中心です。" },
            { type: "score", example: "eight", caption: "基本の8ビート。1 & 2 & 3 & 4 & と数えます。" },
            { type: "link", slug: "8beat-practice", text: "8ビートの練習方法を段階的に見る" },
          ],
        },
        {
          heading: "2. キックを1つ足した8ビート",
          blocks: [
            { type: "p", text: "3拍目の裏にバスドラムを足します。手はまったく同じままで、前に進む感じが出ます。" },
            { type: "score", example: "eightPush", caption: "バスドラムは1拍目、3拍目、3拍目の裏。" },
          ],
        },
        {
          heading: "3. 4つ打ち",
          blocks: [
            { type: "p", text: "バスドラムを4拍すべてに入れます。ダンスミュージックや、ポップスのサビでよく使われます。2・4拍目は、バスドラムとスネアをぴったり同時に鳴らしましょう。" },
            { type: "score", example: "fourFloor", caption: "バスドラムは毎拍、スネアは2・4拍目。" },
          ],
        },
        {
          heading: "4. ディスコビート（裏打ちのハイハット）",
          blocks: [
            { type: "p", text: "4つ打ちのまま、拍の裏でハイハットを開きます。拍の頭で足を踏んで閉じ、開いた音を短く切るのがコツです。" },
            { type: "score", example: "disco", caption: "拍の頭はクローズ、裏はすべてオープンハイハット。" },
          ],
        },
        {
          heading: "5. 16ビート",
          blocks: [
            { type: "p", text: "ハイハットを1拍に4つ刻みます。遅いテンポなら片手で、速いテンポなら両手で交互に叩き、2・4拍目だけ右手をスネアに移します。" },
            { type: "score", example: "sixteen", caption: "16分音符のハイハット。1 e & a 2 e & a と数えます。" },
            { type: "link", slug: "16beat-basics", text: "16ビートの基本をくわしく見る" },
          ],
        },
        {
          heading: "6. ハーフタイム",
          blocks: [
            { type: "p", text: "スネアを3拍目だけにします。テンポは同じでも、半分の速さに感じる重いノリになります。サビや曲の展開を変えたいところに向いています。" },
            { type: "score", example: "halfTime", caption: "スネアは1小節に1回、3拍目だけ。" },
          ],
        },
        {
          heading: "7. ゴーストノート入りのファンク",
          blocks: [
            { type: "p", text: "2・4拍目のスネアは強く、かっこ付きの音符は、打面から数センチの高さでごく弱く叩きます。この強弱の差がノリを作ります。" },
            { type: "score", example: "funk", caption: "強いバックビートのまわりにゴーストノートを入れた形。" },
          ],
        },
        {
          heading: "8. シャッフル",
          blocks: [
            { type: "p", text: "1拍を3連符に分け、真ん中の音を抜いて叩きます。ブルースの定番で、ロックやポップスにもよく出てきます。" },
            { type: "score", example: "shuffle", caption: "ハイハットは3連符の1つ目と3つ目。" },
            { type: "link", slug: "shuffle-triplet-groove", text: "シャッフルのノリのつかみ方を見る" },
          ],
        },
        {
          heading: "9. ジャズのスウィング",
          blocks: [
            { type: "p", text: "ライドシンバルでリズムを刻み、左足で2・4拍目にハイハットを踏みます。ライドが楽に続くようになるまで、スネアとバスドラムは入れなくてかまいません。" },
            { type: "score", example: "jazz", caption: "スウィングのライドパターンと、2・4拍目のハイハットペダル。" },
          ],
        },
        {
          heading: "10. ボサノバ",
          blocks: [
            { type: "p", text: "2小節で1つのパターンです。8分音符のハイハットと、繰り返しのバスドラムの上に、クロススティックのリズムを乗せます。先に足とハイハットを覚えてから、クロススティックを足しましょう。" },
            { type: "score", example: "bossa", caption: "クロススティックを使った2小節のボサノバ。" },
          ],
        },
        {
          heading: "基本パターンの練習のコツ",
          blocks: [
            {
              type: "ul",
              items: [
                "一度に1つだけ選び、メトロノームに合わせて繰り返します。",
                "崩れたらバスドラムを抜いて手だけを整え、それからバスドラムを戻します。",
                "1分間きれいに続いたら、テンポを 5 BPM 上げます。",
                "慣れたら、3小節パターンを叩いて1小節フィルを入れる練習に進みます。",
              ],
            },
            {
              type: "tip",
              text: "無料のエディタに入力すると、好きなテンポで音を確かめられます。バスドラムを1つ動かすだけで、自分だけのパターンになります。",
            },
            { type: "link", slug: "drum-fill-basics", text: "パターンと組み合わせるフィルインの基本" },
          ],
        },
      ],
      faq: [
        {
          question: "ドラム初心者が最初に覚えるパターンは何ですか？",
          answer: "基本の8ビートです。ハイハットを8分音符で刻み、スネアを2・4拍目、バスドラムを1・3拍目に入れます。",
        },
        {
          question: "どのくらいのテンポから始めればいいですか？",
          answer: "60 BPM くらいが目安です。声に出して数えながら叩けないときは、もっと遅くしてかまいません。",
        },
        {
          question: "ドラムセットがなくても練習できますか？",
          answer: "できます。片手でひざを叩いてハイハット、もう片方の手でスネア、足で床を踏んでバスドラムの代わりにします。手足の組み合わせは、ドラムセットでもそのまま役立ちます。",
        },
      ],
    },
  },
];
