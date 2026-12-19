import * as effekseer from "@akashic-extension/effekseer-for-akashic-engine";
import { Graphics } from "../core/Graphics";

export interface BakedEffect {
	name: string;
	variant?: [number, number, number, number];
	units: number;
	frames: Array<{
		asset: string;
		sx: number;
		sy: number;
		w: number;
		h: number;
		x: number;
		y: number;
	} | null>;
}

/** Akashic assets and renderer adapter for MZ's Effekseer animations. */
export class EffectManager {
	static baked: Map<string, BakedEffect> = new Map();
	private static _variants: Map<string, BakedEffect[]> = new Map();
	static effectFps: number = 60;
	static deferRedraw: boolean = false;

	static _ready: boolean = false;
	static _error: Error = null;
	static _contexts: Map<effekseer.EffekseerContext, Set<any>> = new Map();
	static _destroyHandlers: Map<effekseer.EffekseerContext, { scene: g.Scene; callback: (state: string) => void }> = new Map<
		effekseer.EffekseerContext,
		{ scene: g.Scene; callback: (state: string) => void }
	>();
	static _preloads: Map<string, { context: effekseer.EffekseerContext; effect: any }> = new Map<
		string,
		{ context: effekseer.EffekseerContext; effect: any }
	>();
	static _preloadContext: effekseer.EffekseerContext = null;
	static _idlePlaybacks: {
		filename: string;
		context: effekseer.EffekseerContext;
		effect: any;
		scene: g.Scene;
	}[] = [];
	static _activePlaybacks: Set<effekseer.EffekseerContext> = new Set();
	static warmupEnabled: boolean = false;
	private static _warmup: string[] = [];

	// Trigger the first WebGL upload offscreen, one texture per intro tick.
	// No simulation, audio, random numbers or visible entities are involved.
	static warmNextSheet(): void {
		if (!this._warmup.length) return;
		const image = g.game.assets[this._warmup.shift()] as g.ImageAsset;
		const target = g.game.resourceFactory.createSurface(1, 1);
		try {
			const renderer = target.renderer();
			renderer.begin();
			try {
				renderer.drawImage(image.asSurface(), 0, 0, 1, 1, 0, 0);
			} finally {
				renderer.end();
			}
		} finally {
			target.destroy();
		}
	}

	static shouldSample(): boolean {
		return this.effectFps !== 30 || g.game.fps !== 60 || Graphics.frameCount % 2 === 0;
	}

	static acquirePlayback(filename: string): {
		context: effekseer.EffekseerContext;
		effect: any;
	} {
		const scene = g.game.scene();
		// Only one animation may drive a context's camera and update loop at a time.
		// Preloads can belong to the bootstrap scene, which stays alive under the game scene.
		const cached = this._preloads.get(filename);
		if (cached?.effect?.isLoaded && this._contexts.has(cached.context) && !this._activePlaybacks.has(cached.context)) {
			this._activePlaybacks.add(cached.context);
			return cached;
		}
		const index = this._idlePlaybacks.findIndex(entry => entry.filename === filename && entry.scene === scene);
		if (index >= 0) {
			const entry = this._idlePlaybacks.splice(index, 1)[0];
			this._activePlaybacks.add(entry.context);
			return entry;
		}
		const context = this.createContext();
		try {
			const effect = this.load(filename, context);
			this._activePlaybacks.add(context);
			return { context, effect };
		} catch (error) {
			this.release(context, null);
			throw error;
		}
	}

	static releasePlayback(filename: string, context: effekseer.EffekseerContext, effect: any): void {
		if (!this._activePlaybacks.delete(context)) return;
		if (!effect?.isLoaded || !this._contexts.has(context)) {
			this.release(context, effect);
			return;
		}
		context.stopAll();
		if (context === this._preloadContext) return;
		this._idlePlaybacks.push({
			filename,
			context,
			effect,
			scene: this._destroyHandlers.get(context).scene
		});
		// Bound native memory; concurrent animations never share a context.
		if (this._idlePlaybacks.length > 4) {
			const oldest = this._idlePlaybacks[0];
			this.release(oldest.context, oldest.effect);
		}
	}

	static bakedFor(animation: { effectName: string; speed: number; rotation: { x: number; y: number; z: number } }): BakedEffect {
		const { effectName, speed, rotation } = animation;
		const variants = this._variants.get(effectName);
		return (
			variants?.find(clip => {
				const [rate, x, y, z] = clip.variant;
				return speed === rate && rotation?.x === x && rotation.y === y && rotation.z === z;
			}) ?? this.baked.get(effectName)
		);
	}

