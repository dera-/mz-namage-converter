/** Small path adapter for renderers without a native Canvas2D context. */
export class BitmapContext {
	strokeStyle: string = "black";
	lineWidth: number = 1;
	globalAlpha: number = 1;
	private stack: any[] = [];
	private paths: { x: number; y: number }[][] = [];
	private surface: () => g.Surface;
	constructor(surface: () => g.Surface) {
		this.surface = surface;
	}
	save(): void {
		this.stack.push([this.strokeStyle, this.lineWidth, this.globalAlpha]);
	}
	restore(): void {
		if (this.stack.length) [this.strokeStyle, this.lineWidth, this.globalAlpha] = this.stack.pop();
	}
	beginPath(): void {
		this.paths = [];
	}
	arc(x: number, y: number, radius: number, start: number, end: number, anticlockwise: boolean = false): void {
		if (radius < 0) throw new Error("Negative arc radius");
		const full = Math.PI * 2;
		let sweep = end - start;
		if (!anticlockwise) sweep = sweep >= full ? full : ((sweep % full) + full) % full;
		else sweep = -sweep >= full ? -full : -(((-sweep % full) + full) % full);
		const steps = Math.max(1, Math.ceil((Math.abs(sweep) * Math.max(radius, 1)) / 2));
		const points = [];
		for (let i = 0; i <= steps; i++) {
			const angle = start + (sweep * i) / steps;
			points.push({ x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius });
		}
		this.paths.push(points);
	}
	stroke(): void {
		const renderer = this.surface().renderer();
		renderer.begin();
		renderer.save();
		try {
			renderer.opacity(this.globalAlpha);
			for (const points of this.paths)
				for (let i = 1; i < points.length; i++) {
					const a = points[i - 1],
						b = points[i],
						dx = b.x - a.x,
						dy = b.y - a.y,
						length = Math.sqrt(dx * dx + dy * dy);
					if (!length) continue;
					renderer.save();
					try {
						renderer.transform([dx / length, dy / length, -dy / length, dx / length, a.x, a.y]);
						renderer.fillRect(0, -this.lineWidth / 2, length, this.lineWidth, this.strokeStyle);
					} finally {
						renderer.restore();
					}
				}
		} finally {
			renderer.restore();
			renderer.end();
		}
	}
}
