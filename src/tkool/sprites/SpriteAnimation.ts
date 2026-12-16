// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Sprite } from "../core/Sprite";
import { Utils } from "../core/Utils";
import { AudioManager } from "../managers/AudioManager";
import type { BakedEffect } from "../managers/EffectManager";
import { EffectManager } from "../managers/EffectManager";
import { Point } from "../PIXI/Point";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Animation extends Sprite {
	static _checker1: any;

	static _checker2: any;

	[key: string]: any;

	private _baked: BakedEffect;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this.initMembers();
	}

	initMembers(..._args: any[]): any {
		this._targets = [];
		this._animation = null;
		this._mirror = false;
		this._delay = 0;
		this._previous = null;
		this._effect = null;
		this._handle = null;
		this._playing = false;
		this._started = false;
		this._frameIndex = 0;
		this._maxTimingFrames = 0;
		this._flashColor = [0, 0, 0, 0];
		this._flashDuration = 0;
		this._viewportSize = 4096;
		this.z = 8;
	}

	destroy(options?: any, ..._args: any[]): any {
		Sprite.prototype.destroy.call(this, options);
		if (this._handle) {
			this._handle.stop();
		}
		if (this._effectContext) EffectManager.releasePlayback(this._animation.effectName, this._effectContext, this._effect);
		this._effectContext = null;
		this._effect = null;
		this._handle = null;
		this._playing = false;
		this._started = false;
	}

	setup(targets?: any, animation?: any, mirror?: any, delay?: any, previous?: any, ..._args: any[]): any {
		this._targets = targets;
		this._animation = animation;
		this._mirror = mirror;
		this._delay = delay;
		this._previous = previous;
		this._baked = EffectManager.baked.get(animation.effectName);
		const playback = animation.effectName && !this._baked ? EffectManager.acquirePlayback(animation.effectName) : null;
		this._effectContext = playback?.context || null;
		this._effect = playback?.effect || null;
		this._hasPlayback = !!(this._effectContext || this._baked);
		this._pendingFrames = 0;
		this._playing = true;
		const timings: any = animation.soundTimings.concat(animation.flashTimings);
		for (const timing of timings) {
			if (timing.frame > this._maxTimingFrames) {
				this._maxTimingFrames = timing.frame;
			}
		}
		// Keep gameplay timing identical in WebGL and the authoritative headless runner.
		this._effectDuration =
			Number.isFinite(animation.durationFrames) && animation.durationFrames > 0
				? Math.max(animation.durationFrames, this._maxTimingFrames + 1)
				: this._maxTimingFrames + 60;
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		if (this._delay > 0) {
			this._delay--;
		} else if (this._playing) {
			if (!this._started && this.canStart()) {
				if (this._baked) {
					// Keep the same random sequence as native playback.
					g.game.random.generate();
					this._started = true;
				} else if (this._effect) {
					if (this._effect.isLoaded) {
						this._handle = this._effectContext.play(this._effect, 0, 0, 0);
						if (this._handle) this._handle.setRandomSeed(Math.floor(g.game.random.generate() * 0x100000000));
						this._started = true;
					} else {
						EffectManager.checkErrors();
					}
				} else {
					this._started = true;
				}
			}
			if (this._started) {
				if (this._effectContext) this.updateParticles();
				this.updateMain();
				this.updateFlash();
			}
		}
	}

	canStart(..._args: any[]): any {
		if (this._previous && this.shouldWaitForPrevious()) {
			return !this._previous.isPlaying();
		} else {
			return true;
		}
	}

	shouldWaitForPrevious(..._args: any[]): any {
		// [Note] Older versions of Effekseer were very heavy on some mobile
		//   devices. We don't need this anymore.
		return false;
	}

	updateEffectGeometry(..._args: any[]): any {
		const scale: any = this._animation.scale / 100;
		const r: any = Math.PI / 180;
		const rx: any = this._animation.rotation.x * r;
		const ry: any = this._animation.rotation.y * r;
		const rz: any = this._animation.rotation.z * r;
		if (this._handle) {
			this._handle.setLocation(0, 0, 0);
			this._handle.setRotation(rx, ry, rz);
			this._handle.setScale(scale, scale, scale);
			this._handle.setSpeed(this._animation.speed / 100);
		}
	}

	updateMain(..._args: any[]): any {
		this.processSoundTimings();
		this.processFlashTimings();
		this._frameIndex++;
		this.checkEnd();
	}

	processSoundTimings(..._args: any[]): any {
		for (const timing of this._animation.soundTimings) {
			if (timing.frame === this._frameIndex) {
				AudioManager.playSe(timing.se);
			}
		}
	}

	processFlashTimings(..._args: any[]): any {
		for (const timing of this._animation.flashTimings) {
			if (timing.frame === this._frameIndex) {
				this._flashColor = Utils.cloneArray(timing.color);
				this._flashDuration = timing.duration;
				this._flashStart = timing.duration;
			}
		}
	}

	checkEnd(..._args: any[]): any {
		if (
			this._frameIndex > this._maxTimingFrames &&
			this._flashDuration === 0 &&
			(!this._hasPlayback || this._frameIndex >= this._effectDuration)
		) {
			this._playing = false;
		}
	}

	updateFlash(..._args: any[]): any {
		if (this._flashDuration > 0) {
			const d: any = this._flashDuration--;
			this._flashColor[3] *= (d - 1) / d;
			if (d !== this._flashStart && d > 1 && !EffectManager.shouldSample()) return;
			for (const target of this._targets) {
				target.setBlendColor(this._flashColor);
			}
		}
	}

	isPlaying(..._args: any[]): any {
		return this._playing;
	}

	setRotation(x?: any, y?: any, z?: any, ..._args: any[]): any {
		if (this._handle) {
			this._handle.setRotation(x, y, z);
		}
	}

	renderSelf(renderer: g.Renderer): boolean {
		if (this._baked && this._targets.length && this._frameIndex > 0) {
			const frame = this._baked.frames[Math.floor((this._frameIndex - 1) / 2)];
			if (!frame) return true;
			const pos = this.targetPosition();
			const units = this._viewportSize / (2 * (1 + (10 * this._viewportSize) / Graphics.height));
			const scale = (units * this._animation.scale) / (100 * this._baked.units);
			const sx = g.game.width / Graphics.width,
				sy = g.game.height / Graphics.height;
			const image = g.game.assets[frame.asset] as g.ImageAsset;
			renderer.save();
			// targetPosition already includes the plugin's layout scale.
			renderer.setTransform([
				sx * scale * (this._mirror ? -1 : 1),
				0,
				0,
				sy * scale,
				sx * (pos.x + this._animation.offsetX),
				sy * (pos.y + this._animation.offsetY)
			]);
			renderer.drawImage(image.asSurface(), frame.sx, frame.sy, frame.w, frame.h, frame.x, frame.y);
			renderer.restore();
			return true;
		}
		if (this._targets.length && this._handle && this._effectContext) {
			const pos = this.targetPosition();
			// Match MZ's 4096px viewport and perspective projection at camera z=10.
			const units = this._viewportSize / (2 * (1 + (10 * this._viewportSize) / Graphics.height));
			const context = this._effectContext;
			context.setProjectionOrthographic(Graphics.width / units, Graphics.height / units, 1, 1000);
			context.setCameraLookAt(0, 0, 10, 0, 0, 0, 0, 1, 0);
			const scale = this._animation.scale / 100;
			this._handle.setScale(this._mirror ? -scale : scale, scale, scale);
			this._handle.setLocation(
				(pos.x + this._animation.offsetX - Graphics.width / 2) / units,
				-(pos.y + this._animation.offsetY - Graphics.height / 2) / units,
				0
			);
			EffectManager.render(renderer, context);
		}
		return true;
	}

	targetPosition(): Point {
		if (this._animation.displayType === 2) return new Point(Graphics.width / 2, Graphics.height / 2);
		const pos = new Point();
		for (const target of this._targets) {
			const local = new Point(0, this._animation.alignBottom ? 0 : -target.height / 2);
			const point = target.worldTransform.apply(local);
			pos.x += point.x;
			pos.y += point.y;
		}
		pos.x /= this._targets.length;
		pos.y /= this._targets.length;
		return pos;
	}

	private updateParticles(): void {
		this._pendingFrames += 60 / g.game.fps;
		if (this._frameIndex > 0 && this._frameIndex + 1 < this._effectDuration && !EffectManager.shouldSample()) {
			EffectManager.deferRedraw = true;
			return;
		}
		this._effectContext.update(this._pendingFrames);
		this._pendingFrames = 0;
		if (this._handle?.exists) {
			this.updateEffectGeometry();
		} else {
			// Native particles can expire before later sounds, flashes or the gameplay wait.
			EffectManager.releasePlayback(this._animation.effectName, this._effectContext, this._effect);
			this._effectContext = this._effect = this._handle = null;
		}
	}
}
Sprite_Animation._checker1 = null;
Sprite_Animation._checker2 = null;
