// Akashic binds a framebuffer and commits pending vertices on every begin/end.
// Keep only the current WebGL target open during a synchronous scene update.
let batching = false;
let activeRenderer: g.Renderer | null = null;

export function flushDraws(): void {
	const renderer = activeRenderer;
	activeRenderer = null;
	if (renderer) renderer.end();
}

export function drawOn(renderer: g.Renderer, draw: (renderer: g.Renderer) => void): void {
	if (renderer !== activeRenderer) {
		flushDraws();
		renderer.begin();
		const webgl = renderer as any;
		if (batching && webgl._shared?._context && webgl._renderTarget?.texture) activeRenderer = renderer;
	}
	renderer.save();
	try {
		draw(renderer);
	} finally {
		renderer.restore();
		if (activeRenderer !== renderer) renderer.end();
	}
}

export function batchDraw(update: () => void): void {
	if (batching) return update();
	batching = true;
	try {
		update();
	} finally {
		batching = false;
		flushDraws();
	}
}

// Render repeated shapes at their original pixel size. Keep the offscreen
// surfaces local to each game and cap their total RGBA storage at 2 MiB.
const caches = new WeakMap<g.Game, Map<string, g.Surface>>();
export function drawShape(
	renderer: g.Renderer,
	x: number,
	y: number,
	radius: number,
	style: (string | number)[],
	paint: (r: g.Renderer, x: number, y: number, width: number, height: number) => void,
	width: number,
	height: number
): void {
	const webgl = renderer as any;
	const half = Math.ceil(radius) + 1;
	if (!webgl._shared?._context || !webgl._renderTarget?.texture || half > 256 || !Number.isInteger(x) || !Number.isInteger(y)) {
		drawOn(renderer, r => paint(r, x, y, width, height));
		return;
	}
	let cache = caches.get(g.game);
	if (!cache) {
		cache = new Map();
		caches.set(g.game, cache);
	}
	const key = JSON.stringify(style);
	let surface = cache.get(key);
	if (!surface) {
		flushDraws();
		const size = half * 2;
		let pixels = size * size;
		cache.forEach(entry => (pixels += entry.width * entry.height));
		while (cache.size >= 32 || pixels > 512 * 1024) {
			const oldest = cache.keys().next().value;
			const entry = cache.get(oldest);
			pixels -= entry.width * entry.height;
			cache.delete(oldest);
			entry.destroy();
		}
		surface = g.game.resourceFactory.createSurface(size, size);
		try {
			drawOn(surface.renderer(), r => paint(r, half, half, size, size));
		} catch (e) {
			flushDraws();
			surface.destroy();
			throw e;
		}
	} else cache.delete(key);
	cache.set(key, surface);
	drawOn(renderer, r => r.drawImage(surface, 0, 0, surface.width, surface.height, x - half, y - half));
}
