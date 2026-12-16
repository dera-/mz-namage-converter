const fs = require("node:fs"),
	os = require("node:os"),
	path = require("node:path"),
	zlib = require("node:zlib"),
	cp = require("node:child_process"),
	assert = require("node:assert/strict");
const {
	optimizePng,
	optimizeConverterPng,
	compressAssets,
	probe,
	validateAudio,
	decodedDuration,
	chunk
} = require("../../skills/convert-tkoolmz-nicolive/scripts/compress-assets.cjs");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "mz-compression-test-"));
const run = args => cp.execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { windowsHide: true });
function png(width, height, depth, type, raw, extras = [], interlace = 0) {
	const header = Buffer.alloc(13);
	header.writeUInt32BE(width);
	header.writeUInt32BE(height, 4);
	header[8] = depth;
	header[9] = type;
	header[12] = interlace;
	return Buffer.concat([
		Buffer.from("89504e470d0a1a0a", "hex"),
		chunk("IHDR", header),
		...extras,
		chunk("IDAT", zlib.deflateSync(raw, { level: 0 })),
		chunk("IEND", Buffer.alloc(0))
	]);
}
(async () => {
	try {
		const width = 64,
			height = 64,
			raw = Buffer.alloc(height * (width * 4 + 1));
		for (let y = 0; y < height; y++)
			for (let x = 0; x < width; x++) {
				const i = y * (width * 4 + 1) + 1 + x * 4;
				raw[i] = x * 4;
				raw[i + 1] = y * 4;
				raw[i + 2] = 80;
				raw[i + 3] = x < 20 ? 0 : x < 40 ? 128 : 255;
			}
		const metadata = chunk("tEXt", Buffer.from("note\0keep me"));
		const fixtures = [
			png(width, height, 8, 6, raw, [metadata]),
			png(2, 1, 16, 6, Buffer.from([0, 0x12, 0x34, 0x56, 0x78, 0x9a, 0xbc, 0xff, 0xff, 0xab, 0xcd, 0xef, 0, 0x12, 0x34, 0x80, 0])),
			png(8, 1, 1, 3, Buffer.from([0, 0b01011010]), [
				chunk("PLTE", Buffer.from([255, 0, 0, 0, 255, 0])),
				chunk("tRNS", Buffer.from([0, 180]))
			]),
			png(1, 1, 8, 6, Buffer.from([0, 20, 40, 60, 80]), [], 1)
		];
		for (const [index, original] of fixtures.entries()) {
			const optimized = optimizePng(original),
				before = path.join(root, index + "-before.png"),
				after = path.join(root, index + "-after.png");
			fs.writeFileSync(before, original);
			fs.writeFileSync(after, optimized);
			assert.ok(optimized.length <= original.length);
			assert.deepEqual(optimized.subarray(16, 29), original.subarray(16, 29));
			const decode = file => run(["-i", file, "-f", "rawvideo", "-pix_fmt", index === 1 ? "rgba64be" : "rgba", "-"]);
			assert.deepEqual(decode(before), decode(after), "Independent decoded pixels and alpha must match");
		}
		assert.ok(optimizePng(fixtures[0]).length < fixtures[0].length / 2);
		assert.ok(optimizePng(fixtures[0]).includes(metadata));
		const sharp = require("sharp");
		const noisy = Buffer.from(raw);
		let random = 1234;
		for (let y = 0; y < height; y++)
			for (let x = 0; x < width; x++) {
				const i = y * (width * 4 + 1) + 1 + x * 4;
				for (let c = 0; c < 3; c++) {
					random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
					noisy[i + c] = random >>> 24;
				}
				noisy[i + 3] = 255;
			}
		const converterInput = png(width, height, 8, 6, noisy),
			converterImage = await optimizeConverterPng(converterInput, sharp);
		assert.equal(converterImage.encoding, "sharp-png-quality50");
		assert.deepEqual(converterImage.buffer, await sharp(converterInput).png({ compressionLevel: 9, quality: 50 }).toBuffer());
		const quantizedMeta = await sharp(converterImage.buffer).metadata();
		assert.equal(quantizedMeta.width, width);
		assert.equal(quantizedMeta.height, height);
		assert.equal(quantizedMeta.isPalette, true);
		const transparentImage = await optimizeConverterPng(fixtures[0], sharp);
		const quantizedPixels = await sharp(transparentImage.buffer).ensureAlpha().raw().toBuffer();
		for (let y = 0; y < height; y++)
			for (let x = 0; x < width; x++) {
				const alpha = quantizedPixels[(y * width + x) * 4 + 3];
				if (x < 20) assert.equal(alpha, 0);
				else if (x >= 40) assert.equal(alpha, 255);
			}
		const broken = Buffer.from(fixtures[0]);
		broken[40] ^= 1;
		assert.throws(() => optimizePng(broken), /CRC/);
		const game = path.join(root, "game"),
			stem = "assets/audio/bgm/Music",
			source = path.join(root, "source.ogg");
		fs.mkdirSync(path.join(game, "assets/audio/bgm"), { recursive: true });
		run([
			"-f",
			"lavfi",
			"-i",
			"sine=frequency=440:duration=5",
			"-ac",
			"2",
			"-ar",
			"44100",
			"-c:a",
			"libvorbis",
			"-q:a",
			"8",
			"-metadata",
			"LOOPSTART=44100",
			"-metadata",
			"LOOPLENGTH=88200",
			"-metadata",
			"comment=" + "x".repeat(12000),
			source
		]);
		const original = fs.readFileSync(source);
		fs.copyFileSync(source, path.join(game, stem + ".ogg"));
		run(["-i", source, "-c:a", "aac", "-b:a", "160k", "-f", "adts", path.join(game, stem + ".aac")]);
		const originalAac = fs.readFileSync(path.join(game, stem + ".aac"));
		const assets = { Music: { type: "audio", path: stem, duration: 5000 } },
			sources = new Map([[stem, source]]),
			before = fs.statSync(path.join(game, stem + ".ogg")).size + fs.statSync(path.join(game, stem + ".aac")).size,
			budget = Math.floor(before * 0.8);
		const lossless = await compressAssets(game, assets, budget, root, sources, "lossless");
		assert.equal(lossless.afterBytes, before);
		assert.equal(lossless.passes.length, 0);
		const result = await compressAssets(game, assets, budget, root, sources);
		assert.ok(result.savedBytes > 0);
		assert.ok(result.afterBytes <= budget);
		assert.ok(result.passes.length > 0);
		const info = probe(path.join(game, stem + ".ogg"));
		assert.equal(info.audio.channels, 2);
		assert.equal(Number(info.audio.sample_rate), 44100);
		assert.equal(String(Object.entries(info.tags).find(([key]) => key.toLowerCase() === "loopstart")[1]), "44100");
		assert.deepEqual(fs.readFileSync(source), original);
		// All assets must be attempted even when the complete game is well under 30 MB.
		const roomy = path.join(root, "roomy"),
			roomyAssets = {},
			roomySources = new Map();
		for (const name of ["First", "Second"]) {
			const target = "assets/audio/bgm/" + name;
			fs.mkdirSync(path.join(roomy, "assets/audio/bgm"), { recursive: true });
			fs.writeFileSync(path.join(roomy, target + ".ogg"), original);
			fs.writeFileSync(path.join(roomy, target + ".aac"), originalAac);
			roomyAssets[name] = { type: "audio", path: target };
			roomySources.set(target, source);
		}
		const underBudget = await compressAssets(roomy, roomyAssets, 30000000, root, roomySources);
		assert.ok(underBudget.beforeBytes < 30000000);
		assert.deepEqual(
			underBudget.passes.map(p => p.level),
			["compact"]
		);
		assert.equal(underBudget.passes[0].attemptedFiles, 4, "Both OGG/AAC pairs must be attempted, not just the first asset");
		for (const name of ["First", "Second"]) assert.ok(underBudget.audio.some(a => a.path.includes("/" + name + ".")));
		assert.ok(underBudget.afterBytes < underBudget.beforeBytes);
		assert.deepEqual(fs.readFileSync(source), original);
		assert.equal(fs.existsSync(path.join(game, stem + ".aac")), true);
		const referenceRoot = path.join(root, "reference"),
			referenceStem = "assets/audio/bgm/Reference";
		fs.mkdirSync(path.join(referenceRoot, "assets/audio/bgm"), { recursive: true });
		fs.writeFileSync(path.join(referenceRoot, referenceStem + ".ogg"), original);
		fs.writeFileSync(path.join(referenceRoot, referenceStem + ".aac"), originalAac);
		const reference = await compressAssets(
			referenceRoot,
			{ Reference: { type: "audio", path: referenceStem } },
			30000000,
			root,
			new Map([[referenceStem, source]]),
			"converter"
		);
		const referenceInfo = probe(path.join(referenceRoot, referenceStem + ".ogg"));
		assert.equal(Number(referenceInfo.audio.sample_rate), 22050);
		assert.equal(referenceInfo.audio.channels, 1);
		assert.equal(String(Object.entries(referenceInfo.tags).find(([key]) => key.toLowerCase() === "loopstart")[1]), "22050");
		assert.equal(String(Object.entries(referenceInfo.tags).find(([key]) => key.toLowerCase() === "looplength")[1]), "44100");
		const complementInfo = probe(path.join(referenceRoot, referenceStem + ".aac"));
		assert.equal(Number(complementInfo.audio.sample_rate), 44100);
		if (reference.audio.some(a => a.path.endsWith(".aac"))) {
			assert.equal(complementInfo.audio.channels, 1);
			assert.ok(reference.audio.some(a => a.bitrate === "64k"));
		} else assert.deepEqual(fs.readFileSync(path.join(referenceRoot, referenceStem + ".aac")), originalAac);
		assert.ok(reference.audio.some(a => a.bitrate === "24k"));
		assert.equal(reference.passes[0].attemptedFiles, 2);
		// Variable audio complexity makes ADTS bitrate-based duration estimates
		// unreliable. Validate decoded samples instead, without accepting truncation.
		const varied = path.join(root, "varied.wav"),
			variedAac = path.join(root, "varied.aac"),
			shortAac = path.join(root, "short.aac");
		run([
			"-f",
			"lavfi",
			"-i",
			"anullsrc=r=44100:cl=stereo:d=8",
			"-f",
			"lavfi",
			"-i",
			"sine=frequency=440:duration=16",
			"-filter_complex",
			"[0:a][1:a]concat=n=2:v=0:a=1",
			"-ac",
			"2",
			"-c:a",
			"pcm_s16le",
			varied
		]);
		run(["-i", varied, "-c:a", "aac", "-b:a", "80k", "-f", "adts", variedAac]);
		const variedInfo = probe(varied);
		variedInfo.duration += 10; // Simulate an inaccurate container estimate too.
		const validated = validateAudio(variedAac, variedInfo);
		assert.ok(Math.abs(validated.decodedDuration - 24) < 0.25);
		assert.ok(Math.abs(decodedDuration(varied) - 24) < 0.01);
		run(["-i", varied, "-t", "2", "-c:a", "aac", "-b:a", "80k", "-f", "adts", shortAac]);
		assert.throws(() => validateAudio(shortAac, variedInfo), /Audio duration changed/);
		const corrupt = path.join(root, "corrupt.aac");
		fs.writeFileSync(corrupt, "invalid audio");
		assert.throws(() => validateAudio(corrupt, variedInfo));
		const impossible = await compressAssets(game, assets, 1, root, sources);
		assert.equal(impossible.passes.length, 3);
		assert.ok(impossible.afterBytes > 1);
		assert.ok(fs.statSync(path.join(game, stem + ".ogg")).size > 0);
		assert.deepEqual(fs.readFileSync(source), original);
		console.log(
			"PNG RGBA/16-bit/palette/interlace pixel identity, metadata, audio decode/duration/loops/channels, budget compression and lossless opt-out passed."
		);
	} finally {
		assert.equal(path.dirname(root), fs.realpathSync(os.tmpdir()));
		assert.ok(path.basename(root).startsWith("mz-compression-test-"));
		fs.rmSync(root, { recursive: true, force: true });
	}
})().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
