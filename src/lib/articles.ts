// Blog articles. Each article is written in English and Japanese and can
// embed short notation examples, which are rendered with the same engine as
// the editor. Examples use the drill helpers from workouts.ts: cell indexes
// count across a 4/4 measure (16th grid: 0 = beat 1, 1 = "e", 2 = "&",
// 3 = "a", 4 = beat 2 ...; triplet grid: 3 cells per beat).

import {
  BACKBEAT,
  HH16,
  HH8,
  SHUFFLE_HH,
  TRIPLET_BACKBEAT,
  accentHats,
  all,
  range,
  type MeasureSpec,
} from "@/lib/workouts";
import { referenceArticles } from "@/lib/articlesReference";

export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "tip"; text: string }
  | { type: "score"; example: string; caption: string }
  /** Link to another article. */
  | { type: "link"; slug: string; text: string }
  | {
      type: "download";
      files: { href: string; label: string }[];
      preview: { src: string; width: number; height: number; alt: string };
    };

export type ArticleSection = { heading: string; blocks: ArticleBlock[] };

export type ArticleCopy = {
  title: string;
  description: string;
  intro: string;
  sections: ArticleSection[];
  faq: { question: string; answer: string }[];
};

export type Article = {
  slug: string;
  publishedAt: string;
  updatedAt: string;
  /** Notation examples used by "score" blocks, shared by both languages. */
  examples: Record<string, MeasureSpec[]>;
  /** Titles of official drills (see workouts.ts) to link at the end. */
  relatedDrills: string[];
  en: ArticleCopy;
  ja: ArticleCopy;
};

// ----- Shared notation examples -----
const basic8: MeasureSpec = { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 8] } };
const basic8Push: MeasureSpec = { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 8, 10] } };
const sixteenCount: MeasureSpec = {
  divisions: all(4),
  voices: { hihat: HH16, snare: BACKBEAT, kick: [0, 8] },
  kinds: accentHats(range(0, 12, 4)),
};
const tripletCount: MeasureSpec = {
  divisions: all(3),
  voices: { hihat: range(0, 11), snare: TRIPLET_BACKBEAT, kick: [0, 6] },
  kinds: accentHats([0, 3, 6, 9]),
};

