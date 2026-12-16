# mz-namage-converter

RPGツクールMZで作成したゲームを、ニコニコ生放送で遊べるニコ生ゲームに変換します。変換コマンドと、ゲームをAkashic Engine上で動かすランタイムをこのリポジトリで管理しています。

[変換ガイド](CONVERT_MZ.md) · [ツールと検証方法](converter/README.md) · [ライセンス](LICENSE)

## セットアップ

Node.js 24、npm、FFmpeg、ffprobe を使います。リポジトリを取得したら、プロジェクトのルートで依存パッケージと Akashic CLI をインストールしてください。

```sh
git clone https://github.com/dera-/mz-namage-converter.git
cd mz-namage-converter
npm ci
npm install -g @akashic/akashic-cli
```

投稿用ZIPの作成には Akashic CLI 2.16.22 以降とインターネット接続が必要です。

## ゲームを変換する

以下の例ではMZプロジェクトのフォルダーを `MyGame` としています。最初に素材やプラグインの検査結果を確認し、変換先には未使用の名前を指定してください。

```sh
node converter/convert-mz.cjs --input MyGame --audit-only
node converter/convert-mz.cjs --input MyGame --output dist/my-game
```

| 出力 | 用途 |
| --- | --- |
| `dist/my-game/` | ローカルで動作確認するゲーム |
| `dist/my-game.zip` | ニコ生ゲームの投稿画面で選択するZIP |
| `dist/my-game.conversion.json` | 素材の変換結果、容量、警告をまとめたレポート |

動作確認には次のコマンドを使います。

```sh
cd dist/my-game
akashic serve
```

### モバイル向けの変換

```sh
node converter/convert-mz.cjs --input MyGame --output dist/my-game-mobile --mobile --bake-effects
```

- `--mobile` で画像と音声を圧縮します。画像の縮小対象はプロジェクトごとに設定できます。
- `--bake-effects` でEffekseerの演出を30fpsの連番画像に変換します。変換時にChromium系ブラウザーを使用します。粒子の配置は固定され、発光や解像感が変わることがあります。

## 対応範囲

- ゲーム進行は60fpsです。描画にはWebGLを優先し、利用できない環境ではCanvasに切り替えます。Effekseerのリアルタイム描画にはWebGLが必要です。
- 入力プロジェクトで `AkashicRankingMode` が有効な場合はランキング形式、それ以外は放送者のみが操作する形式で出力します。
- セーブデータは実行中のセッション内で保持します。ブラウザー固有の機能を使うプラグインは個別に移植が必要な場合があります。
- 動画は画像シートと音声に変換します。素材の使用量や投稿用ZIPの展開後の容量は変換レポートで確認できます。

## ランタイムの開発

```sh
npm run build
npm run test:runtime
npm run test:convert:mz
```

ビルドすると `dist/mz-namage-converter/` にゲーム用テンプレート、MZ用プラグイン、利用案内、ライセンスが出力されます。変換コマンドの実装は [スキルの scripts/](skills/convert-tkoolmz-nicolive/scripts/) と共有しています。

## ライセンス

本リポジトリのコードは [MIT License](LICENSE) で公開しています。リポジトリに含まれる画像・音声素材には [CC BY 2.1 JP](https://creativecommons.org/licenses/by/2.1/jp/) が適用されます。外部ライブラリ、プラグイン、変換するゲームの素材については、それぞれの利用条件を確認してください。
