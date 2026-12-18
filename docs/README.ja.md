# PageMuncher

**無料・無制限・ローカルファーストの Chrome 拡張機能（Manifest V3）で、[TextMuncher](https://textmuncher.com/) の代替となります。**

**言語:** [English](../README.md) · [Русский](README.ru.md) · [Latviešu](README.lv.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Čeština](README.cs.md) · [Українська](README.uk.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.no.md) · [Suomi](README.fi.md) · [Türkçe](README.tr.md) · **日本語**

[![Chrome ウェブストアで入手](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Microsoft Edge で入手](../site/assets/edge-badge/ja.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[変更履歴](../CHANGELOG.md) · [コントリビューション](../CONTRIBUTING.md) · [サードパーティに関する通知](../THIRD_PARTY_NOTICES.md) · [ライセンス（MIT）](../LICENSE)

PageMuncher は Kindle Cloud Reader やその他の Web リーダーでのページ取得を自動化し、Tesseract.js v6（WASM）によるブラウザー内の並列 OCR を実行し、EPUB ファイルを直接抽出して、クリーンな **TXT**、**Markdown**、**Searchable PDF**、または **ZIP** アーカイブをエクスポートします。**ページ数の制限、サブスクリプション、アカウント、テレメトリは一切ありません**。

> **法的通知および公正利用について**
> PageMuncher は、個人の学習、メモ取り、アクセシビリティ、および合法に所有しているか、コピーの許可を得ている本にのみ使用してください。PageMuncher は DRM を**除去したり**、保護された書籍ファイルをダウンロードしたりしません。ブラウザーですでに表示されているページの画面取得を自動化し、お使いのマシンでローカル OCR を実行するものです。

## 法的通知と利用条件

PageMuncher は [MIT ライセンス](../LICENSE)に基づいて配布されます。このライセンスは PageMuncher のソースコードにのみ適用され、アプリが処理するドキュメントには適用されません。同梱のサードパーティコンポーネントはそれぞれのライセンスに従います：[サードパーティライセンス](../THIRD_PARTY_NOTICES.md)。

各ドキュメントへのアクセス、コピー、変換、エクスポートの権利があるかどうかは、ご自身の責任で確認してください。書籍を購入したことや、サービスに加入していることだけでは、コンテンツを複製または配布する権利は与えられません。PageMuncher を著作権、法令、またはサービスの利用規約に違反する目的、DRM やその他のアクセス制限の回避、有料コンテンツやログインの突破、許可なく保護されたコンテンツを配布する目的で使用しないでください。PageMuncher は処理対象の素材に対する権利を付与するものではありません。

完全な条件はプロジェクトのウェブサイトで公開されています：

- [プライバシーポリシー](https://pagemuncher.org/privacy/)
- [利用規約](https://pagemuncher.org/terms/)

PageMuncher は独立したプロジェクトです。Amazon、Google、OverDrive、その他のサイトやサービスの運営者とは関係がなく、それらによる承認や権限の付与も受けていません。製品名は互換性を示すためにのみ使用しています。OCR の結果には誤りが含まれる場合があります。重要な文章は確認し、原本を保存してください。ブラウザーのストレージはバックアップの代わりにはなりません。

**本プログラムは「現状のまま」提供され、いかなる保証もありません。法律で認められる最大限の範囲において、著者および権利者は、本プログラムまたはその使用に起因する請求、損害、データの損失、その他の責任について一切責任を負いません。**

## PageMuncher と TextMuncher の比較

| 機能 | TextMuncher | PageMuncher |
| --- | --- | --- |
| ページ数の上限 | 無料は 30 ページ、Pro は $9.99/月 または $48/年 | **無制限（永久に無料）** |
| アカウント / ログインの必要性 | あり（完全なワークフローおよび Pro に必要） | **なし** |
| ローカル OCR エンジン | Tesseract.js（4 ワーカー、17 言語） | **Tesseract.js v6（4–6 ワーカー、18 言語）** |
| 完全オフラインでの動作 | Web アプリが必要（`textmuncher.com/extract`） | **対応**（`eng` + `rus` をオフライン用に同梱、残り 16 言語は IndexedDB にキャッシュ） |
| Kindle Cloud Reader の自動取得 | あり | **対応**（20 の Amazon ドメイン、6 つのページ送り戦略、見開き分割、LTR/RTL、再開） |
| その他の Web リーダー | なし | **対応**（キーボードまたは CSS セレクター：Libby、Google Play Books、Web PDF） |
| EPUB の直接抽出 | あり（Structured / Raw） | **対応**（Structured Markdown / Raw Plain Text） |
| 破損ページの再読み取り（Quality Mode） | 有料クラウド（Claude Vision） | **任意の BYOK**（デフォルトはオフ：ローカル Ollama、Gemini、OpenRouter、OpenAI、カスタムエンドポイント） |
| エクスポート形式 | コピー、`.TXT`、Searchable `.PDF` | **コピー（+ トークン数）、`.TXT`、`.MD`、Searchable `.PDF`（Unicode）、`.ZIP`** |
| インターフェース言語 | 英語 | **18 の UI 言語**（自動検出 + 手動切り替え） |
| ライセンス | プロプライエタリ | **MIT** |

## 機能

- **無制限の Kindle Cloud Reader 自動取得（`read.amazon.*`）**
  - 20 すべての地域別 Amazon Kindle Cloud Reader ドメインに対応。
  - 複数のページ送り戦略（キーボードイベント、ポインタークリック、端のクリック）を試し、ピクセル署名に実際の変化が生じた最初の戦略を選択。
  - `<img>` のデコード完了を待機し、FNV-1a ピクセル指紋でページの重複を除去し、IndexedDB を介した再開に対応し、2 ページ構成の見開きを中央の綴じ目で自動分割し、LTR と RTL（漫画・日本語）に対応し、ネイティブのスクリーンリーダーのテキスト層が存在する場合はそれを取得。
- **ユニバーサル Web リーダーモード**
  - キーボードキー（`ArrowRight`、`ArrowLeft`、`PageDown`、`Space`）または「次へ」ボタン用のカスタム CSS セレクターで、任意の Web リーダーを取得。
- **内蔵ローカル OCR Studio**
  - デフォルトで 4 個の Tesseract.js v6 WASM ワーカーを並列実行（最大 6 個まで設定可能）。
  - **English (`eng`)** と **Русский (`rus`)** の言語モデルを拡張機能に同梱し、100% オフラインの OCR に対応。
  - **追加の 16 言語**（`lav`、`deu`、`fra`、`spa`、`ita`、`por`、`nld`、`pol`、`ces`、`ukr`、`swe`、`dan`、`nor`、`fin`、`tur`、`jpn`）は必要に応じてダウンロードし、IndexedDB にローカルキャッシュ。
  - JSZip による **EPUB の直接抽出**（OCR 不要）：`Structured (Markdown)` と `Raw Plain Text`。
  - スクリーンショット（`PNG`、`JPG`、`WEBP`）と `ZIP` アーカイブの**手動インポート**。
- **Damage Detector + 任意の BYOK Vision による再読み取り**
  - 信頼度が低い、文字化けしている、または短すぎる OCR ページを自動的にフラグ。
  - 必要に応じて、**フラグを付けたページのみ**をご自身の Vision モデルで再読み取り（デフォルトはオフ）：ローカル **Ollama**（`qwen2.5vl:7b`）、**Gemini**、**OpenRouter**、**OpenAI**、またはハイブリッドモードでの任意の OpenAI 互換ゲートウェイ（画像 + OCR 下書き）。
- **ワンクリックエクスポート**
  - クリーンなテキストをクリップボードにコピー（ChatGPT / Claude / NotebookLM でそのまま利用可能）し、語数・文字数・トークン数の推定値を表示。
  - ハイフネーションを解除し、Kindle のヘッダー・フッターを除去した `.TXT` と `.MD`（Markdown）。
  - 不可視の Unicode テキスト層を備えた **Searchable `.PDF`**（`pdf-lib` + `@pdf-lib/fontkit` でサブセット化した `Liberation Sans` TTF。ラテン文字、キリル文字、バルト語のダイアクリティカルマークに対応）を Original、A4、または US Letter のページサイズで出力。
  - すべてのページ画像と OCR テキストファイルを含む `.ZIP` バンドル。
- **18 の UI 言語（オフライン）**
  - ポップアップ、OCR Studio、取得 HUD を 18 言語に翻訳：英語、ロシア語、ラトビア語、ドイツ語、フランス語、スペイン語、イタリア語、ポルトガル語、オランダ語、ポーランド語、チェコ語、ウクライナ語、スウェーデン語、デンマーク語、ノルウェー語、フィンランド語、トルコ語、日本語。
  - 初回実行時に `navigator.languages` に自動で合わせ、ポップアップと OCR Studio のヘッダーの両方で手動の言語セレクターを提供（`chrome.storage.local` に保存）。

## プライバシーと権限

- **テレメトリゼロ、外部サーバーもデフォルトではゼロ。** すべてがブラウザーの IndexedDB 内に保持されます。
- 外部ネットワーク要求は、以下の操作を明示的に行った場合にのみ発生します：
  1. 同梱されていない 16 個の OCR 言語のいずれかを選択（`.traineddata.gz` を一度だけダウンロードし、ローカルにキャッシュ）。
  2. 任意の BYOK Vision AI による再読み取りを有効化（フラグを付けたページの画像のみを設定したエンドポイントに送信。Ollama を使用すれば 100% ローカルのまま）。
- `host_permissions` は、Kindle Cloud Reader の取得用に 20 個の `read.amazon.*` ドメインを対象としています。
- `optional_host_permissions`（`https://*/*`、`http://localhost/*`、`http://127.0.0.1/*`）は、ユニバーサル Web リーダーモードまたはカスタム Vision API エンドポイントを使用する場合にのみ要求されます。

## インストール（Chrome / Edge / Brave / Arc）

### Chrome ウェブストアからインストール

[![Chrome ウェブストアで入手](../site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

Chrome、Brave、Arc、Vivaldi などの Chromium ブラウザ向け。アップデートは自動でインストールされます。

### Microsoft Edge Add-ons からインストール

[![Microsoft Edge で入手](../site/assets/edge-badge/ja.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers。無料、端末内 OCR、18 言語、アカウント不要。

### オプション 1：ビルド済み ZIP（推奨）

1. [Releases](../../../releases) から `pagemuncher-v<version>.zip` をダウンロード。
2. 永続的なフォルダーに展開（このフォルダーは削除しないでください。Chrome はここから拡張機能を読み込みます）。
3. `chrome://extensions/` を開く。
4. 右上の**デベロッパーモード（Developer mode）**を有効化。
5. **パッケージ化されていない拡張機能を読み込む（Load unpacked）**をクリックし、展開した `pagemuncher/` フォルダー（`manifest.json` を含むフォルダー）を選択。
6. **PageMuncher** をツールバーに固定。

### オプション 2：ソースからビルド

**Node.js >= 20** が必要です。

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

`chrome://extensions/` で **Load unpacked** を使って `dist/extension/` を読み込むか、`dist/pagemuncher-v<version>.zip` を配布します。

## クイックスタート

1. [Kindle Cloud Reader](https://read.amazon.com/) で本を開く（1 列レイアウトが最もすっきりしていますが、2 ページ構成の見開きは自動分割されます）。
2. **PageMuncher** アイコンをクリック → 最大ページ数を設定（`0` = 全冊）→ **取得を開始 / 再開**をクリック。
3. 取得が完了したら、**OCR Studio を開いてエクスポート**をクリック。
4. OCR 言語を選択（例：`English`、`Русский`、または `English + Русский`）→ **OCR を実行**をクリック。
5. テキストをコピーするか、`.TXT`、`.MD`、**Searchable `.PDF`**、または `.ZIP` としてエクスポート。

## プロジェクト構成

```text
pagemuncher/
├── assets/fonts/           # Searchable PDF 用に同梱した LiberationSans-Regular.ttf（SIL OFL 1.1）
├── docs/                   # ローカライズされた README 翻訳（17 言語）
├── src/
│   ├── background/         # MV3 service worker（メッセージング、Studio タブ、バッジ）
│   ├── content/            # Kindle DOM セレクター（dom.js）、ページ送りの試行、取得と HUD
│   ├── popup/              # 拡張機能のポップアップ UI
│   ├── studio/             # 内蔵ローカル OCR Studio とエクスポート用ワークベンチ
│   └── shared/             # IndexedDB、EPUB、テキスト整理、Searchable PDF、Vision BYOK、i18n
│       └── locales/        # 同梱の 18 個の UI 翻訳 JSON ファイル
├── test/                   # Node ネイティブテストスイート（`node --test`）
├── build.mjs               # esbuild バンドラー + アイコン / ベンダー / ロケール / フォントのパッケージ化
├── pack.mjs                # 配布用 ZIP の生成
└── manifest.json           # Chrome Manifest V3
```

## ライセンス

MIT — [LICENSE](../LICENSE) と [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) を参照してください。
