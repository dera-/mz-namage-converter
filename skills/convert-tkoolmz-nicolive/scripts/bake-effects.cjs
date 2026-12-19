// Render the project's own Effekseer files once during conversion, offline.
const fs = require("node:fs"),
	path = require("node:path"),
	cp = require("node:child_process");

async function capture(input) {
	const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
	const images = new Map();
	for (const [key, data] of Object.entries(input.textures)) {
		const img = new Image();
		img.src = "data:image/png;base64," + data;
		await img.decode();
		images.set(key, img);
	}
	window.g = {
		PathUtil: { resolvePath: (base, p) => new URL(p, "https://local.invalid/" + base).pathname.slice(1) },
		game: {
			asset: { pathOf: (id) => id },
			scene: () => ({
				asset: {
					getImage: (key) => {
						if (!images.has(key)) throw Error("Missing texture " + key);
						return { data: images.get(key) };
					},
				},
			}),
		},
	};
	const api = module.exports;
	await new Promise((ok, err) => api.initRuntimeWithWasmBinary(bytes(input.wasm), ok, err));
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 256;
	const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true, premultipliedAlpha: false });
	if (!gl) throw Error("WebGL unavailable for effect capture");
	const ctx = api.createContext();
	ctx.init(gl);
	gl.enable(gl.DEPTH_TEST);
	const sheets = [];
	for (const item of input.items) {
		const effect = ctx.loadEffectBinaryAsset({ id: item.name + ".efkefc", data: bytes(item.data) }, 1);
		if (!effect.isLoaded) throw Error("Cannot load " + item.name);
		for (let units = 7; units >= 1; units--) {
			const frames = [];
			const handle = ctx.play(effect, 0, 0, 0);
			handle.setRandomSeed(12345);
			const size = 256,
				pixels = new Uint8Array(size * size * 4);
			const output = document.createElement("canvas");
			output.width = output.height = size;
			const paint = output.getContext("2d"),
				image = paint.createImageData(size, size);

			ctx.setProjectionOrthographic(size / units, size / units, 1, 1000);
			ctx.setCameraLookAt(0, 0, 10, 0, 0, 0, 0, 1, 0);
			for (let tick = 0; tick < item.duration; tick++) {
				ctx.update(1);
				if (!handle.exists) break;
				handle.setSpeed(item.speed / 100);
				handle.setRotation(...item.rotation.map((v) => (v * Math.PI) / 180));
				if (tick % 2) continue;
				gl.clearColor(0, 0, 0, 0);
				gl.depthMask(true);
				gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
				ctx.draw();
				gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
				let left = size,
					top = size,
					right = -1,
					bottom = -1;
				for (let y = 0; y < size; y++)
					for (let x = 0; x < size; x++) {
						const i = ((size - y - 1) * size + x) * 4,
							j = (y * size + x) * 4;
						// Approximate additive light as straight-alpha RGBA for ordinary sprite drawing.
						const a = Math.max(pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]);
						image.data[j + 3] = a;
						for (let c = 0; c < 3; c++) image.data[j + c] = a ? (pixels[i + c] * 255) / a : 0;
						if (a > 3) {
							left = Math.min(left, x);
							right = Math.max(right, x);
							top = Math.min(top, y);
							bottom = Math.max(bottom, y);
						}
					}
				if (right < 0) {
					frames.push(null);
					continue;
				}
				paint.putImageData(image, 0, 0);
				const tile = document.createElement("canvas");
				tile.width = right - left + 1;
				tile.height = bottom - top + 1;
				tile.getContext("2d").drawImage(output, -left, -top);
				frames.push({
					x: left - size / 2,
					y: top - size / 2,
					w: tile.width,
					h: tile.height,
					png: tile.toDataURL().split(",")[1],
				});
			}
			ctx.stopAll();
			ctx.update(1);
			// Retry with a wider camera if a visible pixel hits the edge.
			if (
				units > 1 &&
				frames.some((f) => f && (f.x === -128 || f.y === -128 || f.x + f.w === 128 || f.y + f.h === 128))
			)
				continue;
			ctx.releaseEffect(effect);
			if (!frames.some(Boolean)) throw Error("No visible frames for " + item.name);
			sheets.push({ name: item.name, variant: item.variant, units, frames });
			break;
		}
	}
	return sheets;
}

