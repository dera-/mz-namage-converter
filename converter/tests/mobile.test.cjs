const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const sharp = require("sharp");
const { packUi } = require("../../skills/convert-tkoolmz-nicolive/scripts/mobile-ui.cjs");

async function testAtlas(root) {
	const assets = {};
	const originals = {};
	fs.mkdirSync(path.join(root, "assets/img/buttons"), { recursive: true });
	for (const [id, color] of [
		["red", "#ff000080"],
		["green", "#00ff00ff"],
		["blue", "#0000ff00"]
	]) {
		const file = "assets/img/buttons/" + id + ".png";
		assets[id] = { type: "image", path: file, width: 32, height: 32 };
		const image = sharp({ create: { width: 32, height: 32, channels: 4, background: color } });
		originals[id] = await image.raw().toBuffer();
		await image.png().toFile(path.join(root, file));
	}
	const { packed, regions } = await packUi(root, assets, sharp, "img/buttons/");
	assert.equal(packed, 3);
	assert.deepEqual(Object.keys(assets), ["mobile_ui"]);
	for (const { sheet, id, x, y, width, height } of Object.values(regions)) {
		const image = sharp(path.join(root, assets[sheet].path));
		assert.deepEqual(await image.extract({ left: x, top: y, width, height }).raw().toBuffer(), originals[id]);
	}
	return regions;
}

function testRuntime(regions) {
	require("../../build/run-mz-tests.cjs");
	const { Bitmap, EffectManager } = require("../../src/tkool/index.ts");
	assert.equal(Bitmap.mobileRegions, null);
	Bitmap.mobileRegions = regions;
	const url = "img/buttons/green.png";
	const icon = Bitmap.load(url);
	assert.equal(icon.width, 32);
	assert.equal(icon._image.id, "green");
	const dest = new Bitmap(64, 64);
	const calls = [];
	const renderer = dest._surface.renderer();
	const draw = renderer.drawImage;
	try {
		renderer.drawImage = (...args) => calls.push(args);
		dest.blt(icon, 2, 3, 16, 12, 0, 0);
		assert.deepEqual(calls[0].slice(1, 5), [regions[url].x + 2, regions[url].y + 3, 16, 12]);
		assert.equal(icon._surface.width, 32);
		assert.equal(icon._surface.height, 32);
		assert.equal(calls.length, 2);
		g.game.renderers = [{ _shared: {} }];
		g.game.assets.baked_effects = {
			data: JSON.stringify([{ name: "hit", frames: [{ asset: "a" }, null, { asset: "a" }, { asset: "b" }] }])
		};
		g.game.assets.a = g.game.assets.b = { asSurface: () => icon._surface };
		EffectManager.initialize(() => {}, true);
		EffectManager.warmNextSheet();
		assert.equal(calls.length, 3);
		EffectManager.warmNextSheet();
		EffectManager.warmNextSheet();
		assert.equal(calls.length, 4);
		const animation = { effectName: "hit", speed: 100, rotation: { x: 0, y: 0, z: 30 } };
		const legacy = g.game.assets.baked_effects.data;
		assert.equal(EffectManager.bakedFor(animation), EffectManager.baked.get("hit"));
		g.game.assets.baked_effects.data = JSON.stringify([
			{ name: "hit", variant: [100, 0, 0, 0], frames: [{ asset: "a" }] },
			{ name: "hit", variant: [100, 0, 0, 30], frames: [{ asset: "b" }] },
			{ name: "hit", variant: [50, 0, 0, 30], frames: [{ asset: "a" }] }
		]);
		EffectManager.initialize(() => {}, true);
		assert.equal(EffectManager.bakedFor(animation).frames[0].asset, "b");
		assert.equal(EffectManager.bakedFor({ ...animation, speed: 50 }).frames[0].asset, "a");
		assert.ok(EffectManager.load("hit").isLoaded);
		EffectManager.warmNextSheet();
		EffectManager.warmNextSheet();
		assert.equal(calls.length, 6);
		g.game.assets.baked_effects.data = legacy;
		EffectManager.initialize(() => {}, false);
		assert.equal(EffectManager.bakedFor(animation).variant, undefined);
	} finally {
		renderer.drawImage = draw;
	}
}

const root = fs.mkdtempSync(path.join(os.tmpdir(), "mobile-ui-"));
testAtlas(root)
	.then(testRuntime)
	.finally(() => fs.rmSync(root, { recursive: true, force: true }));
