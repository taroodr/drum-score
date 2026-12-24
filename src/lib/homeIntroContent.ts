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
  editorTitle: string;
  editorLead: string;
};

const gridImage = { src: "/lp/grid.webp", width: 1290, height: 413 };
const notationImage = { src: "/lp/notation.webp", width: 600, height: 200, light: true };
const controlsImage = { src: "/lp/controls.webp", width: 1568, height: 222 };

/** Full landing copy for the locales whose content pages are translated. */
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
        image: { ...controlsImage, alt: "Toolbar with playback, BPM, measures, save, export, note type, samples and zoom" },
      },
    ],
    cardsTitle: "Save and share as you go",
    cards: [
      { title: "Try it without signing in", body: "Writing, playback and export work without an account. Sign in with Google when you want to save." },
      { title: "Save to the cloud", body: "Sign in with Google to save scores to the cloud and open them on another device." },
      { title: "Publish to the community", body: "Publish a score so other drummers can view it or copy it into their own editor to practice." },
    ],
    faqTitle: "Frequently asked questions",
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

type ShortCopy = {
  lead: string;
  features: [string, string, string, string];
  community: string;
  cta: string;
};

/** Short landing copy for locales where only the editor UI is translated. */
export const shortLanding: Record<string, ShortCopy> = {
  nl: {
    lead: "Drum Score Lab is een gratis drumnoten-editor in je browser. Klik op het raster om noten te plaatsen, speel de groove af en exporteer naar PDF, PNG of MIDI.",
    features: ["Invoer met klikken op een raster", "Afspelen met drumsamples (30–400 BPM)", "Export naar PDF, PNG en MIDI", "Opslaan in de browser of in de cloud"],
    community: "Drumpartituren van de community",
    cta: "Begin met schrijven",
  },
  id: {
    lead: "Drum Score Lab adalah editor notasi drum gratis di browser. Klik grid untuk menaruh not, putar groove-nya, lalu ekspor ke PDF, PNG, atau MIDI.",
    features: ["Input dengan klik pada grid", "Pemutaran dengan sampel drum (30–400 BPM)", "Ekspor ke PDF, PNG, dan MIDI", "Simpan di browser atau di cloud"],
    community: "Skor drum dari komunitas",
    cta: "Mulai menulis",
  },
  de: {
    lead: "Drum Score Lab ist ein kostenloser Schlagzeugnoten-Editor im Browser. Klicke ins Raster, um Noten zu setzen, spiele den Groove ab und exportiere ihn als PDF, PNG oder MIDI.",
    features: ["Noteneingabe per Klick ins Raster", "Wiedergabe mit Drum-Samples (30–400 BPM)", "Export als PDF, PNG und MIDI", "Speichern im Browser oder in der Cloud"],
    community: "Schlagzeugnoten der Community",
    cta: "Jetzt loslegen",
  },
  es: {
    lead: "Drum Score Lab es un editor gratuito de partituras de batería en el navegador. Haz clic en la cuadrícula para colocar notas, reproduce el groove y expórtalo a PDF, PNG o MIDI.",
    features: ["Entrada de notas con clics en la cuadrícula", "Reproducción con samples de batería (30–400 BPM)", "Exportación a PDF, PNG y MIDI", "Guardado en el navegador o en la nube"],
    community: "Partituras de batería de la comunidad",
    cta: "Empezar a escribir",
  },
  fr: {
    lead: "Drum Score Lab est un éditeur gratuit de partitions de batterie dans le navigateur. Cliquez sur la grille pour placer les notes, écoutez le groove et exportez-le en PDF, PNG ou MIDI.",
    features: ["Saisie des notes par clic sur la grille", "Lecture avec des samples de batterie (30–400 BPM)", "Export en PDF, PNG et MIDI", "Sauvegarde dans le navigateur ou dans le cloud"],
    community: "Partitions de batterie de la communauté",
    cta: "Commencer à écrire",
  },
  it: {
    lead: "Drum Score Lab è un editor gratuito di spartiti per batteria nel browser. Clicca sulla griglia per inserire le note, ascolta il groove ed esportalo in PDF, PNG o MIDI.",
    features: ["Inserimento delle note con un clic sulla griglia", "Riproduzione con campioni di batteria (30–400 BPM)", "Esportazione in PDF, PNG e MIDI", "Salvataggio nel browser o nel cloud"],
    community: "Spartiti per batteria della community",
    cta: "Inizia a scrivere",
  },
  pl: {
    lead: "Drum Score Lab to darmowy edytor nut perkusyjnych w przeglądarce. Klikaj w siatkę, aby wstawiać nuty, odtwarzaj groove i eksportuj go do PDF, PNG lub MIDI.",
    features: ["Wprowadzanie nut kliknięciem w siatkę", "Odtwarzanie z próbkami perkusji (30–400 BPM)", "Eksport do PDF, PNG i MIDI", "Zapis w przeglądarce lub w chmurze"],
    community: "Nuty perkusyjne społeczności",
    cta: "Zacznij pisać",
  },
  pt: {
    lead: "O Drum Score Lab é um editor gratuito de partituras de bateria no navegador. Clique na grade para inserir notas, ouça o groove e exporte para PDF, PNG ou MIDI.",
    features: ["Entrada de notas com cliques na grade", "Reprodução com samples de bateria (30–400 BPM)", "Exportação para PDF, PNG e MIDI", "Salvamento no navegador ou na nuvem"],
    community: "Partituras de bateria da comunidade",
    cta: "Começar a escrever",
  },
  vi: {
    lead: "Drum Score Lab là trình soạn nhạc trống miễn phí chạy trên trình duyệt. Nhấp vào lưới để đặt nốt, nghe lại groove và xuất ra PDF, PNG hoặc MIDI.",
    features: ["Nhập nốt bằng cách nhấp vào lưới", "Phát lại bằng mẫu âm trống (30–400 BPM)", "Xuất ra PDF, PNG và MIDI", "Lưu trên trình duyệt hoặc trên đám mây"],
    community: "Bản nhạc trống của cộng đồng",
    cta: "Bắt đầu soạn",
  },
  tr: {
    lead: "Drum Score Lab, tarayıcıda çalışan ücretsiz bir davul notası editörüdür. Notaları yerleştirmek için ızgaraya tıklayın, ritmi dinleyin ve PDF, PNG veya MIDI olarak dışa aktarın.",
    features: ["Izgaraya tıklayarak nota girişi", "Davul örnekleriyle çalma (30–400 BPM)", "PDF, PNG ve MIDI olarak dışa aktarma", "Tarayıcıda veya bulutta kaydetme"],
    community: "Topluluğun davul notaları",
    cta: "Yazmaya başla",
  },
  ru: {
    lead: "Drum Score Lab — бесплатный редактор барабанных нот прямо в браузере. Кликайте по сетке, чтобы расставить ноты, прослушайте грув и экспортируйте его в PDF, PNG или MIDI.",
    features: ["Ввод нот кликом по сетке", "Воспроизведение с барабанными сэмплами (30–400 BPM)", "Экспорт в PDF, PNG и MIDI", "Сохранение в браузере или в облаке"],
    community: "Барабанные партии сообщества",
    cta: "Начать писать",
  },
  ar: {
    lead: "Drum Score Lab محرر مجاني لنوتة الطبول يعمل في المتصفح. انقر على الشبكة لوضع النوتات، واستمع إلى الإيقاع، ثم صدّره بصيغة PDF أو PNG أو MIDI.",
    features: ["إدخال النوتات بالنقر على الشبكة", "تشغيل بعينات صوت الطبول (30–400 BPM)", "تصدير إلى PDF وPNG وMIDI", "الحفظ في المتصفح أو في السحابة"],
    community: "نوتات الطبول من المجتمع",
    cta: "ابدأ الكتابة",
  },
  th: {
    lead: "Drum Score Lab เป็นโปรแกรมเขียนโน้ตกลองฟรีที่ใช้งานบนเบราว์เซอร์ คลิกบนตารางเพื่อวางโน้ต ฟังจังหวะที่เล่นออกมา แล้วส่งออกเป็น PDF, PNG หรือ MIDI",
    features: ["ป้อนโน้ตด้วยการคลิกบนตาราง", "เล่นด้วยเสียงกลองตัวอย่าง (30–400 BPM)", "ส่งออกเป็น PDF, PNG และ MIDI", "บันทึกในเบราว์เซอร์หรือบนคลาวด์"],
    community: "โน้ตกลองจากชุมชน",
    cta: "เริ่มเขียนโน้ต",
  },
  zh: {
    lead: "Drum Score Lab 是一款在浏览器中使用的免费鼓谱编辑器。点击网格放置音符，播放试听节奏，并导出为 PDF、PNG 或 MIDI。",
    features: ["点击网格输入音符", "使用鼓采样播放（30–400 BPM）", "导出为 PDF、PNG 和 MIDI", "保存到浏览器或云端"],
    community: "社区分享的鼓谱",
    cta: "开始写谱",
  },
  ko: {
    lead: "Drum Score Lab은 브라우저에서 쓰는 무료 드럼 악보 편집기입니다. 그리드를 클릭해 음표를 놓고, 그루브를 재생해 듣고, PDF·PNG·MIDI로 내보낼 수 있습니다.",
    features: ["그리드를 클릭해 음표 입력", "드럼 샘플로 재생 (30–400 BPM)", "PDF, PNG, MIDI로 내보내기", "브라우저 또는 클라우드에 저장"],
    community: "커뮤니티 드럼 악보",
    cta: "작성 시작하기",
  },
};
