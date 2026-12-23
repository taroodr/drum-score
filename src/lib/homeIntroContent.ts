export type HomeIntroCopy = {
  heading: string;
  lead: string;
  featuresHeading: string;
  features: string[];
  stepsHeading?: string;
  steps?: string[];
  faqHeading?: string;
  linksHeading: string;
  links: { faq?: string; blog?: string; community: string };
};

/** Full copy for the locales whose content pages are translated. */
export const fullHomeIntro: Record<"en" | "ja", HomeIntroCopy> = {
  en: {
    heading: "What is Drum Score Lab?",
    lead:
      "Drum Score Lab is a free, browser-based drum notation editor. Click the grid to place hi-hat, snare, kick, toms and cymbals, hear the groove played back, and export the score as PDF, PNG or MIDI. No install is needed, and you don't need an account to start writing.",
    featuresHeading: "Features",
    features: [
      "Click-to-place grid with 8th, 16th and triplet divisions per beat",
      "Accents, ghost notes and flams",
      "Playback with drum samples at 40–240 BPM",
      "1 to 32 measures, with rock, pop and shuffle sample patterns",
      "Export to PDF, PNG image or MIDI for your DAW",
      "Save in your browser, or sign in with Google to save scores to the cloud",
      "Publish scores to the community library and open other drummers' scores in the editor",
    ],
    stepsHeading: "How to write a drum score",
    steps: [
      "Set the number of measures, the tempo (BPM) and the division for each beat.",
      "Click the grid to place notes for each instrument. Switch the note type to add accents, ghost notes or flams.",
      "Check the notation preview, press Play to hear it, then export PDF, PNG or MIDI.",
    ],
    faqHeading: "Frequently asked questions",
    linksHeading: "Learn more",
    links: {
      faq: "All FAQ",
      blog: "Drum notation tutorials",
      community: "Community drum scores",
    },
  },
  ja: {
    heading: "Drum Score Lab とは",
    lead:
      "Drum Score Lab は、ブラウザで使える無料のドラム譜作成エディタです。グリッドをクリックしてハイハット、スネア、バスドラム、タム、シンバルを配置し、その場で再生して確認し、PDF・PNG・MIDI に書き出せます。インストールは不要で、アカウントがなくてもすぐに書き始められます。",
    featuresHeading: "主な機能",
    features: [
      "8分・16分・三連符を拍ごとに切り替えられるクリック入力のグリッド",
      "アクセント、ゴーストノート、フラム",
      "40〜240 BPM でのドラム音源による再生",
      "1〜32小節、ロック・ポップ・シャッフルのサンプルパターン",
      "PDF・PNG 画像・MIDI（DAW 用）への書き出し",
      "ブラウザへの保存と、Google ログインでのクラウド保存",
      "コミュニティへの公開と、ほかのドラマーの譜面をエディタで開く機能",
    ],
    stepsHeading: "ドラム譜の作り方",
    steps: [
      "小節数、テンポ（BPM）、拍ごとの分割（8分・16分・三連符）を設定します。",
      "グリッドをクリックして楽器ごとに音符を置きます。音符の種類を切り替えると、アクセント、ゴースト、フラムも入力できます。",
      "譜面プレビューで確認し、再生ボタンで音を聴いてから、PDF・PNG・MIDI に書き出します。",
    ],
    faqHeading: "よくある質問",
    linksHeading: "もっと知る",
    links: {
      faq: "よくある質問をすべて見る",
      blog: "ドラム譜の読み方・練習の記事",
      community: "コミュニティの公開ドラム譜",
    },
  },
};

type ShortCopy = { heading: string; lead: string; features: [string, string, string, string]; community: string };

