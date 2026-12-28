# Instagram（@drumscorelab_）の投稿素材

フィード投稿（カルーセル画像）とリール動画は、スクリプトで自動生成します。
譜面はブログの譜面例・公式ドリルと同じデータから、ブログと同じ Verovio の設定で描きます。

| 生成物 | コマンド | 定義ファイル | 出力先 |
|---|---|---|---|
| カルーセル画像（1080×1350） | `npm run instagram:posts` | `scripts/instagram-posts.ts` | `instagram/posts/<投稿>/NN.png` と `instagram/captions.md` |
| リール動画（1080×1920・30fps・MP4） | `npm run instagram:reels` | `scripts/instagram-reels.ts` | `instagram/reels/<リール>.mp4` と `instagram/reels.md` |
| プロフィールアイコン（1080×1080） | `npm run instagram:posts` | `scripts/render-instagram-posts.ts` | `instagram/icon.png` / `icon.svg` |

`instagram/posts/` と `instagram/reels/` は再生成できるので git 管理外です。アイコンとキャプションはコミットします。

## 必要なもの

- **日本語フォント**：macOS では「Hiragino Sans」、Linux では「Noto Sans CJK JP」（`apt install fonts-noto-cjk`）を使います
- **ffmpeg**（リールのみ）：`brew install ffmpeg` / `apt install ffmpeg`。PATH にないときは `FFMPEG_PATH` で場所を指定します
- `npm install` 済みであること（sharp・verovio を使います）

## スマホから作る（GitHub Actions）

`.github/workflows/instagram-media.yml` が、画像と動画を GitHub 上で作ります。Mac は不要です。

- **自動：** 投稿やリールの定義（`scripts/instagram-*.ts`）を変えて push すると、どのブランチでも自動で全部作り直します
- **手動：** GitHub アプリや Web の Actions →「Instagram media」→「Run workflow」で実行します
  - `target`：`all` / `reels` / `posts`
  - `reel`：`r07` のように指定すると、そのリールだけを作ります（空欄なら全部）
- **受け取り：** 実行結果のページ下部の「Artifacts」から `instagram-media-<番号>` を zip でダウンロードできます（14日間保存）。iPhone では「ファイル」アプリで開くと展開できます

スマホの Claude Code に「r08 として BPM チャレンジのリールを追加して push して」のように頼むと、定義の追加から動画の書き出しまでがこの流れで進みます。

※ Linux では Noto Sans CJK JP で描くので、Mac で作ったもの（ヒラギノ）とは文字の形が少し違います。

## リール動画の作り方

### 1. リールを定義する

`scripts/instagram-reels.ts` の `reels` 配列に追加します。形式は2種類あります。

#### 練習リール（`segments`）

譜面をテンポや内容を変えながら順番に再生します。鳴っている音符が赤く光り、下のグリッドに再生位置が出ます。

```ts
{
  slug: "r07-xxx",                 // ファイル名。r + 番号 + 内容
  eyebrow: "基本のリズム",           // 上の赤いラベル
  title: ["8ビート", "叩ける？"],      // 大見出し（1行6〜10文字まで）
  segments: speedUp(example("8beat-practice", "basic"), [80, 110]),
  caption: `本文…`,
  hashtags: [...TAGS, "#8ビート"],
},
```

- `speedUp(譜面, [80, 110], 繰り返し回数 = 2)`：同じ譜面を、BPMを上げながら再生します
- 内容を変えていく場合は、セグメントを並べて書きます
  ```ts
  segments: [
    { label: "① 1・3拍目", score: drill("kick-drill-01"), bpm: 90, repeats: 1 },
    { label: "② 1の&",     score: drill("kick-drill-02"), bpm: 90, repeats: 1 },
  ],
  ```
- 譜面の指定方法
  - `example("記事のslug", "例のキー")`：ブログ記事の譜面例（`src/lib/articles.ts` の `examples`）
  - `drill("kick-drill-01")`：公式ドリル（`src/lib/workouts.ts`）
  - `MeasureSpec` を直接書いてもOKです（1〜2小節がおすすめ）

- 手順を見せたいときは、セグメントに `sticking` を付けます（例：`r08-paradiddle-linear`）。マスごとに1文字、1小節で1つの文字列です（`R` 右手 / `L` 左手 / `K` キック / `-` 休み）
  - 音符の下とグリッドのマスに文字が出ます。印刷用の譜面 `<リール>-score.png` と `.pdf`（A4・1ページ）も一緒に書き出します
  - `note: ["…", "…"]` を付けると、短い説明が出ます。動画では1小節の譜面のときだけ、印刷用の譜面ではいつも表示します
- `endLines`：最後の案内画面の見出しを変えます。譜面をまだサイトに載せていないときに使います

#### デモリール（`demo`）

1つのリズムを流し続けながら、場面を切り替えます。サイトの紹介に使います（例：`r00-intro`）。