const articles: Article[] = [
  // ------------------------------------------------------------------
  {
    slug: "how-to-write-drum-sheet-music",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-23",
    examples: {
      layers: [
        { divisions: all(4), voices: { hihat: HH8 } },
        { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 8, 10] } },
      ],
      fill: [
        basic8,
        { divisions: all(4), voices: { hihat: range(0, 10, 2), snare: [4, 12, 13, 14, 15], kick: [0, 8] } },
      ],
    },
    relatedDrills: ["Kick Drill 01 · Downbeats", "Hi-Hat Drill 01 · Accented 16ths"],
    en: {
      title: "How to Write Drum Sheet Music (Free, in Your Browser)",
      description:
        "A step-by-step guide to writing drum sheet music: the drum staff, building a groove layer by layer, adding fills, and exporting to PDF or MIDI with a free online editor.",
      intro:
        "Writing drum sheet music is easier than it looks. A drum part only has to answer three questions for every beat: which instrument, when, and how hard. This guide walks through the process with Drum Score Lab, a free browser-based drum notation editor, but the same thinking works on paper or in any notation program.",
      sections: [
        {
          heading: "1. Know where each drum lives on the staff",
          blocks: [
            {
              type: "p",
              text: "Drum notation uses a five-line staff without pitches. Each line or space stands for one instrument, and the note head shape tells you whether it is a drum or a cymbal.",
            },
            {
              type: "ul",
              items: [
                "Cymbals (hi-hat, ride, crash) sit above or on the top line and use x-shaped note heads.",
                "The snare drum is on the third space from the bottom, in the middle of the staff.",
                "Toms move downward from high to low between the top and the snare.",
                "The bass drum (kick) sits in the bottom space.",
              ],
            },
            {
              type: "tip",
              text: "In Drum Score Lab you don't need to remember the positions: each row of the input grid is labelled (HH, SD, BD and so on), and the staff is drawn for you as you click.",
            },
          ],
        },
        {
          heading: "2. Set the time signature, tempo and length",
          blocks: [
            {
              type: "p",
              text: "Most pop and rock songs are in 4/4: four beats per measure. Start with two measures, set a comfortable tempo (the editor accepts 30–400 BPM), and add measures later with the + button (up to 32).",
            },
          ],
        },
        {
          heading: "3. Build the groove one layer at a time",
          blocks: [
            {
              type: "p",
              text: "Write the timekeeping part first, then the backbeat, then the kick. Doing it in layers keeps you from getting lost and makes each decision easy to hear.",
            },
            {
              type: "ol",
              items: [
                "Hi-hat: click every eighth note (1 & 2 & 3 & 4 &).",
                "Snare: add beats 2 and 4. This is the backbeat that makes a rock groove feel solid.",
                "Kick: add beat 1 and beat 3, then try moving or adding one note, for example on the & of 3.",
              ],
            },
            { type: "score", example: "layers", caption: "Measure 1: hi-hat only. Measure 2: snare on 2 and 4, kick on 1, 3 and the & of 3." },
          ],
        },
        {
          heading: "4. Change the subdivision where you need it",
          blocks: [
            {
              type: "p",
              text: "Each beat can have its own subdivision. Click the count numbers above a beat to open the division menu and choose 8ths, triplets, 16ths, sextuplets or 32nds, for that beat only or for the whole measure. Use the copy and paste buttons in the same menu to repeat a beat elsewhere.",
            },
          ],
        },
        {
          heading: "5. Add a fill, dynamics and articulations",
          blocks: [
            {
              type: "p",
              text: "A fill marks the end of a phrase. The simplest one replaces the last beat of the groove with four 16th notes on the snare. Pick a note type before clicking to add accents, ghost notes or flams.",
            },
            { type: "score", example: "fill", caption: "A one-beat 16th-note snare fill at the end of the second measure." },
          ],
        },
        {
          heading: "6. Listen back, then export or share",
          blocks: [
            {
              type: "ul",
              items: [
                "Press play to hear the part with drum samples and fix anything that sounds wrong.",
                "Export as PDF or PNG for printing, or as MIDI to bring the part into a DAW.",
                "Sign in with Google to save the score to the cloud and publish it to the community.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: "Do I need to read music to write drum sheet music?",
          answer: "No. With a grid editor you only decide when each drum plays; the editor turns that into standard notation. Learning to read the result comes naturally as you write.",
        },
        {
          question: "Is Drum Score Lab free?",
          answer: "Yes. The editor, playback and PDF/PNG/MIDI export are free and work without an account. Signing in is only needed for cloud save and publishing.",
        },
      ],
    },
    ja: {
      title: "ドラム譜の書き方｜無料エディタで作る手順を解説",
      description:
        "ドラム譜の書き方を手順で解説。五線のどこに何が書かれるか、グルーヴを1パートずつ組み立てるコツ、フィルの入れ方、PDF・MIDIへの書き出しまで、無料のブラウザエディタで実践できます。",
      intro:
        "ドラム譜は、見た目ほど難しくありません。1拍ごとに「どの楽器を」「いつ」「どのくらいの強さで」叩くかを書くだけです。この記事では、ブラウザで使える無料のドラム譜エディタ Drum Score Lab を使った手順で説明しますが、考え方は紙や他の楽譜ソフトでも同じです。",
      sections: [
        {
          heading: "1. 五線のどこに何が書かれるかを知る",
          blocks: [
            {
              type: "p",
              text: "ドラム譜は音の高さを持たない五線を使います。線や間の位置がそれぞれ1つの楽器を表し、符頭（音符の頭）の形で太鼓かシンバルかを見分けます。",
            },
            {
              type: "ul",
              items: [
                "シンバル類（ハイハット、ライド、クラッシュ）は五線の一番上あたりに、×の形の符頭で書きます。",
                "スネアは五線の真ん中、下から3番目の間です。",
                "タムは上から下へ、高いタムから低いタムの順に並びます。",
                "バスドラム（キック）は一番下の間です。",
              ],
            },
            {
              type: "tip",
              text: "Drum Score Lab では位置を覚える必要はありません。入力グリッドの各行に HH・SD・BD などの名前が付いていて、クリックするとその場で五線譜が描かれます。",
            },
          ],
        },
        {
          heading: "2. 拍子・テンポ・長さを決める",
          blocks: [
            {
              type: "p",
              text: "ポップスやロックの多くは4/4拍子（1小節に4拍）です。まずは2小節で始め、叩きやすいテンポを設定します（30〜400 BPM）。小節は後から ＋ ボタンで増やせます（最大32小節）。",
            },
          ],
        },
        {
          heading: "3. グルーヴは1パートずつ重ねる",
          blocks: [
            {
              type: "p",
              text: "最初にリズムを刻むパート、次にバックビート、最後にキックの順で書きます。1パートずつ重ねると迷わず、変えたところの違いも耳で確かめやすくなります。",
            },
            {
              type: "ol",
              items: [
                "ハイハット: 8分音符を全部クリックします（1 & 2 & 3 & 4 &）。",
                "スネア: 2拍目と4拍目に入れます。ロックの安定感を作るバックビートです。",
                "キック: 1拍目と3拍目に入れ、慣れたら1つ動かしたり足したりします（例: 3拍目の裏）。",
              ],
            },
            { type: "score", example: "layers", caption: "1小節目はハイハットだけ。2小節目はスネアを2・4拍、キックを1・3拍と3拍目の裏に入れたもの。" },
          ],
        },
        {
          heading: "4. 必要なところだけ分割を変える",
          blocks: [
            {
              type: "p",
              text: "拍ごとに分割（細かさ）を変えられます。拍の上のカウント表示を押すと分割メニューが開き、8分・3連符・16分・6連符・32分から選べます。その拍だけでも、小節全体でも変えられます。同じメニューのコピーと貼り付けで、拍を別の場所に繰り返すこともできます。",
            },
          ],
        },
        {
          heading: "5. フィル・強弱・奏法を加える",
          blocks: [
            {
              type: "p",
              text: "フィルはフレーズの区切りを知らせる役目です。いちばん簡単なのは、グルーヴの最後の1拍をスネアの16分音符4つに置き換える形です。クリックする前にノートの種類を選ぶと、アクセント・ゴーストノート・フラムを書けます。",
            },
            { type: "score", example: "fill", caption: "2小節目の最後の1拍を、スネアの16分のフィルにした例。" },
          ],
        },
        {
          heading: "6. 聴いて確かめ、書き出す・共有する",
          blocks: [
            {
              type: "ul",
              items: [
                "再生ボタンでドラムの音で聴き、おかしなところを直します。",
                "印刷用に PDF・PNG、DAW に持っていくなら MIDI で書き出します。",
                "Google でログインするとクラウドに保存でき、コミュニティに公開することもできます。",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: "楽譜が読めなくてもドラム譜は書けますか？",
          answer: "書けます。グリッド式のエディタなら「いつ叩くか」を決めるだけで、標準的なドラム譜に変換されます。書いているうちに、読み方も自然に身につきます。",
        },
        {
          question: "Drum Score Lab は無料ですか？",
          answer: "無料です。エディタ、再生、PDF・PNG・MIDI の書き出しは、アカウントなしで使えます。ログインが必要なのは、クラウド保存とコミュニティへの公開だけです。",
        },
      ],
    },
  },
  // ------------------------------------------------------------------
  {
    slug: "drum-notation-reading",
    publishedAt: "2026-02-06",
    updatedAt: "2026-12-23",
    examples: {
      basic: [basic8],
      sixteen: [sixteenCount],
      triplet: [tripletCount],
    },
    relatedDrills: ["Kick Drill 01 · Downbeats", "Kick Drill 04 · First 16th offbeat", "Hi-Hat Drill 04 · Triplet hi-hat"],
    en: {
      title: "How to Read Drum Notation: A Beginner's Guide",
      description:
        "Learn to read drum notation step by step: where each drum sits on the staff, note values, counting 8ths, 16ths and triplets, and symbols such as accents, ghost notes and repeats.",
      intro:
        "Reading drum notation comes down to two skills: knowing which line belongs to which drum, and counting the rhythm. Learn them together and you can read most grooves within a few practice sessions.",
      sections: [
        {
          heading: "The drum staff",
          blocks: [
            {
              type: "p",
              text: "A drum staff has five lines, but they don't mean pitches. Read it from top to bottom like the kit: cymbals at the top, snare in the middle, kick at the bottom.",
            },
            {
              type: "ul",
              items: [
                "x note heads: cymbals such as the hi-hat (above the top line), ride and crash.",
                "Round note heads: drums such as toms, snare (third space from the bottom) and kick (bottom space).",
                "Stems up are usually played with the hands, stems down with the feet.",
              ],
            },
            { type: "score", example: "basic", caption: "A basic 8-beat: hi-hat 8ths on top, snare on 2 and 4, kick on 1 and 3." },
          ],
        },
        {
          heading: "Note values and counting",
          blocks: [
            {
              type: "p",
              text: "A quarter note gets one beat in 4/4. Split it in two and you get 8th notes, counted \"1 &\". Split it in four and you get 16th notes, counted \"1 e & a\". Say the count out loud while you read; it is the fastest way to lock the rhythm in.",
            },
            { type: "score", example: "sixteen", caption: "16th-note hi-hat, counted 1 e & a 2 e & a… Accents mark the beats." },
            {
              type: "p",
              text: "A triplet splits the beat into three equal parts and is counted \"1 & a\" (or \"1-trip-let\"). It is marked with a small 3 over the beamed notes.",
            },
            { type: "score", example: "triplet", caption: "Triplet hi-hat with the backbeat on 2 and 4." },
          ],
        },
        {
          heading: "Common symbols",
          blocks: [
            {
              type: "ul",
              items: [
                "Accent (>): play the note louder than the ones around it.",
                "Ghost note (note in parentheses): play it very softly, usually on the snare.",
                "Flam (small grace note before the main note): one stick lands just before the other.",
                "Open hi-hat (o above the note): let the hi-hat ring open; a + means closed.",
                "Repeat signs: play the section between them again. One-bar repeat (%): play the previous measure again.",
              ],
            },
            { type: "link", slug: "drum-notation-symbols", text: "Full drum notation key with all symbols" },
          ],
        },
        {
          heading: "A practice routine for reading",
          blocks: [
            {
              type: "ol",
              items: [
                "Count the measure aloud before playing it.",
                "Play hands only, then feet only, then put them together.",
                "Start slow (about 60 BPM) and loop one measure until it feels easy.",
                "Raise the tempo in small steps of 5–10 BPM.",
              ],
            },
            {
              type: "tip",
              text: "Type a groove you are learning into the editor and press play: hearing the notation while you read it speeds things up a lot.",
            },
          ],
        },
      ],
      faq: [
        {
          question: "How long does it take to learn to read drum notation?",
          answer: "Most beginners can read simple 8-beat and 16-beat grooves after a few short practice sessions. Reading faster figures such as fills and triplets comes with regular practice.",
        },
        {
          question: "What is the difference between 16th notes and triplets?",
          answer: "16th notes split a beat into four equal parts (1 e & a); triplets split it into three (1 & a). Triplets feel rounder and are the basis of shuffle grooves.",
        },
      ],
    },
    ja: {
      title: "ドラム譜の読み方｜初心者向けにやさしく解説",
      description:
        "ドラム譜の読み方を順番に解説。五線のどこにどの楽器があるか、音符の長さ、8分・16分・3連符の数え方、アクセントやゴーストノートなどの記号まで、譜例つきで説明します。",
      intro:
        "ドラム譜を読むために必要なのは、「どの線がどの楽器か」と「リズムの数え方」の2つだけです。この2つをセットで覚えれば、よくあるグルーヴは数回の練習で読めるようになります。",
      sections: [
        {
          heading: "ドラム譜の五線",
          blocks: [
            {
              type: "p",
              text: "ドラム譜も五線を使いますが、線は音の高さを表しません。ドラムセットと同じように、上から「シンバル、スネア、キック」の順に並んでいると考えて読みます。",
            },
            {
              type: "ul",
              items: [
                "×の符頭: ハイハット（一番上の線の上）、ライド、クラッシュなどのシンバル類。",
                "丸い符頭: タム、スネア（下から3番目の間）、キック（一番下の間）などの太鼓。",
                "符尾（棒）が上向きは主に手、下向きは主に足で叩く音です。",
              ],
            },
            { type: "score", example: "basic", caption: "基本の8ビート。上がハイハットの8分、2・4拍目がスネア、1・3拍目がキック。" },
          ],
        },
        {
          heading: "音符の長さと数え方",
          blocks: [
            {
              type: "p",
              text: "4/4拍子では4分音符が1拍です。1拍を2つに分けると8分音符で「1 &（イチ・ト）」、4つに分けると16分音符で「1 e & a（イチ・イ・ト・エ）」と数えます。声に出して数えながら読むのが、リズムを体に入れるいちばんの近道です。",
            },
            { type: "score", example: "sixteen", caption: "16分音符のハイハット。1 e & a 2 e & a… と数えます。アクセントは各拍の頭。" },
            {
              type: "p",
              text: "3連符は1拍を3つに等しく分けたもので、「1 & a」（または「イチ・ト・エ」）と数えます。音符の上に小さく「3」と書かれます。",
            },
            { type: "score", example: "triplet", caption: "3連符のハイハットに、2・4拍目のバックビートを合わせたもの。" },
          ],
        },
        {
          heading: "よく出てくる記号",
          blocks: [
            {
              type: "ul",
              items: [
                "アクセント（>）: まわりの音より強く叩きます。",
                "ゴーストノート（かっこで囲まれた音符）: ごく弱く叩きます。主にスネアで使います。",
                "フラム（本音の前の小さな装飾音符）: 片方のスティックが、もう片方よりわずかに先に当たる奏法です。",
                "オープンハイハット（音符の上の o）: ハイハットを開いて鳴らします。+ は閉じる記号です。",
                "リピート記号: はさまれた部分をもう一度演奏します。1小節リピート（%）: 直前の小節をもう一度演奏します。",
              ],
            },
            { type: "link", slug: "drum-notation-symbols", text: "ドラム譜の記号一覧をすべて見る" },
          ],
        },
        {
          heading: "読む力をつける練習の手順",
          blocks: [
            {
              type: "ol",
              items: [
                "叩く前に、1小節を声に出して数えます。",
                "手だけ、足だけで叩いてから、両方を合わせます。",
                "最初はゆっくり（60 BPM くらい）で、1小節を楽に叩けるまで繰り返します。",
                "テンポは 5〜10 BPM ずつ上げていきます。",
              ],
            },
            {
              type: "tip",
              text: "練習中のグルーヴをエディタに入力して再生すると、譜面を見ながら音で確かめられるので、覚えるのがぐっと速くなります。",
            },
          ],
        },
      ],
      faq: [
        {
          question: "ドラム譜が読めるようになるまで、どのくらいかかりますか？",
          answer: "簡単な8ビートや16ビートなら、短い練習を数回すれば読めるようになる人がほとんどです。フィルや3連符などの細かい譜面は、続けて練習するうちに速く読めるようになります。",
        },
        {
          question: "16分音符と3連符はどう違いますか？",
          answer: "16分音符は1拍を4つに（1 e & a）、3連符は1拍を3つに（1 & a）等しく分けたものです。3連符は丸みのあるノリになり、シャッフルの基本になります。",
        },
      ],
    },
  },
  // ------------------------------------------------------------------
  {
    slug: "8beat-practice",
    publishedAt: "2026-02-06",
    updatedAt: "2026-12-23",
    examples: {
      basic: [basic8, basic8Push],
      variations: [
        { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 6, 8] } },
        { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 3, 8, 10] } },
      ],
      fill: [
        basic8,
        { divisions: all(4), voices: { hihat: range(0, 10, 2), snare: [4, 12, 14], kick: [0, 8] } },
      ],
      openHat: [
        {
          divisions: all(4),
          voices: { hihat: [0, 2, 4, 6, 8, 10, 12], "open-hihat": [14], snare: BACKBEAT, kick: [0, 8] },
        },
      ],
    },
    relatedDrills: [
      "Kick Drill 01 · Downbeats",
      "Kick Drill 02 · The & of 1",
      "Kick Drill 03 · The & of 2",
      "Hi-Hat Drill 02 · Open hi-hat on the &",
    ],
    en: {
      title: "8-Beat Drum Practice: A Step-by-Step Routine",
      description:
        "A practical 8-beat drum practice routine: the basic rock beat, kick variations, open hi-hat, and your first fills, with notation examples and tempo targets.",
      intro:
        "The 8-beat is the foundation of rock and pop drumming. Practising it well is less about speed and more about evenness: every hi-hat note the same volume, the backbeat strong and steady, and the kick landing exactly with the hands.",
      sections: [
        {
          heading: "Step 1: The basic 8-beat",
          blocks: [
            {
              type: "p",
              text: "Play 8th notes on the hi-hat, the snare on 2 and 4, and the kick on 1 and 3. Once that is steady, add a kick on the & of 3 — the most common variation in rock.",
            },
            { type: "score", example: "basic", caption: "The basic 8-beat, then the same groove with an extra kick on the & of 3." },
          ],
        },
        {
          heading: "Step 2: Move the kick",
          blocks: [
            {
              type: "p",
              text: "Keep the hands exactly the same and change only the kick. This trains your foot to play independently of your hands, which is the core skill behind almost every groove.",
            },
            { type: "score", example: "variations", caption: "Kick on the & of 2, then a 16th-note kick on the a of 1." },
            {
              type: "tip",
              text: "If the hi-hat gets louder or stops when the kick moves, slow down. Your hands should not notice what your foot is doing.",
            },
          ],
        },
        {
          heading: "Step 3: Add an open hi-hat",
          blocks: [
            {
              type: "p",
              text: "Open the hi-hat on the & of 4 and close it with the foot on the next beat 1. It adds lift into the next measure without changing the groove.",
            },
            { type: "score", example: "openHat", caption: "Open hi-hat on the & of 4." },
          ],
        },
        {
          heading: "Step 4: Your first fill",
          blocks: [
            {
              type: "p",
              text: "End every second or fourth measure with a short fill and come straight back to the groove. Start with two 8th notes on the snare on beat 4, then try four 16ths.",
            },
            { type: "score", example: "fill", caption: "A simple 8th-note snare fill on beat 4 of the second measure." },
          ],
        },
        {
          heading: "Tempo targets",
          blocks: [
            {
              type: "ul",
              items: [
                "60–80 BPM: focus on even hi-hat notes and relaxed grip.",
                "90–110 BPM: typical pop and rock tempos; keep the backbeat strong.",
                "120–140 BPM: keep the hi-hat light so the arm does not tense up.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: "How long should I practise the 8-beat each day?",
          answer: "Ten to fifteen focused minutes a day with a metronome is enough to make steady progress. Short, regular sessions beat long, irregular ones.",
        },
        {
          question: "Should I play the hi-hat with one hand or alternate?",
          answer: "For the 8-beat, play all hi-hat notes with one hand (the right hand for most right-handed players) and use the other hand for the snare.",
        },
      ],
    },
    ja: {
      title: "8ビートの練習方法｜基本からフィルまで段階的に",
      description:
        "8ビートの練習方法を段階的に解説。基本のロックビート、キックのバリエーション、オープンハイハット、はじめてのフィルまで、譜例とテンポの目安つきで紹介します。",
      intro:
        "8ビートはロックやポップスのドラムの土台です。上手に練習するコツは速さではなく「均一さ」です。ハイハットの音量をそろえ、バックビートを強く安定させ、キックを手とぴったり合わせることを目指しましょう。",
      sections: [
        {
          heading: "ステップ1: 基本の8ビート",
          blocks: [
            {
              type: "p",
              text: "ハイハットで8分音符を刻み、スネアを2・4拍目、キックを1・3拍目に入れます。安定したら、3拍目の裏にキックを足してみましょう。ロックでいちばんよく使う形です。",
            },
            { type: "score", example: "basic", caption: "基本の8ビートと、3拍目の裏にキックを足した形。" },
          ],
        },
        {
          heading: "ステップ2: キックを動かす",
          blocks: [
            {
              type: "p",
              text: "手はまったく同じまま、キックだけを変えます。足を手から独立させる練習で、ほとんどすべてのグルーヴの基礎になる力です。",
            },
            { type: "score", example: "variations", caption: "2拍目の裏のキックと、1拍目の「a」（16分）に入るキック。" },
            {
              type: "tip",
              text: "キックを動かしたときにハイハットが大きくなったり止まったりするなら、テンポを落としましょう。足が何をしていても、手は気づかないくらいが理想です。",
            },
          ],
        },
        {
          heading: "ステップ3: オープンハイハットを入れる",
          blocks: [
            {
              type: "p",
              text: "4拍目の裏でハイハットを開き、次の1拍目で足で閉じます。グルーヴを変えずに、次の小節へ向かう勢いが出ます。",
            },
            { type: "score", example: "openHat", caption: "4拍目の裏のオープンハイハット。" },
          ],
        },
        {
          heading: "ステップ4: はじめてのフィル",
          blocks: [
            {
              type: "p",
              text: "2小節か4小節ごとに短いフィルを入れ、すぐにグルーヴに戻ります。最初は4拍目にスネアの8分音符を2つ、慣れたら16分を4つにしてみましょう。",
            },
            { type: "score", example: "fill", caption: "2小節目の4拍目に、スネアの8分のフィルを入れた例。" },
          ],
        },
        {
          heading: "テンポの目安",
          blocks: [
            {
              type: "ul",
              items: [
                "60〜80 BPM: ハイハットの粒をそろえ、力を抜いて握ることを意識します。",
                "90〜110 BPM: ポップスやロックによくあるテンポです。バックビートを強く保ちます。",
                "120〜140 BPM: 腕に力が入らないよう、ハイハットは軽く叩きます。",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: "8ビートの練習は1日どのくらいすればいいですか？",
          answer: "メトロノームを使って集中した10〜15分を毎日続ければ、十分に上達します。長い時間をたまにやるより、短い時間を毎日やるほうが効果的です。",
        },
        {
          question: "ハイハットは片手で叩きますか？両手で交互に叩きますか？",
          answer: "8ビートでは、ハイハットは片手（右利きなら多くは右手）で刻み、もう片方の手でスネアを叩きます。",
        },
      ],
    },
  },
  // ------------------------------------------------------------------
  {
    slug: "16beat-basics",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-23",
    examples: {
      oneHand: [sixteenCount, { divisions: all(4), voices: { hihat: HH16, snare: BACKBEAT, kick: [0, 3, 8, 10] }, kinds: accentHats(range(0, 12, 4)) }],
      alternating: [
        {
          divisions: all(4),
          voices: { hihat: HH16.filter((cell) => cell !== 4 && cell !== 12), snare: BACKBEAT, kick: [0, 8, 10] },
        },
      ],
      ghost: [
        {
          divisions: all(4),
          voices: { hihat: HH8, snare: [4, 7, 12, 15], kick: [0, 8, 10] },
          kinds: { "snare:7": "ghost", "snare:15": "ghost" },
        },
      ],
    },
    relatedDrills: ["Hi-Hat Drill 01 · Accented 16ths", "Kick Drill 07 · The 'e' counts", "Kick Drill 10 · 16th hi-hat, offbeat kick"],
    en: {
      title: "16-Beat Drumming Basics: Grooves, Counting and Practice",
      description:
        "Learn the 16-beat: counting 16th notes, one-handed and alternating hi-hat patterns, 16th-note kicks and ghost notes, with notation examples you can play back.",
      intro:
        "A 16-beat divides every beat into four, which gives funk, R&B, J-pop and many ballads their busy, flowing feel. The key is to keep the 16ths even and let the accents and the kick create the groove.",
      sections: [
        {
          heading: "Counting 16th notes",
          blocks: [
            {
              type: "p",
              text: "Count each beat as \"1 e & a\". The number is the downbeat, the & is the halfway point, and e and a sit in between. Every note in a 16-beat lands on one of these four syllables.",
            },
          ],
        },
        {
          heading: "One-handed 16ths",
          blocks: [
            {
              type: "p",
              text: "At slow and medium tempos, play all sixteen hi-hat notes with one hand and accent the downbeats. The other hand plays the backbeat. It sounds even and powerful, but it gets hard above about 100 BPM.",
            },
            { type: "score", example: "oneHand", caption: "One-handed 16th-note hi-hat with accents on the beats; the second measure adds kicks on the a of 1 and the & of 3." },
          ],
        },
        {
          heading: "Alternating 16ths",
          blocks: [
            {
              type: "p",
              text: "For faster tempos, alternate hands on the hi-hat (right, left, right, left). On beats 2 and 4 the hand that plays the beat moves to the snare for the backbeat, so the hi-hat note there is left out.",
            },
            { type: "score", example: "alternating", caption: "Alternating 16ths: the hi-hat drops out where the snare plays on 2 and 4." },
          ],
        },
        {
          heading: "Ghost notes",
          blocks: [
            {
              type: "p",
              text: "Soft snare notes between the backbeats are what make a 16-beat feel funky. Keep the stick close to the head and let the ghost notes be barely audible.",
            },
            { type: "score", example: "ghost", caption: "8th-note hi-hat with ghost notes on the a of 2 and the a of 4." },
            {
              type: "tip",
              text: "In the editor, choose the Ghosted note type before clicking to write ghost notes; they are drawn in parentheses.",
            },
          ],
        },
      ],
      faq: [
        {
          question: "What is the difference between an 8-beat and a 16-beat?",
          answer: "An 8-beat is built on 8th notes (two per beat), a 16-beat on 16th notes (four per beat). The 16-beat feels busier and is common in funk, R&B and modern pop.",
        },
        {
          question: "Should I play 16ths with one hand or both hands?",
          answer: "Use one hand at slower tempos for a strong, even sound, and switch to alternating hands when the tempo gets too fast for one hand to stay relaxed.",
        },
      ],
    },
    ja: {
      title: "16ビートの基本｜数え方・叩き方・練習方法",
      description:
        "16ビートの基本を解説。16分音符の数え方、片手刻みと両手刻みのハイハット、16分のキック、ゴーストノートまで、再生できる譜例つきで紹介します。",
      intro:
        "16ビートは1拍を4つに分けたリズムで、ファンク、R&B、J-POP、バラードなどの細かく流れるノリを作ります。コツは16分の粒をそろえ、アクセントとキックでグルーヴを作ることです。",
      sections: [
        {
          heading: "16分音符の数え方",
          blocks: [
            {
              type: "p",
              text: "1拍を「1 e & a（イチ・イ・ト・エ）」と数えます。数字が拍の頭、& が拍のちょうど真ん中、e と a がその間です。16ビートの音は、すべてこの4つのどこかに入ります。",
            },
          ],
        },
        {
          heading: "片手で刻む16分",
          blocks: [
            {
              type: "p",
              text: "遅めから中くらいのテンポでは、ハイハットの16分を片手で全部叩き、拍の頭にアクセントを付けます。もう片方の手はバックビートです。粒がそろって力強く聞こえますが、100 BPM を超えるあたりから難しくなります。",
            },
            { type: "score", example: "oneHand", caption: "片手で刻む16分のハイハット（拍の頭にアクセント）。2小節目は1拍目の「a」と3拍目の裏にキックを足したもの。" },
          ],
        },
        {
          heading: "両手で刻む16分",
          blocks: [
            {
              type: "p",
              text: "速いテンポでは、ハイハットを両手で交互に（右・左・右・左）叩きます。2・4拍目では、拍の頭を叩く手がスネアに移ってバックビートを叩くので、そこのハイハットは抜けます。",
            },
            { type: "score", example: "alternating", caption: "両手刻みの16分。スネアが入る2・4拍目はハイハットが抜けます。" },
          ],
        },
        {
          heading: "ゴーストノート",
          blocks: [
            {
              type: "p",
              text: "バックビートの間に入る小さなスネアの音が、16ビートをファンキーにします。スティックをヘッドの近くに構え、聞こえるか聞こえないかくらいの音量で叩きます。",
            },
            { type: "score", example: "ghost", caption: "8分のハイハットに、2拍目と4拍目の「a」でゴーストノートを入れたもの。" },
            {
              type: "tip",
              text: "エディタでは、ノートの種類で Ghosted を選んでからクリックすると、ゴーストノートを書けます。かっこ付きで表示されます。",
            },
          ],
        },
      ],
      faq: [
        {
          question: "8ビートと16ビートの違いは何ですか？",
          answer: "8ビートは8分音符（1拍に2つ）、16ビートは16分音符（1拍に4つ）が基本になるリズムです。16ビートのほうが細かく、ファンク、R&B、最近のポップスによく使われます。",
        },
        {
          question: "16分は片手と両手、どちらで叩けばいいですか？",
          answer: "遅いテンポでは片手で力強くそろった音を、片手で力が抜けないほど速くなったら両手の交互刻みに切り替えるのがおすすめです。",
        },
      ],
    },
  },
  // ------------------------------------------------------------------
  {
    slug: "drum-fill-basics",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-23",
    examples: {
      snare: [
        { divisions: all(4), voices: { hihat: range(0, 10, 2), snare: [4, 12, 14], kick: [0, 8] } },
        { divisions: all(4), voices: { hihat: range(0, 10, 2), snare: [4, 12, 13, 14, 15], kick: [0, 8] } },
      ],
      toms: [
        { divisions: all(4), voices: { hihat: [0, 2, 4, 6], snare: [4, 8, 9], tom1: [10, 11], tom2: [12, 13], tom3: [14, 15], kick: [0] } },
        { divisions: all(4), voices: { crash: [0], hihat: range(2, 14, 2), snare: BACKBEAT, kick: [0, 8] } },
      ],
      triplet: [
        { divisions: [4, 4, 4, 3], voices: { hihat: range(0, 10, 2), snare: [4, 12], tom1: [13], tom3: [14], kick: [0, 8] } },
        { divisions: all(4), voices: { crash: [0], hihat: range(2, 14, 2), snare: BACKBEAT, kick: [0, 8] } },
      ],
    },
    relatedDrills: ["Kick Drill 12 · Triplet pickups", "Kick Drill 13 · Mixed 16ths and triplets"],
    en: {
      title: "Drum Fill Basics: How to Play and Write Your First Fills",
      description:
        "Learn drum fills from scratch: where fills go, 8th and 16th-note snare fills, moving around the toms, triplet fills, and landing on the crash — with notation examples.",
      intro:
        "A fill is a short break from the groove that signals a change: the end of a phrase, a new section, or a big ending. Good fills are less about speed and more about starting and finishing in the right place.",
      sections: [
        {
          heading: "Where fills go",
          blocks: [
            {
              type: "p",
              text: "Most fills sit at the end of a 4- or 8-measure phrase, just before a new section such as the chorus. Start with fills that last one beat, then two beats, then a whole measure.",
            },
          ],
        },
        {
          heading: "Snare fills",
          blocks: [
            {
              type: "p",
              text: "Keep the groove for three beats and replace beat 4 with snare notes. Two 8th notes are the easiest; four 16th notes feel more driving.",
            },
            { type: "score", example: "snare", caption: "One-beat fills on beat 4: two 8th notes, then four 16th notes." },
          ],
        },
        {
          heading: "Moving around the toms",
          blocks: [
            {
              type: "p",
              text: "Going from high to low (snare, high tom, mid tom, floor tom) is the classic sound of a fill. Land on the crash and kick together on the next beat 1, then go straight back to the groove.",
            },
            { type: "score", example: "toms", caption: "A two-beat 16th-note fill down the toms, landing on the crash." },
            {
              type: "tip",
              text: "Practise the landing as much as the fill itself. A fill that ends late or early is far more noticeable than a simple one.",
            },
          ],
        },
        {
          heading: "Triplet fills",
          blocks: [
            {
              type: "p",
              text: "Switching the last beat to a triplet gives a rolling feel. In the editor, open the division menu on beat 4 and choose triplets for that beat only.",
            },
            { type: "score", example: "triplet", caption: "A triplet fill on beat 4: snare, high tom, floor tom." },
          ],
        },
      ],
      faq: [
        {
          question: "How do I stop rushing during fills?",
          answer: "Practise the fill slowly with a metronome and count out loud. Rushing usually happens when the hands play faster notes; keeping the count steady fixes it.",
        },
        {
          question: "Do I always need a crash after a fill?",
          answer: "No. A crash marks the start of a new section, but between verses a fill that returns straight to the hi-hat often sounds better.",
        },
      ],
    },
    ja: {
      title: "フィルインの基本｜はじめてのフィルの叩き方と書き方",
      description:
        "ドラムのフィルインを基本から解説。フィルを入れる場所、スネアの8分・16分のフィル、タム回し、3連符のフィル、クラッシュへの着地まで、譜例つきで紹介します。",
      intro:
        "フィルイン（フィル）は、グルーヴから少し離れて場面の変わり目を知らせる短いフレーズです。フレーズの終わり、サビへの入り、エンディングなどで使います。良いフィルに大事なのは速さよりも、正しい場所で始めて正しい場所で終わることです。",
      sections: [
        {
          heading: "フィルを入れる場所",
          blocks: [
            {
              type: "p",
              text: "フィルの多くは、4小節や8小節のまとまりの最後、サビなど次の場面に入る直前に入ります。最初は1拍、次に2拍、慣れたら1小節のフィルへと伸ばしていきましょう。",
            },
          ],
        },
        {
          heading: "スネアのフィル",
          blocks: [
            {
              type: "p",
              text: "3拍目まではグルーヴを続け、4拍目だけをスネアに置き換えます。8分音符2つがいちばん簡単で、16分音符4つにすると勢いが出ます。",
            },
            { type: "score", example: "snare", caption: "4拍目の1拍フィル。8分音符2つと、16分音符4つ。" },
          ],
        },
        {
          heading: "タム回し",
          blocks: [
            {
              type: "p",
              text: "高い音から低い音へ（スネア→ハイタム→ロータム→フロアタム）回るのが、フィルの定番の響きです。次の1拍目でクラッシュとキックを同時に叩いて着地し、すぐにグルーヴに戻ります。",
            },
            { type: "score", example: "toms", caption: "2拍分の16分でタムを回り、クラッシュで着地するフィル。" },
            {
              type: "tip",
              text: "フィルそのものと同じくらい、着地の練習をしましょう。遅れたり早すぎたりする着地は、簡単なフィルよりずっと目立ちます。",
            },
          ],
        },
        {
          heading: "3連符のフィル",
          blocks: [
            {
              type: "p",
              text: "最後の1拍を3連符にすると、転がるようなノリになります。エディタでは4拍目の分割メニューを開き、その拍だけ3連符を選びます。",
            },
            { type: "score", example: "triplet", caption: "4拍目の3連符のフィル（スネア→ハイタム→フロアタム）。" },
          ],
        },
      ],
      faq: [
        {
          question: "フィルで走って（速くなって）しまいます。どうすればいいですか？",
          answer: "メトロノームを使ってゆっくり練習し、声に出して数えましょう。手が細かい音符を叩くと走りやすいので、カウントを一定に保つと直ります。",
        },
        {
          question: "フィルの後は必ずクラッシュを叩くものですか？",
          answer: "必ずではありません。クラッシュは新しい場面の始まりを示す音です。Aメロの途中などでは、フィルからそのままハイハットに戻るほうが自然なことも多いです。",
        },
      ],
    },
  },
  // ------------------------------------------------------------------
  {
    slug: "shuffle-triplet-groove",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-23",
    examples: {
      triplets: [tripletCount],
      shuffle: [
        { divisions: all(3), voices: { hihat: SHUFFLE_HH, snare: TRIPLET_BACKBEAT, kick: [0, 6] } },
        { divisions: all(3), voices: { hihat: SHUFFLE_HH, snare: TRIPLET_BACKBEAT, kick: [0, 5, 6] } },
      ],
      ghost: [
        {
          divisions: all(3),
          voices: { hihat: SHUFFLE_HH, snare: [3, 5, 9, 11], kick: [0, 6] },
          kinds: { "snare:5": "ghost", "snare:11": "ghost" },
        },
      ],
    },
    relatedDrills: ["Kick Drill 11 · Shuffle kick", "Hi-Hat Drill 03 · Gallop hi-hat", "Hi-Hat Drill 04 · Triplet hi-hat"],
    en: {
      title: "Shuffle and Triplet Grooves: How to Feel and Play Them",
      description:
        "Understand the shuffle: how triplets work, how a shuffle hi-hat is written, how to write it with triplets, and how to add ghost notes — with notation you can play back.",
      intro:
        "A shuffle is a groove built on triplets with the middle note left out. It is the bounce behind blues, swing-influenced rock and many funk grooves. Once you can feel the triplet underneath, the shuffle follows naturally.",
      sections: [
        {
          heading: "Start with straight triplets",
          blocks: [
            {
              type: "p",
              text: "Play three even notes per beat on the hi-hat and count \"1 & a 2 & a\". Accent the first note of each beat so you never lose where the beat is.",
            },
            { type: "score", example: "triplets", caption: "Triplet hi-hat with accents on the beats." },
          ],
        },
        {
          heading: "Leave out the middle note",
          blocks: [
            {
              type: "p",
              text: "Drop the middle note of each triplet and you have the shuffle: long-short, long-short. Keep the snare on 2 and 4 and the kick on 1 and 3.",
            },
            { type: "score", example: "shuffle", caption: "Shuffle hi-hat. The second measure adds a pickup kick on the last triplet of beat 2." },
            {
              type: "tip",
              text: "Some music writes shuffles as 8th notes with a \"swing\" marking. Writing it with triplets, as here, shows exactly where each note falls.",
            },
          ],
        },
        {
          heading: "Add ghost notes",
          blocks: [
            {
              type: "p",
              text: "Soft snare notes on the last triplet of beats 2 and 4, leading into the next beat, make the shuffle swing harder. Keep them very quiet compared with the backbeat.",
            },
            { type: "score", example: "ghost", caption: "Shuffle with ghost notes on the last triplet of beats 2 and 4." },
          ],
        },
        {
          heading: "Practice tips",
          blocks: [
            {
              type: "ul",
              items: [
                "Count the full triplet out loud even when you only play two of the three notes.",
                "Start around 70–80 BPM; shuffles feel best when the triplet is relaxed, not rushed.",
                "Record yourself or use the editor's playback to compare your feel with the written rhythm.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: "What is the difference between a shuffle and swing?",
          answer: "Both are based on triplets. A shuffle usually plays the long-short pattern firmly on every beat, while swing (as in jazz) is often lighter and its ratio can vary with tempo.",
        },
        {
          question: "How do I write a shuffle in Drum Score Lab?",
          answer: "Open the division menu, choose triplets for the whole measure, and place the hi-hat on the first and third note of each beat.",
        },
      ],
    },
    ja: {
      title: "シャッフルと3連符のグルーヴ｜ノリのつかみ方と叩き方",
      description:
        "シャッフルの仕組みを解説。3連符の数え方、シャッフルのハイハットの書き方、3連符での書き方、ゴーストノートの入れ方まで、再生できる譜例つきで紹介します。",
      intro:
        "シャッフルは、3連符の真ん中の音を抜いたリズムで作るグルーヴです。ブルース、スウィングの影響を受けたロック、ファンクなどの跳ねるノリの正体です。下に流れる3連符を感じられれば、シャッフルは自然に叩けるようになります。",
      sections: [
        {
          heading: "まずは3連符をまっすぐ叩く",
          blocks: [
            {
              type: "p",
              text: "ハイハットで1拍に3つの音を均等に叩き、「1 & a 2 & a」と数えます。各拍の最初の音にアクセントを付けて、拍の頭を見失わないようにします。",
            },
            { type: "score", example: "triplets", caption: "拍の頭にアクセントを付けた3連符のハイハット。" },
          ],
        },
        {
          heading: "真ん中の音を抜く",
          blocks: [
            {
              type: "p",
              text: "3連符の真ん中の音を抜くと、「タッ・タ、タッ・タ」という長短のシャッフルになります。スネアは2・4拍目、キックは1・3拍目のままです。",
            },
            { type: "score", example: "shuffle", caption: "シャッフルのハイハット。2小節目は2拍目の最後の3連符にキックを足したもの。" },
            {
              type: "tip",
              text: "楽譜によっては、シャッフルを8分音符で書いて「スウィング」と指示することもあります。この記事のように3連符で書くと、音の位置が正確にわかります。",
            },
          ],
        },
        {
          heading: "ゴーストノートを足す",
          blocks: [
            {
              type: "p",
              text: "2拍目と4拍目の最後の3連符（次の拍へつなぐ音）に小さなスネアを入れると、シャッフルがより跳ねて聞こえます。バックビートよりずっと小さな音で叩きます。",
            },
            { type: "score", example: "ghost", caption: "2拍目と4拍目の最後の3連符にゴーストノートを入れたシャッフル。" },
          ],
        },
        {
          heading: "練習のコツ",
          blocks: [
            {
              type: "ul",
              items: [
                "3つのうち2つしか叩かないときも、3連符全体を声に出して数えます。",
                "70〜80 BPM くらいから始めます。シャッフルは急がず、ゆったりした3連符のときがいちばん気持ちよく聞こえます。",
                "自分の演奏を録音するか、エディタの再生と比べて、ノリが譜面とずれていないか確かめます。",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: "シャッフルとスウィングの違いは何ですか？",
          answer: "どちらも3連符が元になっています。シャッフルは長短のパターンを毎拍はっきり叩くことが多く、ジャズのスウィングはより軽く、テンポによって長短の比率も変わることがあります。",
        },
        {
          question: "Drum Score Lab でシャッフルを書くには？",
          answer: "分割メニューで小節全体を3連符にし、各拍の1つ目と3つ目にハイハットを置きます。",
        },
      ],
    },
  },
  // ------------------------------------------------------------------
  {
    slug: "kick-drum-practice",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-23",
    examples: {
      offbeats: [
        { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 2, 8] } },
        { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 6, 8, 14] } },
      ],
      sixteenths: [
        { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 3, 8, 11] } },
        { divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 5, 8, 13] } },
      ],
      doubles: [{ divisions: all(4), voices: { hihat: HH8, snare: BACKBEAT, kick: [0, 1, 8, 9] } }],
    },
    relatedDrills: [
      "Kick Drill 01 · Downbeats",
      "Kick Drill 04 · First 16th offbeat",
      "Kick Drill 05 · Doubles on 3",
      "Kick Drill 07 · The 'e' counts",
      "Kick Drill 09 · Doubles everywhere",
    ],
    en: {
      title: "Kick Drum Practice: Independence Drills for Every 16th",
      description:
        "Improve your bass drum control and hand-foot independence with progressive kick drum drills: offbeats, every 16th-note position, and doubles, with notation and playback.",
      intro:
        "Most groove variations come from the kick drum. If your foot can land on any 16th note while your hands keep a steady 8-beat, you can play a huge range of rock, pop and funk grooves. These drills build that independence step by step.",
      sections: [
        {
          heading: "The method",
          blocks: [
            {
              type: "p",
              text: "Keep the hands identical in every drill: 8th notes on the hi-hat and the snare on 2 and 4. Only the kick changes. Loop each pattern until it feels boring, then move on.",
            },
          ],
        },
        {
          heading: "Level 1: 8th-note offbeats",
          blocks: [
            {
              type: "p",
              text: "Add kicks on the &s, which line up with a hi-hat note. Because the hand and foot land together, these are the easiest to feel.",
            },
            { type: "score", example: "offbeats", caption: "Kick on the & of 1, then on the & of 2 and the & of 4." },
          ],
        },
        {
          heading: "Level 2: e and a",
          blocks: [
            {
              type: "p",
              text: "The e and a positions fall between hi-hat notes, so your foot plays alone. Count \"1 e & a\" out loud and say the syllable where the kick lands a little louder.",
            },
            { type: "score", example: "sixteenths", caption: "Kicks on the a of 1 and 3, then on the e of 2 and 4." },
          ],
        },
        {
          heading: "Level 3: doubles",
          blocks: [
            {
              type: "p",
              text: "Two kicks in a row on adjacent 16ths need a relaxed ankle. Keep the beater bouncing rather than burying it in the head.",
            },
            { type: "score", example: "doubles", caption: "16th-note doubles on beats 1 and 3." },
            {
              type: "tip",
              text: "The official Kick Drill series in the community contains 15 progressive patterns, from downbeats to 32nd-note flicks, ready to play back and copy into the editor.",
            },
          ],
        },
      ],
      faq: [
        {
          question: "Heel up or heel down?",
          answer: "Both are used. Heel down gives control at soft volumes; heel up gives more power and is easier for fast doubles. Practise the drills with the technique you use most.",
        },
        {
          question: "What tempo should I practise kick drills at?",
          answer: "Start where every note is relaxed and in time, often 60–70 BPM, and raise the tempo by 5 BPM once a pattern feels easy.",
        },
      ],
    },
    ja: {
      title: "バスドラム（キック）の練習｜16分のすべての位置を踏めるようにする",
      description:
        "バスドラムのコントロールと手足の独立を鍛えるキック練習を段階的に紹介。裏拍、16分のすべての位置、連打まで、譜例と再生つきで練習できます。",
      intro:
        "グルーヴのバリエーションの多くは、キックから生まれます。手で8ビートを安定して刻みながら、足で16分のどの位置でも踏めるようになれば、ロック、ポップス、ファンクの幅広いグルーヴが叩けるようになります。ここではその独立を一歩ずつ鍛えます。",
      sections: [
        {
          heading: "練習のやり方",
          blocks: [
            {
              type: "p",
              text: "どの練習でも、手は同じにします。ハイハットは8分、スネアは2・4拍目です。変えるのはキックだけです。それぞれのパターンを「飽きた」と思うくらい繰り返してから、次へ進みます。",
            },
          ],
        },
        {
          heading: "レベル1: 8分の裏拍",
          blocks: [
            {
              type: "p",
              text: "& の位置（裏拍）にキックを足します。ハイハットと同じタイミングなので、手と足が一緒に鳴り、いちばん感じやすい位置です。",
            },
            { type: "score", example: "offbeats", caption: "1拍目の裏のキックと、2拍目の裏・4拍目の裏のキック。" },
          ],
        },
        {
          heading: "レベル2: e と a",
          blocks: [
            {
              type: "p",
              text: "e と a はハイハットの音の間にあるので、足だけが鳴ります。「1 e & a」と声に出して数え、キックが入るところだけ少し大きな声で言いましょう。",
            },
            { type: "score", example: "sixteenths", caption: "1拍目と3拍目の「a」のキックと、2拍目と4拍目の「e」のキック。" },
          ],
        },
        {
          heading: "レベル3: 連打",
          blocks: [
            {
              type: "p",
              text: "隣り合う16分で2回続けて踏むには、足首の力を抜くことが大切です。ビーターをヘッドに押しつけず、はね返らせるように踏みます。",
            },
            { type: "score", example: "doubles", caption: "1拍目と3拍目の16分の連打。" },
            {
              type: "tip",
              text: "コミュニティの公式「Kick Drill」シリーズには、拍の頭から32分のフリックまで、段階的な15のパターンがあります。再生したり、エディタにコピーして使えます。",
            },
          ],
        },
      ],
      faq: [
        {
          question: "ヒールアップとヒールダウン、どちらで踏めばいいですか？",
          answer: "どちらも使われます。ヒールダウンは小さな音のコントロールに、ヒールアップはパワーと速い連打に向いています。普段いちばん使う踏み方で練習しましょう。",
        },
        {
          question: "キックの練習はどのテンポでやればいいですか？",
          answer: "すべての音を力を抜いて正確に踏めるテンポ（60〜70 BPM くらい）から始め、楽にできるようになったら 5 BPM ずつ上げます。",
        },
      ],
    },
  },
];

export const blogArticles: readonly Article[] = [...articles, ...referenceArticles];

export function getArticleBySlug(slug: string) {
  return blogArticles.find((article) => article.slug === slug);
}
