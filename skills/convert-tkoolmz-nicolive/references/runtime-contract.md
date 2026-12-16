# このランタイムとの接続

## 構成

- `src/` → `script/`: TypeScriptの出力。`node <runtime>/node_modules/typescript/bin/tsc --project <runtime>/tsconfig.json` をランタイムの作業ディレクトリで実行する。
- `script/tkool/index.js`: Browserifyで依存モジュールごと単一ファイルにまとめ、`script/tkool/index.js` に配置する。ブラウザーでの公開名は `MzNamageConverter`。`@akashic-extension/akashic-hover-plugin` の実行コードも含める。
- `script/_bootstrap.js` と `script/main.js`: 原則そのまま配置する。古い `_bootstrap_mz.js` などのビルド残骸を無条件にコピーしない。
- `script/tkool/plugins/<name>.js`: このランタイム向けの移植済みプラグインを優先する。移植版がなければ元の有効なMZプラグインから接続用コードを付けて生成する。生成のwarningsを確認し、DOM・PIXI固有処理などがあれば別途移植する。
- `img/` → `assets/img/`、音声 → `assets/audio/<category>/`、`data/*.json` → `text/*.json`。

## マニフェストの不変条件

- `main` は `./script/_bootstrap.js`。`environment["sandbox-runtime"]` は `"3"`。
- 変換後の `game.json` では `"renderers": ["webgl", "canvas"]` を指定します。WebGL を優先し、利用できない環境では Canvas に切り替えます。Effekseer の描画には WebGL が必要です。WebGLのオフスクリーン画像はピクセル読み書きに対応する。配色の視覚検証も行う。消去処理はWebGLにも対応する。
- データのアセットIDは `Actors`、`System`、`Map001` のようにファイル名から `.json` を除いたもの。`SceneManager.assignAsset()` はこのIDを使う。`text/Plugins.json` のIDは `Plugins`、`global: true`。
- プラグインのスクリプトIDはプラグイン名そのもの、`global: true`。`PluginManager.setup()` はシーン作成前に `g.game.assets[name]` を参照する。
- エントリと必要なスクリプトはglobal。音声も、このランタイムの `scene().asset.getAudio()` が常に取得できるようglobalにする。画像とデータは動的ロード可能な通常アセットにする。
- 画像は実際のPNGから幅・高さを得る。素材のファイル名は保持する。ランタイムは `/assets/img/...png` をパスで探す。
- 容量判定前に全PNGを可逆圧縮する。既定の`--compression auto`は容量に関係なく全音声をVorbis q2／AAC 80kbpsで圧縮し、超過時はさらに段階的に圧縮する（音質低下の可能性あり）。`lossless`は音声再圧縮を止める。元素材・画像の寸法や画素は変更せず、レポートの`compression`を確認する。
- 明示的な`--compression converter`は元コンバーター相当のPNG quality50/compressionLevel9（減色あり）、音声24kbps/22050Hz/mono、短いOGG・補完音声64kbps/44100Hz/monoを使う。画像・音声は非可逆。寸法を保持し、ループサンプル位置を換算する。元素材は変更しない。
- 音声は `path: "assets/audio/bgm/Theme4"` のように拡張子を付けない。`.ogg` と `.aac` を用意し、ffprobeの秒をミリ秒へ変換してdurationを設定する。bgm/bgsは `music`、me/seは `sound`。AACはm4aの改名ではなくADTSへ変換する。
- 元コンテンツでAkashicRankingModeが有効な場合だけ、ランキングの `environment.nicolive.supportedModes: ["ranking"]` と `preferredSessionParameters.totalTimeLimit` を設定する。未登録・無効ならプラグインを追加・有効化せず、`supportedModes: ["single"]` を設定し、ランキングの制限時間は設定しない。MZの `System.advanced` と有効なCommunity_Basicの上書きで論理解像度を決め、表示は1280×720に収まるよう縮小する。

## 互換性の判断

既知の移植済みプラグインはAkashicRankingMode、Community_Basic、DTextPicture、PictureCallCommon、TextPicture、ButtonPicture。実際にはランタイム側の現在の実装と有効プラグイン一覧を確認する。スクリプトの存在だけでは完全な互換性を証明しない。

