# ツクールMZからニコ生ゲームへの変換

リポジトリ直下で実行します。変換オプション、必要なソフトウェア、投稿用ZIPについては[変換ガイド](../CONVERT_MZ.md)を参照してください。

```sh
node converter/convert-mz.cjs --input samples/cheat-skill-dungeon --audit-only --mobile --bake-effects
node converter/convert-mz.cjs --input samples/cheat-skill-dungeon --output dist/dungeon_new --mobile --bake-effects
```

変換先には未使用の名前を指定します。既存の npm コマンド `npm run convert:mz -- --help` も使えます。Windows から WSL の共有パス上で実行する場合は、上記の直接実行か、PowerShell 7 を指定した `npm --script-shell=pwsh run convert:mz -- --help` を使ってください。

## ファイルの配置

| 場所 | 用途 |
| --- | --- |
| [convert-mz.cjs](convert-mz.cjs) | 変換と事前検査の共通コマンド |
| [refresh-converted-runtime.cjs](refresh-converted-runtime.cjs) | 既存出力のランタイムとプラグインを更新し、ZIPとレポートを上書きする保守用コマンド |
| [config/](config/) | ダンジョン向けの画像縮小設定 |
| [tests/](tests/) | プラグイン変換、投稿用ZIP生成、圧縮、動画変換のテスト |
| [diagnostics/](diagnostics/) | 音声の再生時間の調査 |
| [projects/dungeon/](projects/dungeon/) | ダンジョンの素材検査、プラグイン、音声、エフェクト、敵撃破、戦闘描画の検証 |
| [projects/battle/](projects/battle/) | Project_Sample_Battle の変換、修正、検証 |
| [projects/sample/](projects/sample/) | Project_Sample の変換、素材調査、プレビュー、検証 |
| [projects/ranking/](projects/ranking/) | sample_ranking の修復と検証 |
| [projects/mz-all/](projects/mz-all/) | 総合テスト用コンテンツの検査と検証。検査結果は [results/](projects/mz-all/results/) に保存 |

変換処理の実装は [スキルの scripts/](../skills/convert-tkoolmz-nicolive/scripts/) と共有しています。[build/](../build/) にはランタイムのビルド、リリース、回帰テストを置いています。プロジェクト別の保守スクリプトには固定パスのファイルを更新するものがあります。通常の変換には `convert-mz.cjs` を使ってください。

## ダンジョンの戦闘描画を比較する

```sh
node converter/projects/dungeon/verify-dungeon-effekseer.cjs dist/dungeon_mobile_battle --battle-replay
```

引数は変換済みのゲームフォルダーです。検証スクリプトがヘッドレスでゲームを起動し、[dungeon-battle-replay.cjs](projects/dungeon/dungeon-battle-replay.cjs) を呼び出します。固定条件で戦闘に入り、120フレームの間に通常攻撃の演出を6回再生します。通常のゲームには同梱されません。

比較したい出力ごとに実行し、`command digest` で3レイヤーの描画内容、操作領域、敵の色が一致するかを確認します。`Battle replay` には消去、画像描画、塗りつぶし、色合成、作業画像の確保、描画開始の回数が出ます。実機のFPSや描画結果のピクセル一致は別途確認が必要です。
