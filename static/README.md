# mz-namage-converter 配布用ランタイム

RPGツクールMZのゲームをニコ生ゲームとして動かすための、Akashic Engine用ランタイムです。

## 配布物の内容

- `game/` にランタイムのスクリプトとゲーム設定のテンプレートがあります。
- `plugins/` にRPGツクールMZのプロジェクトで利用するプラグインがあります。利用するファイルをプロジェクトの `js/plugins/` にコピーし、エディターのプラグイン管理で有効にしてください。
- `LICENSE` と `LICENSE-*` に本体と同梱ライブラリのライセンスがあります。

## 投稿用ZIPの作り方

[dera-/mz-namage-converter](https://github.com/dera-/mz-namage-converter) のソース一式を取得し、READMEのセットアップ手順を実行します。次のコマンドはリポジトリ直下で実行してください。`MyGame` は変換するプロジェクトのパスに置き換えます。

```sh
node converter/convert-mz.cjs --input MyGame --audit-only
node converter/convert-mz.cjs --input MyGame --output dist/my-game
```

変換後は `dist/my-game/` で `akashic serve` を実行して動作を確認します。ニコ生ゲームの投稿画面では、変換時に生成された `dist/my-game.zip` を選択してください。

圧縮、ランキング設定、エフェクトの画像化については[変換ガイド](https://github.com/dera-/mz-namage-converter/blob/HEAD/CONVERT_MZ.md)を参照してください。