/** Short copy for locales where only the editor UI is translated. */
export const shortHomeIntro: Record<string, ShortCopy> = {
  nl: {
    heading: "Wat is Drum Score Lab?",
    lead: "Drum Score Lab is een gratis drumnoten-editor in je browser. Klik op het raster om noten te plaatsen, speel de groove af en exporteer naar PDF, PNG of MIDI.",
    features: ["Invoer met klikken op een raster", "Afspelen met drumsamples (40–240 BPM)", "Export naar PDF, PNG en MIDI", "Opslaan in de browser of in de cloud"],
    community: "Drumpartituren van de community",
  },
  id: {
    heading: "Apa itu Drum Score Lab?",
    lead: "Drum Score Lab adalah editor notasi drum gratis di browser. Klik grid untuk menaruh not, putar groove-nya, lalu ekspor ke PDF, PNG, atau MIDI.",
    features: ["Input dengan klik pada grid", "Pemutaran dengan sampel drum (40–240 BPM)", "Ekspor ke PDF, PNG, dan MIDI", "Simpan di browser atau di cloud"],
    community: "Skor drum dari komunitas",
  },
  de: {
    heading: "Was ist Drum Score Lab?",
    lead: "Drum Score Lab ist ein kostenloser Schlagzeugnoten-Editor im Browser. Klicke ins Raster, um Noten zu setzen, spiele den Groove ab und exportiere ihn als PDF, PNG oder MIDI.",
    features: ["Noteneingabe per Klick ins Raster", "Wiedergabe mit Drum-Samples (40–240 BPM)", "Export als PDF, PNG und MIDI", "Speichern im Browser oder in der Cloud"],
    community: "Schlagzeugnoten der Community",
  },
  es: {
    heading: "¿Qué es Drum Score Lab?",
    lead: "Drum Score Lab es un editor gratuito de partituras de batería en el navegador. Haz clic en la cuadrícula para colocar notas, reproduce el groove y expórtalo a PDF, PNG o MIDI.",
    features: ["Entrada de notas con clics en la cuadrícula", "Reproducción con samples de batería (40–240 BPM)", "Exportación a PDF, PNG y MIDI", "Guardado en el navegador o en la nube"],
    community: "Partituras de batería de la comunidad",
  },
  fr: {
    heading: "Qu'est-ce que Drum Score Lab ?",
    lead: "Drum Score Lab est un éditeur gratuit de partitions de batterie dans le navigateur. Cliquez sur la grille pour placer les notes, écoutez le groove et exportez-le en PDF, PNG ou MIDI.",
    features: ["Saisie des notes par clic sur la grille", "Lecture avec des samples de batterie (40–240 BPM)", "Export en PDF, PNG et MIDI", "Sauvegarde dans le navigateur ou dans le cloud"],
    community: "Partitions de batterie de la communauté",
  },
  it: {
    heading: "Che cos'è Drum Score Lab?",
    lead: "Drum Score Lab è un editor gratuito di spartiti per batteria nel browser. Clicca sulla griglia per inserire le note, ascolta il groove ed esportalo in PDF, PNG o MIDI.",
    features: ["Inserimento delle note con un clic sulla griglia", "Riproduzione con campioni di batteria (40–240 BPM)", "Esportazione in PDF, PNG e MIDI", "Salvataggio nel browser o nel cloud"],
    community: "Spartiti per batteria della community",
  },
  pl: {
    heading: "Czym jest Drum Score Lab?",
    lead: "Drum Score Lab to darmowy edytor nut perkusyjnych w przeglądarce. Klikaj w siatkę, aby wstawiać nuty, odtwarzaj groove i eksportuj go do PDF, PNG lub MIDI.",
    features: ["Wprowadzanie nut kliknięciem w siatkę", "Odtwarzanie z próbkami perkusji (40–240 BPM)", "Eksport do PDF, PNG i MIDI", "Zapis w przeglądarce lub w chmurze"],
    community: "Nuty perkusyjne społeczności",
  },
  pt: {
    heading: "O que é o Drum Score Lab?",
    lead: "O Drum Score Lab é um editor gratuito de partituras de bateria no navegador. Clique na grade para inserir notas, ouça o groove e exporte para PDF, PNG ou MIDI.",
    features: ["Entrada de notas com cliques na grade", "Reprodução com samples de bateria (40–240 BPM)", "Exportação para PDF, PNG e MIDI", "Salvamento no navegador ou na nuvem"],
    community: "Partituras de bateria da comunidade",
  },
  vi: {
    heading: "Drum Score Lab là gì?",
    lead: "Drum Score Lab là trình soạn nhạc trống miễn phí chạy trên trình duyệt. Nhấp vào lưới để đặt nốt, nghe lại groove và xuất ra PDF, PNG hoặc MIDI.",
    features: ["Nhập nốt bằng cách nhấp vào lưới", "Phát lại bằng mẫu âm trống (40–240 BPM)", "Xuất ra PDF, PNG và MIDI", "Lưu trên trình duyệt hoặc trên đám mây"],
    community: "Bản nhạc trống của cộng đồng",
  },
  tr: {
    heading: "Drum Score Lab nedir?",
    lead: "Drum Score Lab, tarayıcıda çalışan ücretsiz bir davul notası editörüdür. Notaları yerleştirmek için ızgaraya tıklayın, ritmi dinleyin ve PDF, PNG veya MIDI olarak dışa aktarın.",
    features: ["Izgaraya tıklayarak nota girişi", "Davul örnekleriyle çalma (40–240 BPM)", "PDF, PNG ve MIDI olarak dışa aktarma", "Tarayıcıda veya bulutta kaydetme"],
    community: "Topluluğun davul notaları",
  },
  ru: {
    heading: "Что такое Drum Score Lab?",
    lead: "Drum Score Lab — бесплатный редактор барабанных нот прямо в браузере. Кликайте по сетке, чтобы расставить ноты, прослушайте грув и экспортируйте его в PDF, PNG или MIDI.",
    features: ["Ввод нот кликом по сетке", "Воспроизведение с барабанными сэмплами (40–240 BPM)", "Экспорт в PDF, PNG и MIDI", "Сохранение в браузере или в облаке"],
    community: "Барабанные партии сообщества",
  },
  ar: {
    heading: "ما هو Drum Score Lab؟",
    lead: "Drum Score Lab محرر مجاني لنوتة الطبول يعمل في المتصفح. انقر على الشبكة لوضع النوتات، واستمع إلى الإيقاع، ثم صدّره بصيغة PDF أو PNG أو MIDI.",
    features: ["إدخال النوتات بالنقر على الشبكة", "تشغيل بعينات صوت الطبول (40–240 BPM)", "تصدير إلى PDF وPNG وMIDI", "الحفظ في المتصفح أو في السحابة"],
    community: "نوتات الطبول من المجتمع",
  },
  th: {
    heading: "Drum Score Lab คืออะไร",
    lead: "Drum Score Lab เป็นโปรแกรมเขียนโน้ตกลองฟรีที่ใช้งานบนเบราว์เซอร์ คลิกบนตารางเพื่อวางโน้ต ฟังจังหวะที่เล่นออกมา แล้วส่งออกเป็น PDF, PNG หรือ MIDI",
    features: ["ป้อนโน้ตด้วยการคลิกบนตาราง", "เล่นด้วยเสียงกลองตัวอย่าง (40–240 BPM)", "ส่งออกเป็น PDF, PNG และ MIDI", "บันทึกในเบราว์เซอร์หรือบนคลาวด์"],
    community: "โน้ตกลองจากชุมชน",
  },
  zh: {
    heading: "什么是 Drum Score Lab？",
    lead: "Drum Score Lab 是一款在浏览器中使用的免费鼓谱编辑器。点击网格放置音符，播放试听节奏，并导出为 PDF、PNG 或 MIDI。",
    features: ["点击网格输入音符", "使用鼓采样播放（40–240 BPM）", "导出为 PDF、PNG 和 MIDI", "保存到浏览器或云端"],
    community: "社区分享的鼓谱",
  },
  ko: {
    heading: "Drum Score Lab이란?",
    lead: "Drum Score Lab은 브라우저에서 쓰는 무료 드럼 악보 편집기입니다. 그리드를 클릭해 음표를 놓고, 그루브를 재생해 듣고, PDF·PNG·MIDI로 내보낼 수 있습니다.",
    features: ["그리드를 클릭해 음표 입력", "드럼 샘플로 재생 (40–240 BPM)", "PDF, PNG, MIDI로 내보내기", "브라우저 또는 클라우드에 저장"],
    community: "커뮤니티 드럼 악보",
  },
};
