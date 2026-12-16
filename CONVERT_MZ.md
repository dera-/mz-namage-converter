# ツクールMZコンテンツの変換

このリポジトリのMZランタイムを使って、プロジェクト／配布用コンテンツから実行用フォルダー・ZIP・変換レポートを作ります。Node.js、音声用のFFmpeg／ffprobe、投稿用のAkashic CLI（2.16.22以降）が必要です。

```sh
npm install -g @akashic/akashic-cli
```

変換時に[公式の投稿手順](https://akashic-games.github.io/shin-ichiba/submit.html#generate-zip)に沿って `akashic export zip --nicolive` を実行します。CLIがランタイムのバージョン情報を取得するため、インターネット接続が必要です。変換結果のフォルダーはローカル確認用です。投稿画面では隣に生成された同名の `.zip` をそのまま選択してください。書き出し失敗時に通常のZIPで代用することはありません。

[ニコ生ゲーム関連の仕様](https://akashic-games.github.io/shin-ichiba/spec.html)に合わせ、1280×720を超える場合は画面比率を保って収まるように縮小します。MZの論理解像度は維持し、ポインター座標を変換します。AkashicRankingModeが無効または未登録の場合は `single`（放送者のみ操作可能）、有効な場合は `ranking` で出力します。

```powershell
pnpm run convert:mz --input Project_Sample_Battle --audit-only
pnpm run convert:mz --input Project_Sample_Battle --output dist/Project_Sample_Battle_nicolive_new
```

変換コマンドは [converter/convert-mz.cjs](converter/convert-mz.cjs) にあります。リポジトリ直下から実行します。Windows で WSL の共有パスを開いている場合は、Node.js で直接実行すると npm 既定の cmd.exe による作業ディレクトリの変更を避けられます。

```powershell
node converter/convert-mz.cjs --input Project_Sample_Battle --output dist/Project_Sample_Battle_nicolive_new
```

出力先は新規名にしてください。ランタイムは既定でこのリポジトリです。別のMZ移植版を指定する場合は `--runtime <path>` を使います。TypeScriptをコンパイルしてからバンドルします。

Effekseerライブラリとeffectsフォルダーがあれば、WASM・テクスチャ・モデルを自動収録しWebGLで再生します。`--omit-effekseer` を明示した場合だけ描画を省略し、効果音とフラッシュを保持します。

JSONとイベント条件・コマンドはそのまま保持します。Project_Sample_Battleの元データには敵イベントの「セルフスイッチAがON」という出現条件があるため、一般の変換ではこの条件も維持します。これまでの変換済みゲームに施した個別の出現条件修正は自動では適用しません。

AkashicRankingModeは元で有効な場合だけ利用し、未登録なら追加しません。有効なプラグインはランタイムの移植版を優先します。移植版がない場合、元の `js/plugins/<名前>.js` にMZランタイムへの接続処理を付け、出力の `script/tkool/plugins/<名前>.js` に自動生成します。元の有効・無効設定、パラメーター、読み込み順は保持します。元ファイルの欠落・構文エラーは変換前のエラーになります。

生成版はMZクラスと `$gameVariables` などを参照でき、ゲーム開始・ロード後も現在のインスタンスを参照します。MZの `document.currentScript` によるプラグイン名取得、プラグインコマンド、トップレベルで宣言された変数のプラグイン間共有、同期乱数にも対応します。変換時に元JavaScriptを実行することはありません。

プラグイン内のローカル変数・引数を構文解析で識別し、ランタイムへの参照だけを書き換えます。`with`や実行時の動的コード生成は使わず、sandboxと同じstrict modeで生成結果を構文検査します。

`globalThis`によるプラグイン間の名前空間もゲーム専用の共有スコープへ接続します。サーバーのScriptAssetが別々のVMコンテキストで動いても同じオブジェクトを参照し、ホストのグローバル変数には書き込みません。ブラウザーDOMの提供を意味するものではありません。

これは任意のプラグインを完全移植する機能ではありません。DOM描画・外部通信・PIXI固有処理・動的eval・コアクラス自体の置き換えは個別対応が必要です。ブラウザーAPI等の利用は `.conversion.json` のwarningsに記録します。生成版がある場合もsandboxで対象機能を確認してください。無効なプラグインは生成しません。依存プラグインは元コンテンツ側で有効にしておいてください。

描画設定（常に `"renderers": ["webgl", "canvas"]`）、PNG寸法、OGG/AAC生成、非圧縮容量30MBとgame.json 100KB、ZIP直下のgame.jsonを検査します。素材が多い場合は、使用範囲を確認して `--assets-file <JSON配列>` を指定できます。

```powershell
pnpm run test:convert:mz
akashic serve -B -s nicolive dist/Project_Sample_Battle_nicolive_new
```

生成プラグインを含むZIP作成までの結合テストは、ランタイムをビルド後に `node converter/tests/convert-plugins-package.test.cjs` で実行できます。

実ゲームのタイトル入力、マップ、イベント、戦闘、音声はsandboxでも確認してください。

## 容量と圧縮

元コンバーター相当の設定を使う場合は`--compression converter`を指定します。PNGは同じSharpの`compressionLevel: 9, quality: 50`を使います。これはパレットへの減色を含む非可逆処理です。寸法は変えず、透明／不透明の境界が崩れる候補や大きくなる候補は採用しません。アニメーションPNGも可逆処理を維持します。

この設定の音声は通常24kbps・22,050Hz・モノラル、10,000 bytes未満の元OGGやもう一方の再生形式の補完は64kbps・44,100Hz・モノラルです。元コンバーターの通常圧縮・短いOGG・不足形式の補完設定に合わせています。本スクリプトが選んだ元音声からOGG/AACを生成し、小さい結果だけ採用します。サンプリング周波数を変える場合はOGGループタグのサンプル位置も換算します。元コンバーターのm4a出力に対して、本ランタイム用のAAC/ADTS形式を維持するため、出力バイトの完全一致を意図した設定ではありません。

```powershell
pnpm run convert:mz --input samples/cheat-skill-dungeon --output dist/output_dungeon3 --compression converter
```

Sharp 0.34.5を開発依存に追加しています。未インストールの環境では`pnpm install`で取得してください。元コンバーターはSharp 0.32系なので、同じ品質パラメーターでもライブラリ差によって結果は多少異なります。既定の`auto`と`lossless`の動作は以下のとおり維持しています。

既定の`--compression auto`では、30,000,000 bytesの展開後容量を判定する前に、PNGを可逆圧縮します。PNGの画素・寸法・色・透明度・メタデータは保持し、通常画像に加えてEffekseerのPNGテクスチャ、動画から生成したPNGシートも対象にします。既に小さいPNGはそのまま採用します。画像の縮小・減色や素材の自動削除はしません。

音声はOGGとAACの両方を収録します。容量に関係なく、全音声（動画の音声を含む）をVorbis q2／AAC 80kbpsで圧縮します。すでに小さいファイルは元の小さい方を維持します。それでも上限を超える場合は、大きな音声からq0／64kbps、q-1／48kbpsの順に追加圧縮し、収まった時点で止めます。音声圧縮は非可逆で、音質が下がる場合があります。各段階で元音声・元動画から作り直し、前段階の圧縮音声をさらに圧縮することは避けます。再生・長さ・OGGのループ情報を検証して、小さくなった候補だけ採用します。ファイル名・形式・必要なOGG/AACの両方は保持します。

追加の音質低下を避けたい場合は`--compression lossless`を指定できます。これは通常の音声形式変換を止めるものではなく、q2／80kbpsを含む音声再圧縮を止める設定です。

音声の長さは、AAC/ADTSのビットレート由来の推定値ではなく、元音声と候補を最後までデコードしたPCMサンプル数で比較します。検証・圧縮時のタイムスタンプをサンプル数から再生成するため、Vorbisのパケット時刻によるnull出力のDTS警告を避けつつ、実際のデコードエラーや音声欠落は拒否します。

```powershell
pnpm run convert:mz --input samples/MZ_All --output dist/MZ_All_compressed
pnpm run convert:mz --input samples/MZ_All --output dist/MZ_All_lossless --compression lossless
pnpm run test:compression
```

`.conversion.json`の`compression`に圧縮前後の容量、PNGごとの削減量、音声の採用設定、容量の大きいファイルを記録します。ZIPを小さくするだけでは展開後30MB制限を回避できません。上記の処理でも超過する場合は、必要素材を削除・破損させて続行せず、残った容量と大きいファイルを示して失敗します。元素材の軽量化や`--assets-file`で使用素材の明示的な選別を行ってください。入力元のファイルは変更しません。

[プラグイン変換処理](skills/convert-tkoolmz-nicolive/scripts/convert-plugins.cjs)は、移植済みのプラグインを優先し、未移植のものにはランタイムと接続するコードを追加します。

モジュールを追加する場合はpnpmを使います。`pnpm-workspace.yaml` の `minimumReleaseAge: 10080`（1週間）は維持しています。

Effekseerの待機は描画のないサーバーとの同期のためフレーム数で管理します。標準は最後の効果音／フラッシュから60フレームです。長い演出にはAnimations.jsonの該当エントリーに `durationFrames`（60fps単位）を設定してください。指定時間で描画も終了するため、長いエフェクトの末尾が切れないか確認してください。

TextPictureとButtonPictureのMZプラグインコマンドに対応しています。動画の再生（コマンド261）はMP4/WebMをPNGフレームシート＋OGG/AAC音声へ変換し、元のイベントの待機を保持して再生します。最大30fps、1クリップ3000フレーム、シート最大2048pxで、出力サイズ上限にも含まれます。動画ファイルがない場合や変換後の容量超過はエラーになります。動的なスクリプト指定の動画は別途素材収録が必要です。

## モバイル軽量版の生成

ランタイムの描画最適化は通常版でも有効です。ダンジョンの軽量版は新しい出力名と `--mobile` を指定して生成します。

```sh
node converter/convert-mz.cjs --input samples/cheat-skill-dungeon --output dist/dungeon_mobile_new --mobile
```

### ダンジョン戦闘画面の再描画

RogueHUD の変換時に戦闘画面の描画最適化を自動で組み込みます。追加オプションは不要です。HUD、パーティーの重ね表示、通知の各レイヤーは、全消去から始まる描画命令が前回と一致するときに画像を再利用します。操作判定やレイアウトの計算は毎回行います。敵の点滅はフレーム内の最終色を合成し、戦闘中は表示中の敵ごとに最大512×512ピクセル相当の作業画像を1枚再利用します。

この最適化は3つの独立したレイヤーに対する `clear`、`fillRect`、`drawText`、`blt` を前提とします。プラグインを変更してレイヤー間の転写、描画中のピクセル参照、直接のコンテキスト描画を追加する場合は、対象のレイヤーを `src/tkool/core/RogueHud.ts` の対象から外すか、キャッシュの処理を更新してください。

変換前後の出力フォルダーそれぞれに対して次のコマンドを実行すると、固定条件の戦闘120フレームで描画内容・操作領域・敵の色のハッシュと、描画処理の呼び出し回数を比較できます。端末の実測FPSは含みません。

```sh
node converter/projects/dungeon/verify-dungeon-effekseer.cjs dist/dungeon_mobile_battle --battle-replay
```

### エフェクトを変換時に画像化する

モバイル端末でエフェクト表示に遅延が出る場合は `--bake-effects` を指定します。

```sh
node converter/convert-mz.cjs --input samples/cheat-skill-dungeon --output dist/dungeon_mobile_baked_new --mobile --bake-effects
```

変換時にEdgeまたはChromium系ブラウザーをヘッドレスで起動します。変換中だけループバック上で描画用ページと画像データを受け渡します。ゲームのプラグインはこのページでは実行しません。

WSLではLinux版のブラウザーを使います。システムにインストールされたブラウザーに加え、PlaywrightのChromiumも自動検出します。探索先は `PLAYWRIGHT_BROWSERS_PATH` と、通常は `~/.cache/ms-playwright` にあるキャッシュです。複数のバージョンがある場合は実行可能な新しいものを優先します。自動検出できない場合は、環境変数 `EFFECT_BROWSER` にブラウザー実行ファイルのパスを指定してください。この指定が最優先です。

元のEffekseer演出を30fpsの透過画像に変換してシートにまとめ、ゲームでは画像を再生します。ゲーム進行は60fpsで、効果音、点滅の開始・終了、演出の待ち時間は維持します。全端末で粒子の配置が固定され、拡大時の解像感、加算発光や背景との合成に差が出ます。変換レポートの `bakedEffects` で演出数、画像数、シート数、展開時の画像容量を確認できます。

対象はAnimations.jsonに登録された、PNGテクスチャを使う標準的な演出です。独自モデルや同一素材に複数の速度・回転設定がある場合は通常変換を使用してください。プラグインが実行中に速度・回転を変更する場合も画像には反映されません。`--omit-effekseer` や `--effect-fps 60` との併用はできません。

### リアルタイム描画を維持する

端末で粒子計算を行い、更新頻度だけを抑える場合は `--effect-fps 30` を追加できます。

```sh
node converter/convert-mz.cjs --input samples/cheat-skill-dungeon --output dist/dungeon_mobile_effects_new --mobile --effect-fps 30
```

ゲーム進行は60fpsを維持し、Effekseerの更新を原則2フレーム分ずつまとめます。点滅は開始と終了を残し、中間の色更新を間引きます。エフェクト中の画面全体の強制再描画も減らしますが、入力やHUDなどから再描画要求があれば描画します。効果音や演出の待ち時間は従来どおりです。同じZIPを使う全端末で動きの滑らかさが変わる可能性があります。省略時は `60` で、`--mobile` と独立に指定できます。

モバイル版の既定は `--compression converter`（PNGの減色と音声の再圧縮あり）です。`--compression` を明示するとその指定を優先します。画像の縮小設定は以下の順で最初に一致するものを使います。

1. `--image-limits <ファイル>` で明示したJSON
2. 入力プロジェクト直下の `mobile-image-limits.json`
3. RogueHUDが有効な場合はランタイムの [ダンジョン用設定](converter/config/dungeon-image-limits.json)

ほかのゲームでは、入力ルート相対パスと長辺の上限（ピクセル）の対応を指定します。例えば `{"img/pictures/Background.png": 1280}` です。該当する設定がなければ元の寸法を保ち、警告を記録します。`--audit-only --mobile` で適用対象を事前に確認できます。`--mobile` を付けない場合は明示した `--image-limits` だけが適用されます。

ダンジョン用設定では敵4枚を長辺512px、4×4の顔画像5枚を長辺640pxまで縮小します。元ファイルは変更しません。縮小すると細部が失われるため、タイルセット、固定座標で切り出す素材、画像寸法で当たり判定が変わる素材には指定しないでください。縮小は圧縮前に行います。`lossless` の指定時も明示した縮小は行われます。変更した画像の寸法は変換レポートの `resizedImages` で確認できます。
