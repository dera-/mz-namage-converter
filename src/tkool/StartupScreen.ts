/** Keep an asset-free loading view visible until the first playable scene. */
export class StartupScreen {
	static preload: string[] = [];
	static active: boolean = false;
	private static views: Map<g.Scene, g.E> = new Map();

	static begin(scene: g.Scene): void {
		this.active = true;
		if (this.preload.length) {
			scene.onLoad.addOnce(() => {
				scene.requestAssets(this.preload, () => {
					// The regular ImageManager readiness check remains authoritative.
				});
			});
		}
		this.show(scene);
	}

	static show(scene: g.Scene): void {
		if (!this.active) return;
		let view = this.views.get(scene);
		if (!view) {
			view = new g.E({ scene, width: g.game.width, height: g.game.height });
			view.renderSelf = (renderer: g.Renderer): boolean => {
				const width = g.game.width,
					height = g.game.height;
				const barWidth = Math.min(width, Math.max(100, width / 2));
				renderer.fillRect(0, 0, width, height, "#333333");
				renderer.fillRect((width - barWidth) / 2, (height - 5) / 2, barWidth, 5, "white");
				return false;
			};
			// WASM/texture initialization can change the shared renderer even when
			// no game entity changes. Redraw the cover throughout this interval.
			view.onUpdate.add(() => view.modified());
			this.views.set(scene, view);
			scene.onStateChange.add(state => {
				if (state === "before-destroyed") this.views.delete(scene);
			});
		}
		// Scene start/update may have appended game entities since the last tick.
		scene.append(view);
	}

	static finish(): void {
		this.active = false;
		this.views.forEach(view => {
			if (!view.destroyed()) view.destroy();
		});
		this.views.clear();
	}
}