	static initialize(done: () => void, warmSheets: boolean = this.warmupEnabled): void {
		this.baked.clear();
		this._variants.clear();
		this._warmup = [];
		const atlas = g.game.assets.baked_effects as g.TextAsset;
		if (atlas) {
			const clips = JSON.parse(atlas.data) as BakedEffect[];
			for (const clip of clips) {
				// Preserve name-based preloading and legacy clips without a variant.
				if (!this.baked.has(clip.name)) this.baked.set(clip.name, clip);
				if (clip.variant) {
					if (!this._variants.has(clip.name)) this._variants.set(clip.name, []);
					this._variants.get(clip.name).push(clip);
				}
			}
			if (warmSheets && rendererHasWebGL()) {
				const sheets = new Set<string>();
				clips.forEach(clip => clip.frames.forEach(frame => frame && sheets.add(frame.asset)));
				this._warmup = Array.from(sheets);
			}
			// MZ plugins check this flag before scheduling animation, sound and flash.
			Graphics.effekseer = { baked: true };
			done();
			return;
		}
		const wasm = g.game.assets.effekseer_wasm as g.BinaryAsset;
		if (!wasm) {
			done();
			return;
		}
		const ready = (): void => {
			this._ready = true;
			this.getPreloadContext();
			done();
		};
		// Canvas and the headless runner use the library's NullContext. They
		// still run the same timing, sound, flash and random seed logic.
		if (!rendererHasWebGL()) return ready();
		effekseer.initRuntimeWithWasmBinary(wasm.data, ready, () => {
			throw new Error("Effekseer WASM initialization failed");
		});
	}

	static createContext(): effekseer.EffekseerContext {
		if (!this._ready) throw new Error("Effekseer WASM is not initialized; include effekseer_wasm in game.json");
		const renderer = g.game.renderers[0] || ({} as g.Renderer);
		// The library supplies a NullContext for the authoritative headless runner.
		const context = effekseer.utils.createEffekseerContext(renderer);
		this._contexts.set(context, new Set());
		const scene = g.game.scene();
		const callback = (state: string): void => {
			if (state === "before-destroyed") this.release(context, this._contexts.get(context));
		};
		this._destroyHandlers.set(context, { scene, callback });
		scene.onStateChange.add(callback);
		return context;
	}
	private static getPreloadContext(): effekseer.EffekseerContext {
		if (!this._preloadContext) this._preloadContext = this.createContext();
		// MZ plugins also use Graphics.effekseer as a capability check. Expose a
		// real context, rather than leaving the API null after WASM initialization.
		Graphics.effekseer = this._preloadContext;
		return this._preloadContext;
	}

	static load(filename: string, context?: effekseer.EffekseerContext): any {
		if (!filename) return null;
		if (this.baked.has(filename)) return { isLoaded: true };
		if (!context) {
			if (!this._ready) return null;
			// MZ plugins call load(name) to preload. Native effects belong to a
			// context, so keep a private one rather than requiring a plugin change.
			const cached = this._preloads.get(filename);
			if (cached) return cached.effect;
			const preloadContext = this.getPreloadContext();
			const effect = this.load(filename, preloadContext);
			this._preloads.set(filename, { context: preloadContext, effect });
			return effect;
		}
		const asset = g.game.scene().asset.getBinary("/assets/effects/" + filename + ".efkefc");
		const effect = context.loadEffectBinaryAsset(asset, 1, undefined, (reason, resource) => {
			this._error = new Error("Effekseer resource load failed: " + resource + " (" + reason + ")");
		});
		if (!rendererHasWebGL()) (effect as any).isLoaded = true;
		if (effect) this._contexts.get(context).add(effect);
		return effect;
	}

	static render(renderer: g.Renderer, context: effekseer.EffekseerContext): void {
		effekseer.utils.renderEffekseer(renderer, context);
	}

	static release(context: effekseer.EffekseerContext, _effect: any): void {
		if (!this._contexts.has(context)) return;
		this._activePlaybacks.delete(context);
		this._idlePlaybacks = this._idlePlaybacks.filter(entry => entry.context !== context);
		const effects = this._contexts.get(context);
		this._contexts.delete(context);
		for (const [name, cached] of Array.from(this._preloads)) {
			if (cached.context === context) this._preloads.delete(name);
		}
		const handler = this._destroyHandlers.get(context);
		if (handler) handler.scene.onStateChange.remove(handler.callback);
		this._destroyHandlers.delete(context);
		context.stopAll();
		for (const ownedEffect of Array.from(effects)) context.releaseEffect(ownedEffect);
		effekseer.releaseContext(context);
		if (context === this._preloadContext) {
			this._preloadContext = null;
			Graphics.effekseer = null;
		}
	}

	static isReady(): boolean {
		this.checkErrors();
		return Array.from(this._contexts.values()).every(effects => Array.from(effects).every(effect => effect.isLoaded));
	}
	static checkErrors(): void {
		if (this._error) throw this._error;
	}
	static clear(): void {
		this._contexts.forEach((effects, context) => {
			if (context === this._preloadContext) {
				this._activePlaybacks.delete(context);
				context.stopAll();
				for (const effect of Array.from(effects)) context.releaseEffect(effect);
				effects.clear();
			} else this.release(context, null);
		});
		this._preloads.clear();
		this._error = null;
	}
}

function rendererHasWebGL(): boolean {
	return !!(g.game.renderers[0] as any)?._shared;
}