function executable(file) {
	try {
		fs.accessSync(file, fs.constants.X_OK);
		return fs.statSync(file).isFile();
	} catch {
		return false;
	}
}

// Playwright installs Chromium outside PATH. WSL needs a Linux browser to reach
// the local capture server and read the temporary Linux profile directory.
function playwrightBrowser(cache) {
	if (!fs.existsSync(cache)) return;
	const builds = fs
		.readdirSync(cache)
		.filter((name) => /^chromium(_headless_shell)?-\d+$/.test(name))
		.sort((a, b) => Number(b.split("-")[1]) - Number(a.split("-")[1]));
	for (const build of builds) {
		const paths = build.startsWith("chromium_headless_shell-")
			? ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux/headless_shell"]
			: ["chrome-linux64/chrome", "chrome-linux/chrome"];
		for (const relative of paths) {
			const file = path.join(cache, build, relative);
			if (executable(file)) return file;
		}
	}
}

function findBrowser() {
	if (process.env.EFFECT_BROWSER) return process.env.EFFECT_BROWSER;
	const installed =
		process.platform === "win32"
			? [
					"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
					"C:/Program Files/Google/Chrome/Application/chrome.exe",
				]
			: [
					"/usr/bin/chromium",
					"/usr/bin/google-chrome",
					"/usr/bin/chromium-browser",
					"/usr/bin/microsoft-edge",
				];
	const browser = installed.find(executable);
	if (browser || process.platform !== "linux") return browser;
	const cache = process.env.XDG_CACHE_HOME || path.join(require("node:os").homedir(), ".cache");
	const custom = process.env.PLAYWRIGHT_BROWSERS_PATH;
	return (
		(custom && custom !== "0" && playwrightBrowser(custom)) ||
		playwrightBrowser(path.join(cache, "ms-playwright"))
	);
}

// Scale and placement are applied by the sprite. Only playback speed and
// rotation change the captured frames. Keep the original single-clip format.
function groupAnimations(name, matches) {
	const groups = new Map();
	for (const animation of matches) {
		const { speed, rotation: { x, y, z } } = animation;
		const key = JSON.stringify([speed, x, y, z]);
		const last = Math.max(0, ...animation.soundTimings.concat(animation.flashTimings).map(t => t.frame));
		const duration = animation.durationFrames > 0 ? Math.max(last + 1, animation.durationFrames) : last + 60;
		if (!Number.isFinite(duration) || duration > 6000)
			throw Error("Invalid or excessive animation duration for " + name);
		const group = groups.get(key);
		if (group) group.duration = Math.max(group.duration, duration);
		else groups.set(key, { rotation: [x, y, z], speed, duration });
	}
	if (groups.size > 1) {
		for (const group of groups.values()) group.variant = [group.speed, ...group.rotation];
	}
	return [...groups.values()];
}

