// Lossless PNG optimization and budget-driven audio encoding. No source edits.
const fs = require("node:fs"),
	path = require("node:path"),
	os = require("node:os"),
	zlib = require("node:zlib"),
	cp = require("node:child_process");
const { createRequire } = require("node:module");
const crcTable = Array.from({ length: 256 }, (_, n) => {
	for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
	return n >>> 0;
});
function crc(bytes) {
	let value = 0xffffffff;
	for (const b of bytes) value = crcTable[(value ^ b) & 255] ^ (value >>> 8);
	return (value ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
	const result = Buffer.alloc(data.length + 12);
	result.writeUInt32BE(data.length);
	result.write(type, 4);
	data.copy(result, 8);
	result.writeUInt32BE(crc(result.subarray(4, -4)), result.length - 4);
	return result;
}
function paeth(a, b, c) {
	const p = a + b - c,
		pa = Math.abs(p - a),
		pb = Math.abs(p - b),
		pc = Math.abs(p - c);
	return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}
function predictor(filter, a, b, c) {
	return filter === 1 ? a : filter === 2 ? b : filter === 3 ? Math.floor((a + b) / 2) : filter === 4 ? paeth(a, b, c) : 0;
}
function unfilter(raw, stride, bpp, height) {
	if (raw.length !== (stride + 1) * height) return null;
	const pixels = Buffer.alloc(stride * height);
	for (let y = 0; y < height; y++) {
		const filter = raw[y * (stride + 1)];
		if (filter > 4) throw Error("Invalid PNG filter");
		for (let x = 0; x < stride; x++) {
			const i = y * stride + x;
			pixels[i] =
				(raw[y * (stride + 1) + 1 + x] +
					predictor(
						filter,
						x >= bpp ? pixels[i - bpp] : 0,
						y ? pixels[i - stride] : 0,
						y && x >= bpp ? pixels[i - stride - bpp] : 0
					)) &
				255;
		}
	}
	return pixels;
}
function refilter(pixels, stride, bpp, height) {
	const result = Buffer.alloc((stride + 1) * height);
	for (let y = 0; y < height; y++) {
		let bestScore = Infinity,
			best;
		for (let filter = 0; filter <= 4; filter++) {
			const row = Buffer.alloc(stride + 1);
			row[0] = filter;
			let score = 0;
			for (let x = 0; x < stride; x++) {
				const i = y * stride + x,
					v =
						(pixels[i] -
							predictor(
								filter,
								x >= bpp ? pixels[i - bpp] : 0,
								y ? pixels[i - stride] : 0,
								y && x >= bpp ? pixels[i - stride - bpp] : 0
							)) &
						255;
				row[x + 1] = v;
				score += Math.min(v, 256 - v);
			}
			if (score < bestScore) {
				bestScore = score;
				best = row;
			}
		}
		best.copy(result, y * (stride + 1));
	}
	return result;
}
function optimizePng(original) {
	if (original.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw Error("Invalid PNG signature");
	const chunks = [];
	let offset = 8;
	while (offset < original.length) {
		if (offset + 12 > original.length) throw Error("Truncated PNG");
		const length = original.readUInt32BE(offset),
			end = offset + 12 + length;
		if (end > original.length) throw Error("Truncated PNG chunk");
		const type = original.toString("ascii", offset + 4, offset + 8),
			data = original.subarray(offset + 8, end - 4);
		if (crc(original.subarray(offset + 4, end - 4)) !== original.readUInt32BE(end - 4)) throw Error("PNG CRC mismatch: " + type);
		chunks.push({ type, data, bytes: original.subarray(offset, end) });
		offset = end;
	}
	const header = chunks.find(c => c.type === "IHDR")?.data,
		idats = chunks.filter(c => c.type === "IDAT");
	if (!header || header.length !== 13 || !idats.length || chunks.at(-1)?.type !== "IEND") throw Error("Invalid PNG structure");
	const raw = zlib.inflateSync(Buffer.concat(idats.map(c => c.data))),
		width = header.readUInt32BE(0),
		height = header.readUInt32BE(4);
	const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[header[9]],
		bits = channels * header[8],
		stride = Math.ceil((width * bits) / 8),
		bpp = Math.max(1, Math.ceil(bits / 8));
	const pixels = channels && header[12] === 0 ? unfilter(raw, stride, bpp, height) : null;
	let variants = [raw];
	if (pixels) {
		const filtered = refilter(pixels, stride, bpp, height);
		if (!pixels.equals(unfilter(filtered, stride, bpp, height))) throw Error("PNG pixel verification failed");
		variants.push(filtered);
	}
	let best = Buffer.concat(idats.map(c => c.data));
	for (const input of variants)
		for (const strategy of [zlib.constants.Z_DEFAULT_STRATEGY, zlib.constants.Z_FILTERED, zlib.constants.Z_RLE]) {
			const compressed = zlib.deflateSync(input, { level: 9, strategy });
			if (compressed.length < best.length) best = compressed;
		}
	const decoded = zlib.inflateSync(best);
	if (pixels ? !pixels.equals(unfilter(decoded, stride, bpp, height)) : !raw.equals(decoded)) throw Error("PNG verification failed");
	let emitted = false;
	const result = Buffer.concat([
		original.subarray(0, 8),
		...chunks.flatMap(c => (c.type === "IDAT" ? (emitted ? [] : ((emitted = true), [chunk("IDAT", best)])) : [c.bytes]))
	]);
	return result.length < original.length ? result : original;
}
function run(program, args) {
	return cp.execFileSync(program, args, { windowsHide: true, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
}
function probe(file) {
	const info = JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", file]));
	const audio = info.streams.find(s => s.codec_type === "audio");
	if (!audio) throw Error("Missing audio stream: " + file);
	const streamDuration = Number(audio.duration);
	return {
		file,
		audio,
		duration: Number.isFinite(streamDuration) && streamDuration > 0 ? streamDuration : Number(info.format.duration),
		tags: { ...info.format.tags, ...audio.tags }
	};
}
function loopTags(tags) {
	return Object.fromEntries(Object.entries(tags).filter(([key]) => /^loop(?:start|length|end)$/i.test(key)));
}
function decodedDuration(file, info = probe(file)) {
	// ADTS duration is often only a bitrate estimate. Count decoded samples on
	// a fresh timeline instead. Rebuilding timestamps also prevents null-muxer
	// DTS warnings for valid Vorbis streams with overlapping packet timestamps.
	const progress = run("ffmpeg", [
		"-v",
		"error",
		"-xerror",
		"-i",
		file,
		"-map",
		"0:a:0",
		"-af",
		"asetpts=N/SR/TB",
		"-progress",
		"pipe:1",
		"-nostats",
		"-c:a",
		"pcm_s16le",
		"-f",
		"s16le",
		"-y",
		os.devNull
	]);
	// Count PCM bytes, not progress timestamps: older FFmpeg versions report
	// the start of the last packet as out_time. The OS null device avoids
	// storing a potentially very large decoded PCM file in memory or on disk.
	const sizes = [...progress.matchAll(/^total_size=(\d+)\r?$/gm)];
	const bytes = Number(sizes.at(-1)?.[1]),
		bytesPerSample = Number(info.audio.channels) * 2;
	const duration = bytes / bytesPerSample / Number(info.audio.sample_rate);
	if (!Number.isFinite(duration) || duration <= 0 || bytes % bytesPerSample || !/^progress=end\r?$/m.test(progress))
		throw Error("Audio decoding incomplete: " + file);
	return duration;
}
function validateAudio(file, sourceInfo, expected = {}) {
	const info = probe(file);
	const codec = file.endsWith(".ogg") ? "vorbis" : "aac";
	if (
		info.audio.codec_name !== codec ||
		Number(info.audio.sample_rate) !== Number(expected.rate ?? sourceInfo.audio.sample_rate) ||
		info.audio.channels !== (expected.channels ?? Math.min(2, sourceInfo.audio.channels || 2))
	)
		throw Error("Audio format/rate/channels changed: " + file);
	const sourceDuration = sourceInfo.decodedDuration ?? decodedDuration(sourceInfo.file);
	info.decodedDuration = decodedDuration(file, info);
	if (Math.abs(info.decodedDuration - sourceDuration) > 0.25)
		throw Error(
			"Audio duration changed: " +
				file +
				" (source " +
				sourceInfo.file +
				": decoded " +
				sourceDuration.toFixed(6) +
				"s -> " +
				info.decodedDuration.toFixed(6) +
				"s; probe estimate " +
				info.duration +
				"s)"
		);
	return info;
}
function files(dir) {
	return fs
		.readdirSync(dir, { withFileTypes: true })
		.flatMap(e => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
async function optimizeConverterPng(original, sharp) {
	const before = await sharp(original, { animated: true }).metadata();
	if ((before.pages || 1) > 1) return { buffer: optimizePng(original), encoding: "lossless-animation" };
	const candidate = await sharp(original).png({ compressionLevel: 9, quality: 50 }).toBuffer();
	const after = await sharp(candidate).metadata();
	if (before.width !== after.width || before.height !== after.height) throw Error("PNG dimensions changed");
	const decode = b => sharp(b).toColourspace("srgb").ensureAlpha().raw({ depth: "uchar" }).toBuffer();
	const src = await decode(original),
		dst = await decode(candidate);
	if (src.length !== dst.length) throw Error("PNG decoded shape changed");
	// Palette reduction may approximate partial alpha, but must not introduce
	// a matte behind transparent pixels or holes in fully opaque pixels.
	for (let i = 3; i < src.length; i += 4)
		if ((src[i] === 0 && dst[i] !== 0) || (src[i] === 255 && dst[i] !== 255))
			return { buffer: optimizePng(original), encoding: "lossless-alpha-fallback" };
	const lossless = optimizePng(original);
	return candidate.length < lossless.length
		? { buffer: candidate, encoding: "sharp-png-quality50" }
		: { buffer: lossless, encoding: "lossless-smaller" };
}
async function compressAssets(
	root,
	assets,
	maxBytes,
	scratch,
	audioSources,
	mode = "auto",
	onProgress = () => {},
	runtimeDirectory = process.cwd(),
	afterImages
) {
	const size = () => files(root).reduce((n, f) => n + fs.statSync(f).size, 0),
		beforeBytes = size(),
		images = [];
	const sharp = mode === "converter" ? createRequire(path.join(runtimeDirectory, "package.json"))("sharp") : null;
	onProgress(
		mode === "converter"
			? "Compressing PNG assets with converter settings (compressionLevel 9, quality 50)."
			: "Optimizing PNG assets losslessly before the size check."
	);
	for (const file of files(root).filter(f => f.toLowerCase().endsWith(".png"))) {
		const original = fs.readFileSync(file);
		let optimized,
			encoding = "lossless";
		try {
			if (sharp) {
				const result = await optimizeConverterPng(original, sharp);
				optimized = result.buffer;
				encoding = result.encoding;
			} else optimized = optimizePng(original);
		} catch (error) {
			throw new Error("PNG compression failed: " + path.relative(root, file) + ": " + error.message);
		}
		if (optimized.length < original.length) fs.writeFileSync(file, optimized);
		images.push({
			path: path.relative(root, file).replace(/\\/g, "/"),
			beforeBytes: original.length,
			afterBytes: optimized.length,
			encoding
		});
	}
	// Atlas pixels must match the individually optimized images. Never quantize them twice.
	if (afterImages) await afterImages();
	const afterImagesBytes = size(),
		audio = [],
		passes = [];
	const sourceInfoCache = new Map();
	// Encode from the original audio/movie on every pass: never recompress a
	// previous low-quality candidate. Preserve sample rate for Vorbis loop tags.
	const profiles =
		mode === "lossless"
			? []
			: mode === "converter"
				? [["converter", null, "24k"]]
				: [
						["compact", "2", "80k"],
						["small", "0", "64k"],
						["minimum", "-1", "48k"]
					];
	const audioAssets = Object.values(assets)
		.filter(a => a.type === "audio")
		.sort((a, b) =>
			["ogg", "aac"].reduce(
				(n, ext) =>
					n +
					(fs.existsSync(path.join(root, b.path + "." + ext)) ? fs.statSync(path.join(root, b.path + "." + ext)).size : 0) -
					(fs.existsSync(path.join(root, a.path + "." + ext)) ? fs.statSync(path.join(root, a.path + "." + ext)).size : 0),
				0
			)
		);
	for (const [level, quality, aacRate] of profiles) {
		const baseline = level === "compact" || level === "converter";
		if (!audioAssets.length || (!baseline && size() <= maxBytes)) break;
		onProgress(
			mode === "converter"
				? "Compressing all audio with converter settings (24kbps/22050Hz/mono; small OGG or complements 64kbps/44100Hz/mono)."
				: (baseline ? "Compressing all audio assets: " : "Over budget: trying ") +
						level +
						" (Vorbis q" +
						quality +
						", AAC " +
						aacRate +
						")."
		);
		const start = size();
		let attemptedFiles = 0;
		for (const asset of audioAssets) {
			if (!baseline && size() <= maxBytes) break;
			const primarySource = audioSources.get(asset.path);
			if (!primarySource) continue;
			for (const ext of ["ogg", "aac"]) {
				const source = primarySource;
				let complement = false;
				if (mode === "converter") {
					const suffix = path.extname(source).toLowerCase(),
						format = suffix === ".ogg" ? "ogg" : [".m4a", ".aac"].includes(suffix) ? "aac" : null;
					complement = Boolean(format && format !== ext);
				}
				if (!sourceInfoCache.has(source)) {
					const info = probe(source);
					info.decodedDuration = decodedDuration(source, info);
					sourceInfoCache.set(source, info);
				}
				const sourceInfo = sourceInfoCache.get(source),
					smallOgg = ext === "ogg" && path.extname(source).toLowerCase() === ".ogg" && fs.statSync(source).size < 10000;
				const rate = mode === "converter" ? (complement || smallOgg ? 44100 : 22050) : Number(sourceInfo.audio.sample_rate),
					channels = mode === "converter" ? 1 : Math.min(2, sourceInfo.audio.channels || 2),
					bitrate = complement || smallOgg ? "64k" : "24k";
				const tags = loopTags(sourceInfo.tags);
				if (mode === "converter" && rate !== Number(sourceInfo.audio.sample_rate))
					for (const [key, value] of Object.entries(tags)) {
						if (!Number.isFinite(Number(value)) || Number(value) < 0) throw Error("Invalid loop metadata: " + source);
						tags[key] = String(Math.round((Number(value) * rate) / Number(sourceInfo.audio.sample_rate)));
					}
				const target = path.join(root, asset.path + "." + ext);
				if (!fs.existsSync(target)) continue;
				const candidate = path.join(scratch, "compressed-audio." + ext);
				const args = [
					"-v",
					"error",
					"-y",
					"-i",
					source,
					"-map",
					"0:a:0",
					"-vn",
					"-af",
					"asetpts=N/SR/TB",
					"-map_metadata",
					"0",
					"-ar",
					String(rate),
					"-ac",
					String(channels)
				];
				args.push(
					"-c:a",
					ext === "ogg" ? "libvorbis" : "aac",
					...(mode === "converter"
						? ["-b:a", bitrate, ...(ext === "aac" ? ["-f", "adts"] : [])]
						: ext === "ogg"
							? ["-q:a", quality]
							: ["-b:a", aacRate, "-f", "adts"])
				);
				if (ext === "ogg") for (const [key, value] of Object.entries(tags)) args.push("-metadata:s:a:0", key + "=" + value);
				args.push(candidate);
				let info;
				try {
					run("ffmpeg", args);
					info = validateAudio(candidate, sourceInfo, { rate, channels });
				} catch (error) {
					throw new Error(
						"Audio compression failed for " +
							asset.path +
							"." +
							ext +
							" (source: " +
							source +
							", level: " +
							level +
							"): " +
							error.message
					);
				}
				if (ext === "ogg")
					for (const [key, value] of Object.entries(tags)) {
						const actual = Object.entries(info.tags).find(([k]) => k.toLowerCase() === key.toLowerCase())?.[1];
						if (String(actual) !== String(value))
							throw Error(
								"Audio loop metadata changed: " + target + " (" + key + ": expected " + value + ", got " + actual + ")"
							);
					}
				const oldBytes = fs.statSync(target).size,
					newBytes = fs.statSync(candidate).size;
				attemptedFiles++;
				if (newBytes < oldBytes) {
					fs.copyFileSync(candidate, target);
					audio.push({
						path: asset.path + "." + ext,
						level,
						rate,
						channels,
						...(mode === "converter" ? { bitrate } : {}),
						beforeBytes: oldBytes,
						afterBytes: newBytes,
						sourceDurationSeconds: sourceInfo.decodedDuration,
						decodedDurationSeconds: info.decodedDuration
					});
				}
			}
		}
		passes.push({ level, attemptedFiles, beforeBytes: start, afterBytes: size() });
	}
	const afterBytes = size();
	return {
		mode,
		beforeBytes,
		afterImagesBytes,
		afterBytes,
		savedBytes: beforeBytes - afterBytes,
		imageMode:
			mode === "converter"
				? "Sharp PNG compressionLevel 9, quality 50; palette reduction (lossy), dimensions retained"
				: "lossless PNG; pixels, dimensions, transparency and metadata preserved",
		audioMode:
			mode === "lossless"
				? "No additional audio encoding"
				: mode === "converter"
					? "Converter-like: 24kbps/22050Hz/mono; small OGG or complements 64kbps/44100Hz/mono"
					: "Always try Vorbis q2/AAC 80kbps; if over budget: q0/64kbps, q-1/48kbps; lossy",
		images,
		audio,
		passes,
		largestFiles: files(root)
			.map(f => ({ path: path.relative(root, f).replace(/\\/g, "/"), bytes: fs.statSync(f).size }))
			.sort((a, b) => b.bytes - a.bytes)
			.slice(0, 10)
	};
}
module.exports = { optimizePng, optimizeConverterPng, compressAssets, probe, validateAudio, decodedDuration, chunk, unfilter };
