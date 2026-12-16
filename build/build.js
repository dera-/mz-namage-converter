const fs = require("fs");
const path = require("path");
const shell = require("shelljs");
const marked = require("marked");
const { execFileSync } = require("node:child_process");

// Other dist entries are independent converted games and submission archives.
const outputDir = path.resolve(__dirname, "../dist/mz-namage-converter");
fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });
fs.copyFileSync(path.resolve(__dirname, "../LICENSE"), path.join(outputDir, "LICENSE"));

const scriptDirPath = path.resolve(__dirname, "../script");
const staticDirPath = path.resolve(__dirname, "../static");
const pluginsDirPath = path.resolve(__dirname, "../plugins");

// distディレクトリにファイル・ディレクトリ配置
shell.cp("-Rf", pluginsDirPath, outputDir);
const manual = fs.readFileSync(path.join(staticDirPath, "README.md"), "utf8");
fs.writeFileSync(path.join(outputDir, "README.html"), '<!doctype html><meta charset="utf-8">\n' +
	marked.marked(manual, { mangle: false, headerIds: false }));
const gameDirPath = path.join(outputDir, "game");
shell.mkdir(gameDirPath);
["assets", "text", "game.json"].forEach(f => shell.cp("-Rf", path.join(staticDirPath, f), gameDirPath));
// The JS API is bundled below; the WASM payload must remain an Akashic binary asset.
const effekseerDir = path.resolve(__dirname, "../node_modules/@akashic-extension/effekseer-for-akashic-engine");
fs.copyFileSync(path.join(effekseerDir, "Release/effekseer.wasm"), path.join(gameDirPath, "assets/effekseer.wasm"));
fs.copyFileSync(path.join(effekseerDir, "LICENSE-Effekseer"), path.join(outputDir, "LICENSE-Effekseer"));
fs.copyFileSync(path.join(effekseerDir, "LICENSE"), path.join(outputDir, "LICENSE-effekseer-for-akashic-engine"));
const scriptDistDirPath = path.join(gameDirPath, "script");
const scriptTkoolDistDirPath = path.join(scriptDistDirPath, "tkool");
shell.mkdir("-p", scriptTkoolDistDirPath);
// script直下のファイルとプラグインはバンドルしないため直接コピー
shell.cp(path.join(scriptDirPath, "*.js"), scriptDistDirPath);
shell.cp("-Rf", path.join(scriptDirPath, "tkool", "plugins"), scriptTkoolDistDirPath);
// tkoolディレクトリ以下のスクリプトファイルバンドル処理
execFileSync(process.execPath, [
	require.resolve("browserify/bin/cmd.js"),
	"-e", path.join(scriptDirPath, "tkool", "index.js"),
	"-o", path.join(scriptTkoolDistDirPath, "index.js"),
	"-s", "MzNamageConverter"
], { stdio: "inherit" });
execFileSync(process.execPath, [require.resolve("@akashic/akashic-cli-scan/bin/run"), "asset"], {
	cwd: gameDirPath,
	stdio: "inherit"
});
