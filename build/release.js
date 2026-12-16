const fs = require("fs");
const path = require("path");
const sh = require("shelljs");
const archiver = require("archiver");

const outputDir = path.resolve(__dirname, "..", "dist", "mz-namage-converter");
const packageJson = require(path.resolve(__dirname, "..", "package.json"));
const version = packageJson["version"];
const zipPath = path.resolve(__dirname, "..", "dist", `mz-namage-converter.zip`);

(async() => {
	if (fs.existsSync(zipPath)) {
		sh.rm("-Rf", zipPath);
	}
	const ostream = fs.createWriteStream(zipPath);
	// zip圧縮完了の通知が来るまで待機するための処理
	const streamClosePromise = new Promise(resolve => ostream.on("close", resolve));
	const archive = archiver("zip");
	await archive.pipe(ostream);
	await archive.glob(`${path.basename(outputDir)}/**`, {cwd: path.relative(process.cwd(), path.dirname(outputDir))});
	await archive.finalize();
	// zipが不完全な状態でアップロードされるのを防ぐために、zip圧縮完了の通知が来るまで待機
	await streamClosePromise;
	console.log(`Completed: ${zipPath}`);
	sh.exec(`gh release upload "v${version}" "${zipPath}"`);
})();