```ts
demo: {
  groove: example("8beat-practice", "basic"),
  bpm: 100,
  scenes: [
    { kind: "title", eyebrow: "はじめまして", title: ["…"], subtitle: ["…"], measures: 2 },
    { kind: "build", eyebrow: "使い方 1/3", title: ["…"], measures: 2 },  // 音符が置かれていく
    { kind: "play",  eyebrow: "使い方 2/3", title: ["…"], measures: 2 },  // 再生して音符が光る
    { kind: "image", eyebrow: "使い方 3/3", title: ["…"], src: "lp/notation.webp", badges: ["PDF"], measures: 2 },
  ],
},
```

- `measures`：その場面の長さを小節数で指定します（BPM 100 なら1小節 = 2.4秒）
- `image` の `src` は `public/` からのパスです。横に細長い画像は小さくなるので避けてください
- 最後には「ブラウザで今すぐ無料で使えます」の案内画面が自動で付きます（練習リールの場合は「この譜面はエディタで開いて再生できます」）

#### ノリ（レイドバック）

リール全体またはセグメントごとに `feel` を指定すると、音だけを楽器ごとにずらします。譜面とグリッドの表示は、譜面どおりの位置のままです。

```ts
feel: "laidback",                          // プリセット：straight / laidback / deep
feel: { kick: 0, snare: 30, hihat: 12, tom: 15, cymbal: 10 },  // ミリ秒で直接指定（＋で後ろ）
segments: [
  { label: "正確",         score, bpm: 84, repeats: 2, feel: "straight" },
  { label: "レイドバック", score, bpm: 84, repeats: 2, feel: "laidback" },  // セグメント側の指定が優先されます
],
```

プリセットの値は `src/lib/groove.ts` にあります。エディタの「ノリ」と同じ値です。

`feel` をどこかに指定したリールでは、グリッドの上に「各パートのずれ（▶ 後ろ / ◀ 前）」と出し、各行の横にそのパートのずれ（例：`HH +10ms ▶`、`SD +25ms ▶`、`BD ±0ms`）を表示します。グリッドでは、音符のマスを実際に鳴る位置へ等倍（そのテンポでの実際の比率）でずらして描き、本来の位置を点線の枠で示します。

### 2. 書き出す

```sh
npm run instagram:reels              # すべて（6〜7本で約4分）
REEL=r07 npm run instagram:reels     # slug が r07 で始まるものだけ
```

`instagram/reels.md` には、定義したすべてのリールのキャプションとハッシュタグが書き出されます。

### 3. 確認してから投稿する

- 投稿前に、一度通しで再生して確認してください
- Instagramアプリで BGM を足すと、ドラムが聞き取りにくくなります。音はそのまま使うのがおすすめです
- プロフィールのリンク：`https://drumscorelab.com/editor?utm_source=instagram&utm_medium=social&utm_campaign=profile`

### 仕組み（変更するときのメモ）

- 映像：フレームごとに SVG を組み立て、sharp でラスタライズして、ffmpeg の stdin に生の RGBA を流します。同じ見た目のフレームはキャッシュします
- 音符を光らせる処理：Verovio の `renderToTimemap()` で各音符が鳴り始める位置と ID を取り、`#id{fill:…}` の CSS で色を変えます。Verovio の SVG は `#id` セレクタで線に色を付けているので、埋め込むときにルートの `id` を消さないこと（消すと五線と符尾が描かれなくなります）
- 音：エディタの再生と同じ生ドラムの録音（`public/drums/`）を ffmpeg でデコードし、Node でステレオにミックスして WAV にします。ゴースト・通常・アクセントは、それぞれの強さで叩いた録音を使い分けます。同じ音の連打では、毎回違うテイクを選びます。フラムは 30ms 前に装飾音を入れます。オープンハイハットは次のハイハットの音でミュートします（`src/lib/drumSamples.ts`）
- レイアウト：グリッドの右端は x=930 までです。リールの「いいね」などのボタンと重ならないようにしています。下部のキャプション領域（y > 1600）にも重要な要素は置きません

## カルーセル画像の作り方

`scripts/instagram-posts.ts` の `posts` に追加して `npm run instagram:posts` を実行します。スライドの種類は次の4つです。

- `cover`：表紙。`score` を付けると、下に譜面が入ります
- `score`：見出し＋譜面（1小節ごとに1段）＋説明
- `image`：見出し＋`public/` の画像＋説明
- `text`：見出し＋箇条書き。`見出し：説明` の形で書くと2行に分かれます

最後には「エディタで開いて再生できます」のスライドが自動で付きます。

## 注意

- **譜面の内容**：既存の曲のドラム譜は載せないでください（著作権）。オリジナルの練習フレーズか、ジャンルの定番パターンだけにします
- **説明文の正確さ**：説明は実際の描画に合わせます。例：このサイトの譜面は符尾がすべて上向きなので、「上が手、下が足」とは書かない。ゴーストは（ ）付き、オープンハイハットは ○ 付きです
- **音源のクレジット**：現在の音源（Virtuosity Drums）は CC0 なので、記載は不要です。以前の音源（DWSD's Deep House Drum kit, freesound.org, CC BY, via @teropa/drumkit）で作って投稿済みの動画には、引き続き記載が必要です
