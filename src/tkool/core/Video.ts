interface MovieClip {
	width: number;
	height: number;
	fps: number;
	duration: number;
	frameCount: number;
	columns: number;
	framesPerSheet: number;
	sheets: string[];
	audioId?: string;
}

/** Converted movie playback without DOM video APIs, shared by browser and headless. */
export class Video {
	static _playing: boolean = false;
	static _finish: (() => void) | null = null;

	static play(src: string): void {
		this.stop();
		const name = src.replace(/^movies\//, "").replace(/\.(webm|mp4)$/i, "");
		const metadata = g.game.assets.movie_clips as g.TextAsset;
		const clip: MovieClip = metadata && JSON.parse(metadata.data)[name];
		if (!clip) throw new Error("Converted movie asset is missing: " + name);
		const scene = g.game.scene();
		const background = new g.FilledRect({ scene, width: g.game.width, height: g.game.height, cssColor: "black" });
		const scale = Math.min(g.game.width / clip.width, g.game.height / clip.height);
		const sprite = new g.Sprite({
			scene,
			src: g.game.assets[clip.sheets[0]] as g.ImageAsset,
			srcWidth: clip.width,
			srcHeight: clip.height,
			width: clip.width,
			height: clip.height,
			scaleX: scale,
			scaleY: scale,
			x: (g.game.width - clip.width * scale) / 2,
			y: (g.game.height - clip.height * scale) / 2
		});
		scene.append(background);
		scene.append(sprite);
		const player = clip.audioId ? (g.game.assets[clip.audioId] as g.AudioAsset).play() : null;
		let ticks = 0;
		this._playing = true;
		const update = (): void => {
			const elapsed = ++ticks / g.game.fps;
			if (elapsed >= clip.duration) {
				this.stop();
				return;
			}
			const frame = Math.min(Math.floor(elapsed * clip.fps), clip.frameCount - 1);
			const sheet = Math.floor(frame / clip.framesPerSheet),
				index = frame % clip.framesPerSheet;
			sprite.src = g.game.assets[clip.sheets[sheet]] as g.ImageAsset;
			sprite.srcX = (index % clip.columns) * clip.width;
			sprite.srcY = Math.floor(index / clip.columns) * clip.height;
			sprite.invalidate();
		};
		const stateChanged = (state: string): void => {
			if (state === "before-destroyed") this.stop();
		};
		this._finish = (): void => {
			scene.onUpdate.remove(update);
			scene.onStateChange.remove(stateChanged);
			if (player) player.stop();
			if (!sprite.destroyed()) sprite.destroy();
			if (!background.destroyed()) background.destroy();
		};
		scene.onUpdate.add(update);
		scene.onStateChange.add(stateChanged);
	}

	static stop(): void {
		const finish = this._finish;
		this._finish = null;
		this._playing = false;
		if (finish) finish();
	}
	static isPlaying(): boolean {
		return this._playing;
	}
}
