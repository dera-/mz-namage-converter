const fs = require("node:fs");
const path = require("node:path");

// Leave large, animated and unusual images on their original loading path.
async function packUi(root, assets, sharp, directory) {
	const entries = Object.entries(assets).filter(
		([, a]) => a.type === "image" && a.path.startsWith("assets/" + directory) && !a.global && a.width <= 1022 && a.height <= 1022
	);
	entries.sort((a, b) => b[1].height - a[1].height || b[1].width - a[1].width);
	const regions = {};
	const sheetId = "mobile_ui";
	const sheetPath = "assets/mobile_ui.png";
	if (assets[sheetId] || fs.existsSync(path.join(root, sheetPath))) throw new Error("Mobile atlas already exists");
	const skyline = new Uint16Array(1024);
	const packed = [];
	let width = 0,
		height = 0,
		area = 0;
	for (const [id, asset] of entries) {
		const { width: w, height: h } = asset;
		const file = path.join(root, asset.path);
		const metadata = await sharp(file).metadata();
		if ((metadata.pages || 1) !== 1 || metadata.depth !== "uchar" || metadata.hasProfile) continue;
		let left = 0,
			top = 1024;
		for (let x = 0; x + w + 2 <= skyline.length; x++) {
			if (x && skyline[x] >= skyline[x - 1]) continue;
			const y = Math.max(...skyline.subarray(x, x + w + 2));
			if (y < top) {
				left = x;
				top = y;
			}
		}
		if (top + h + 2 > 1024) continue;
		skyline.fill(top + h + 2, left, left + w + 2);
		width = Math.max(width, left + w + 2);
		height = Math.max(height, top + h + 2);
		area += w * h;
		packed.push({ id, file });
		regions[asset.path.slice("assets/".length)] = { id, sheet: sheetId, x: left + 1, y: top + 1, width: w, height: h };
	}
	// Bound both unused texture space and the extra transfer cost of a truecolour sheet.
	if (packed.length < 2 || area < width * height * 0.7) return { packed: 0 };
	const pixels = Buffer.alloc(width * height * 4);
	let originalBytes = 0;
	for (const { id, file } of packed) {
		const rect = regions[assets[id].path.slice("assets/".length)];
		originalBytes += fs.statSync(file).size;
		const raw = await sharp(file).ensureAlpha().raw().toBuffer();
		const stride = rect.width * 4;
		// Extrude a pixel on every edge so linear filtering cannot sample adjacent icons.
		for (let row = -1; row <= rect.height; row++) {
			const src = Math.min(rect.height - 1, Math.max(0, row)) * stride;
			const dest = ((rect.y + row) * width + rect.x) * 4;
			raw.copy(pixels, dest, src, src + stride);
			pixels.copy(pixels, dest - 4, dest, dest + 4);
			pixels.copy(pixels, dest + stride, dest + stride - 4, dest + stride);
		}
	}
	const png = await sharp(pixels, { raw: { width, height, channels: 4 } })
		.png({ compressionLevel: 9 })
		.toBuffer();
	if (png.length > originalBytes + 128 * 1024) return { packed: 0 };
	fs.writeFileSync(path.join(root, sheetPath), png);
	assets[sheetId] = { type: "image", path: sheetPath, width, height };
	for (const { id, file } of packed) {
		delete assets[id];
		fs.unlinkSync(file);
	}
	return { regions, packed: packed.length, originalBytes, sheetBytes: png.length, width, height };
}
module.exports = { packUi };
