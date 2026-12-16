// Compare the logical contents of all three layers each tick, including retained pixels.
// Run via verify-dungeon-effekseer.cjs <output> --battle-replay on both packages.
const assert = require("node:assert/strict");
const digest = (value) =>
	require("node:crypto").createHash("sha256").update(JSON.stringify(value)).digest("hex");
module.exports = async function replay(scene, runner, errors) {
	const enemy = scene.run.current().enemies.find((e) => e.alive);
	scene.run.startBattle(enemy);
	for (let i = 0; i < 8; i++) await runner.step();
	const target = scene.enemies[0];
	await runner.advanceUntil(() => target.bitmap?.isReady() && target.bitmap.width > 0, 10000);
	const frames = [],
		layers = [];
	const counts = { clears: 0, drawImages: 0, fills: 0, tints: 0, allocations: 0, passes: 0 };
	for (const layer of [scene.hudSprite, scene.partyOverlaySprite, scene.feedbackSprite]) {
		const bitmap = layer.bitmap,
			renderer = bitmap.surface.renderer();
		bitmap.surface.renderer = () => renderer;
		for (const [method, key] of Object.entries({
			begin: "passes",
			drawImage: "drawImages",
			fillRect: "fills",
		})) {
			const original = renderer[method];
			renderer[method] = function (...args) {
				counts[key]++;
				return original.apply(this, args);
			};
		}
		const ops = [];
		layers.push(ops);
		for (const name of ["fillRect", "blt", "drawText"]) {
			const orig = bitmap[name];
			bitmap[name] = function (...args) {
				// Exclude recording calls. Only replayed operations change the layer.
				if (!this._hudCommands) {
					if (name === "blt") args = [args[0]._image?.id, ...args.slice(1)];
					ops.push([
						name,
						args,
						name === "blt" ? null : this.paintOpacity,
						...(name === "drawText"
							? [this.fontSize, this.textColor, this.outlineWidth, this.outlineColor]
							: []),
					]);
				}
				return orig.apply(this, arguments);
			};
		}
		const clear = bitmap.clearRect;
		bitmap.clearRect = function (...args) {
			ops.length = 0;
			counts.clears++;
			return clear.apply(this, args);
		};
	}
	const tint = target._executeTint,
		create = target._createTinter;
	target._executeTint = function (...args) {
		counts.tints++;
		return tint.apply(this, args);
	};
	const surfaces = new Set();
	target._createTinter = function (...args) {
		create.apply(this, args);
		surfaces.add(this._surface);
		counts.allocations = surfaces.size;
	};
	for (const layer of [scene.hudSprite, scene.partyOverlaySprite, scene.feedbackSprite])
		layer.bitmap._previousHud = null;
	scene.draw();
	for (const k of Object.keys(counts)) counts[k] = 0;
	const hits = scene.hits.length;
	for (let i = 0; i < 120; i++) {
		if (i % 20 === 0) scene.playStandardEffect("HitPhysical", target.x, target.y, target, 55);
		if (i % 6 === 0) scene.run.revision++;
		await runner.step();
		assert.ok(scene.run.battle);
		frames.push(
			digest([layers, scene.hits.map((h) => [h.id, h.enabled, h.x, h.y, h.w, h.h]), target.getBlendColor()]),
		);
	}
	console.log("command digest", digest(frames.join()));
	assert.deepEqual(errors, []);
	console.log("Battle replay", counts, "hit regions", hits, scene.hits.length);
};
