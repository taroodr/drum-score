export type FaqItem = {
  question: string;
  answer: string;
};

export const faqContent = {
  en: {
    title: "FAQ",
    updated: "Last updated: 2026-12-24",
    items: [
      {
        question: "How do I write drum notation?",
        answer:
          "Click the grid to place notes; each row is one instrument and each column is one count of the beat. The staff under the grid updates as you go, so you can check the notation while you write. When you are done, export it as PDF, PNG or MIDI.",
      },
      {
        question: "Is there an app? Does it work on a phone?",
        answer:
          "There is nothing to install: Drum Score Lab runs in the browser on phones, tablets and computers. On a phone, tap the cells to place notes and scroll the grid sideways to reach later beats.",
      },
      {
        question: "Can I export drum scores as PDF and MIDI?",
        answer:
          "Yes. Use the export controls to download PDF, image, or MIDI directly from the editor.",
      },
      {
        question: "Can I save my drum scores?",
        answer:
          "Yes. Sign in with Google to save scores to the cloud and open them again from any device with the \"Open\" button.",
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
          "It is free and runs in the browser with nothing to install. You can write, play back and export without an account. Signing in with Google is only needed to save scores (to the cloud) and to publish them to the community.",
      },
      {
        question: "How long can a score be, and what tempos can I use?",
        answer:
          "A score can have up to 32 measures in 4/4. Playback tempo can be set from 30 to 400 BPM.",
      },
      {
        question: "How do I publish a score to the community?",
        answer:
          "Press \"Save…\", sign in with Google if asked, and choose \"Public\" in the save window. For a score you have already saved, press \"Open\" and then \"Make public\" next to it. You can also choose whether your author name is shown. Public scores appear on the Community page, and you can make them private again at any time.",
      },
      {
        question: "Can I edit a score someone else published?",
        answer:
          "Yes. Press \"Edit This Score\" on its community page to copy it into your editor. This replaces what is in your editor, so save your own work first if you want to keep it. Scores saved to the cloud are not affected.",
      },
    ] as FaqItem[],
  },
  ja: {
    title: "よくある質問",
    updated: "最終更新日: 2026-12-24",
    items: [
      {
        question: "ドラム譜の書き方は？",
        answer:
          "グリッドのマスをクリックして音符を置きます。行が楽器、列が拍の中の位置です。グリッドの下の五線譜が入力に合わせて更新されるので、譜面を確かめながら書けます。できたら PDF・PNG・MIDI に書き出せます。",
      },
      {
        question: "ドラム譜作成アプリはありますか？スマホでも使えますか？",
        answer:
          "アプリのインストールは不要です。スマホ・タブレット・PCのブラウザでそのまま使えます。スマホではマスをタップして音符を置き、グリッドを横にスクロールして後ろの拍に進みます。",
      },
      {
        question: "PDFやMIDIに書き出せますか？",
        answer:
          "可能です。エディタのエクスポート操作からPDF・画像・MIDIを保存できます。",
      },
      {
        question: "譜面データの保存はできますか？",
        answer:
          "はい。Google でログインすると、譜面をクラウドに保存して、「開く」ボタンでどの端末からでも開けます。",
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
          "無料で、ブラウザだけで使えます。インストールは不要です。譜面の入力・再生・書き出しは、ログインしなくても使えます。Google でのログインが必要なのは、譜面の保存（クラウド保存）とコミュニティへの公開だけです。",
      },
      {
        question: "何小節まで書けますか？テンポの範囲は？",
        answer:
          "4/4拍子で最大32小節まで書けます。再生のテンポは 30〜400 BPM の範囲で設定できます。",
      },
      {
        question: "譜面をコミュニティに公開するには？",
        answer:
          "「保存…」を押し（ログインしていなければ Google でログインします）、保存画面で「公開」を選んで保存します。保存済みの譜面は、「開く」の一覧で「公開する」を押すと公開できます。作者名を表示するかどうかも選べます。公開した譜面はコミュニティのページに載り、いつでも非公開に戻せます。",
      },
      {
        question: "ほかの人が公開した譜面を編集できますか？",
        answer:
          "できます。公開ページの「この譜面を編集する」を押すと、自分のエディタにコピーされます。このとき、エディタの内容は置き換わるので、残したい譜面は先に保存しておいてください。クラウドに保存済みの譜面には影響しません。",
      },
    ] as FaqItem[],
  },
} as const;