async function render(state, scratch) {
	const exe = findBrowser();
	if (!exe)
		throw Error(
			"--bake-effects requires Chromium or Edge. Install Chromium (npx playwright install chromium) or set EFFECT_BROWSER to its executable path.",
		);
	console.error("Baking effects with " + exe);
	const b64 = (f) => fs.readFileSync(f).toString("base64");
	const input = { wasm: b64(state.wasmPath), textures: {}, items: [] };
	const root = path.join(state.input, "effects");
	const anims = JSON.parse(
		fs.readFileSync(path.join(state.input, "data/Animations.json"), "utf8").replace(/^\uFEFF/, ""),
	);
	for (const file of state.effectFiles) {
		const rel = path.relative(root, file).split(path.sep).join("/");
		if (rel.endsWith(".png")) input.textures[rel] = b64(file);
		else if (rel.endsWith(".efkefc")) {
			const name = rel.slice(0, -7),
				matches = anims.filter((a) => a && a.effectName === name);
			if (!matches.length) continue;
			const data = b64(file);
			for (const group of groupAnimations(name, matches)) input.items.push({ name, ...group, data });
		} else throw Error("Unsupported baked effect resource " + rel);
	}
	if (!input.items.length) throw Error("No Effekseer animations to bake");
	const script = fs.readFileSync(path.join(path.dirname(state.wasmPath), "effekseer.js"), "utf8");
	const token = require("node:crypto").randomUUID();
	const server = require("node:http").createServer();
	await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
	const url = "http://127.0.0.1:" + server.address().port + "/" + token;
	const page =
		'<!doctype html><body><script>var module={exports:{}};function send(v){fetch(location.href,{method:"POST",body:JSON.stringify(v)})}function fail(e){send({error:e?.stack||String(e)})}window.onerror=fail;\n' +
		script +
		"\n(" +
		capture +
		")(" +
		JSON.stringify(input).replace(/</g, "\\u003c") +
		").then(send).catch(fail);</script>";
	let child, timer;
	try {
		return await new Promise((resolve, reject) => {
			timer = setTimeout(() => reject(Error("Effect capture timed out")), 120000);
			server.on("request", (req, res) => {
				if (req.url !== "/" + token) {
					res.writeHead(404).end();
					return;
				}
				if (req.method === "GET") {
					res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(page);
					return;
				}
				let body = "";
				req.setEncoding("utf8");
				req.on("data", (c) => {
					body += c;
					if (body.length > 128 * 1024 * 1024) req.destroy();
				});
				req.on("end", () => {
					res.end();
					try {
						const value = JSON.parse(body);
						if (value.error) throw Error(value.error);
						resolve(value);
					} catch (e) {
						reject(e);
					}
				});
			});
			child = cp.spawn(
				exe,
				[
					"--headless",
					"--no-first-run",
					"--disable-background-networking",
					"--disable-extensions",
					"--user-data-dir=" + path.join(scratch, "profile"),
					"--use-angle=swiftshader",
					"--enable-unsafe-swiftshader",
					url,
				],
				{ stdio: "ignore", windowsHide: true },
			);
			child.once("error", reject);
			child.once("exit", (code) => reject(Error("Browser exited before effect capture: " + code)));
		});
	} finally {
		clearTimeout(timer);
		server.close();
		server.closeAllConnections();
		if (child) child.kill();
	}
}
async function bake(state, scratch, put, add) {
	const sharp = require("node:module").createRequire(path.join(state.runtime, "package.json"))("sharp");
	const effects = await render(state, scratch);
	// Height-sorted rows with one transparent pixel on each side prevent texture bleeding.
	const tiles = effects.flatMap((e) => e.frames.filter(Boolean)).sort((a, b) => b.h - a.h);
	let x = 1,
		y = 1,
		row = 0,
		parts = [],
		count = 0,
		bytes = 0;
	async function flush() {
		const id = "baked_effect_" + count++,
			file = "assets/" + id + ".png";
		const width = 1024,
			height = y + row + 1;
		const data = await sharp({ create: { width, height, channels: 4, background: "#00000000" } })
			.composite(parts)
			.png()
			.toBuffer();
		put(file, data);
		add(id, { type: "image", path: file, width, height, global: true });
		bytes += width * height * 4;
		x = y = 1;
		row = 0;
		parts = [];
	}
	for (const tile of tiles) {
		if (x + tile.w + 1 > 1024) {
			x = 1;
			y += row + 2;
			row = 0;
		}
		if (y + tile.h + 1 > 1024) await flush();
		parts.push({ input: Buffer.from(tile.png, "base64"), left: x, top: y });
		delete tile.png;
		tile.asset = "baked_effect_" + count;
		tile.sx = x;
		tile.sy = y;
		x += tile.w + 2;
		row = Math.max(row, tile.h);
	}
	if (parts.length) await flush();
	put("text/BakedEffects.json", JSON.stringify(effects));
	add("baked_effects", { type: "text", path: "text/BakedEffects.json", global: true });
	state.report.bakedEffects = {
		effects: effects.length,
		tiles: tiles.length,
		sheets: count,
		rgbaBytes: bytes,
	};
}
module.exports = { render, bake, playwrightBrowser, groupAnimations };