現状、WebGLフィルター、ブラウザーDOMや外部通信に依存するプラグイン、カスタムフォント、音声の一部機能には制約がある。キーボードはゲーム画面をクリックしてフォーカスした後に使用でき、共有操作として配信する。セーブはセッション内のメモリー保持。`Animations.json` に標準Effekseer定義があるだけでは使用中とは限らないが、イベントのアニメーション指定や戦闘中に実行される定義は追跡する。セルアニメーションは別途サポートされる。

動画イベントはmovies配下のMP4/WebMをFFmpegでPNGフレームシートと音声に変換し、Videoアダプターで再生する。元ファイルのない動画名は監査でエラーにする。Effekseerは @akashic-extension/effekseer-for-akashic-engine のWASMとeffects素材を収録し、WebGLで再生する。ライブラリ／素材が不足する場合はEffekseerイベントや戦闘経路を障害として報告する。これは保守的な検出なので、実際の到達可能性や移植内容を調べる余地がある。検出がないことは互換性の保証ではない。

## 素材の選別

デフォルト素材が多いMZでは全素材をそのまま入れると上限を超えやすい。選別はフォルダー名や開始マップだけで判断しない。

- 全マップのタイルセット、パララックス、戦闘背景、音楽、イベントの画像・ピクチャ・音声・移動ルート。
- パーティー以外に途中加入するアクター、顔、歩行画像、SV画像、乗り物。
- コモンイベント、戦闘イベント、ランダムエンカウント、敵の行動と変身、プラグインコマンド。
- スクリプトで組み立てるファイル名、プラグインパラメーターに埋め込まれたJSONや素材名。
- 起動時などにランタイム自体が読み込むWindow、IconSet、Balloon、Shadow1/2、States、Weapons1/2/3、ButtonSet等。

ヘルパーの素材リストは「列挙した画像・音声ファイルを選択する」もの。同じ音声の片方だけを列挙しても、OGG/AACの両形式は生成する。データJSONを除外する機能はない。

## 実行環境

WindowsからWSLのUNCパスを扱う場合、Browserifyの解決でUNCが二重になることや、ネストしたnode_modulesのリンクが読めないことがある。付属ヘルパーはビルド用コピーをローカル一時ディレクトリに作り、元のソースや共有設定を変更せずに回避する。依存解決の互換処理はビルドプロセスだけに限定する。

PowerShellの `Resolve-Path` を.NETへ渡す場合は `ProviderPath` を使う。`Path` に含まれる `Microsoft.PowerShell.Core\FileSystem::` は通常のファイルパスではない。

CLIの `akashic serve` が利用できる場合は直接使う。接続ツールの `npx` ラッパーが失敗しても、ゲーム自体が壊れているとは限らない。静的チェック、実エンジンでのヘッドレス起動、ブラウザーでの描画確認は、それぞれ別の検証として記録する。環境固有のheadless-driverパスをスキルや生成ゲームへハードコードしない。

## 参照先

必要時には現在の仕様を確認する。

- https://akashic-games.github.io/shin-ichiba/submit.html#generate-zip
- https://akashic-games.github.io/reference/manifest/game-json.html
- https://akashic-games.github.io/shin-ichiba/spec.html

## Effekseerのビルド

通常はpnpmで公開済み1.0.0を導入する（minimumReleaseAgeは10080分）。JSをバンドルし、Release/effekseer.wasmをglobal binary asset `effekseer_wasm` にする。独自ビルドの場合は公式READMEに従い、Effekseerサブモジュール、Python依存、CMake、Emscripten 3.1.60（WindowsはMinGW）を用意し `python build.py` を実行する。公開版にはビルド済みWASMが含まれるので再ビルドは不要。APIはRelease/effekseer.js、.d.tsとRelease/Sample/srcを直接参照する。

WebAssembly利用時は `environment.features: ["WebAssembly"]` が必要。ヘッドレスにはライブラリのNullContextを使う。描画結果でゲーム進行を分岐しないよう、演出待ちは最終タイミング＋60フレームを既定とし、Animationsの `durationFrames` で長さを上書きできる。長い演出の末尾と投影位置を実画面で検証する。

動画は最大30fps、1クリップ3000フレーム、シート最大2048px。変換後の画像・音声も30MB上限に含む。長い動画は容量が増えるため短縮・分割が必要な場合がある。イベントスクリプトから動的に指定する動画名は、261番コマンドの静的監査だけでは収録されないため別途確認する。
