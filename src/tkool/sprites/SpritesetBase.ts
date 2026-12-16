// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { ScreenSprite } from "../core/ScreenSprite";
import { Sprite } from "../core/Sprite";
import { ToneSprite } from "../core/ToneSprite";
import { Utils } from "../core/Utils";
import { $gameScreen } from "../managers/globals";
import { $gameTemp } from "../managers/globals";
import { $dataAnimations } from "../managers/globals";
import type { Filter } from "../PIXI/filters";
import { Sprite_Animation } from "./SpriteAnimation";
import { Sprite_AnimationMV } from "./SpriteAnimationMV";
import { Sprite_Picture } from "./SpritePicture";
import { Sprite_Timer } from "./SpriteTimer";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Spriteset_Base extends Sprite {
	[key: string]: any;

	_baseSprite: Sprite;

	_toneFilter: Filter;

	_tone: number[];

	_blackScreen: ScreenSprite;

	_toneSprite: ToneSprite;

	_pictureContainer: Sprite;

	_timerSprite: Sprite_Timer;

	_flashSprite: ScreenSprite;

	_fadeSprite: ScreenSprite;

	constructor(...args: any[]) {
		super(...args);
	}

	createToneChanger(..._args: any[]) {
		if (Graphics.isWebGL()) {
			this.createWebGLToneChanger();
		} else {
			this.createCanvasToneChanger();
		}
	}

	createWebGLToneChanger(..._args: any[]) {
		// const margin = 48;
		// const width = Graphics.width + margin * 2;
		// const height = Graphics.height + margin * 2;
		// this._toneFilter = new ToneFilter();
		// this._baseSprite.filters = [this._toneFilter];
		// this._baseSprite.filterArea = new Rectangle(-margin, -margin, width, height);
	}

	createCanvasToneChanger(..._args: any[]) {
		this._toneSprite = new ToneSprite();
		this.addChild(this._toneSprite);
	}

	createScreenSprites(..._args: any[]) {
		this._flashSprite = new ScreenSprite();
		this._fadeSprite = new ScreenSprite();
		this.addChild(this._flashSprite);
		this.addChild(this._fadeSprite);
	}

	updateScreenSprites(..._args: any[]) {
		const color: any = $gameScreen.flashColor();
		this._flashSprite.setColor(color[0], color[1], color[2]);
		this._flashSprite.opacity = color[3];
		this._fadeSprite.opacity = 255 - $gameScreen.brightness();
	}

	updateToneChanger(..._args: any[]) {
		const tone: any = $gameScreen.tone();
		if (!Utils.equals(this._tone, tone)) {
			this._tone = Utils.cloneArray(tone);
			if (Graphics.isWebGL()) {
				this.updateWebGLToneChanger();
			} else {
				this.updateCanvasToneChanger();
			}
		}
	}

	updateWebGLToneChanger(..._args: any[]) {
		// const tone = this._tone;
		// this._toneFilter.reset();
		// this._toneFilter.adjustTone(tone[0], tone[1], tone[2]);
		// this._toneFilter.adjustSaturation(-tone[3]);
	}

	updateCanvasToneChanger(..._args: any[]) {
		const tone: any = this._tone;
		this._toneSprite.setTone(tone[0], tone[1], tone[2], tone[3]);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this.setFrame(0, 0, Graphics.width, Graphics.height);
		this.loadSystemImages();
		this.createLowerLayer();
		this.createUpperLayer();
		this._animationSprites = [];
	}

	destroy(options?: any, ..._args: any[]): any {
		this.removeAllAnimations();
		Sprite.prototype.destroy.call(this, options);
	}

	loadSystemImages(..._args: any[]): any {
		//
	}

	createLowerLayer(..._args: any[]): any {
		this.createBaseSprite();
		this.createBaseFilters();
	}

	createUpperLayer(..._args: any[]): any {
		this.createPictures();
		this.createTimer();
		this.createOverallFilters();
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		this.updateBaseFilters();
		this.updateOverallFilters();
		this.updatePosition();
		this.updateAnimations();
	}

	createBaseSprite(..._args: any[]): any {
		this._baseSprite = new Sprite();
		this._blackScreen = new ScreenSprite();
		this._blackScreen.opacity = 255;
		this.addChild(this._baseSprite);
		this._baseSprite.addChild(this._blackScreen);
	}

	createBaseFilters(..._args: any[]): any {
		this._tone = [0, 0, 0, 0];
		this.createToneChanger();
	}

	createPictures(..._args: any[]): any {
		const rect: any = this.pictureContainerRect();
		this._pictureContainer = new Sprite();
		this._pictureContainer.setFrame(rect.x, rect.y, rect.width, rect.height);
		for (let i: any = 1; i <= $gameScreen.maxPictures(); i++) {
			this._pictureContainer.addChild(new Sprite_Picture(i));
		}
		this.addChild(this._pictureContainer);
	}

	pictureContainerRect(..._args: any[]): any {
		return new Rectangle(0, 0, Graphics.width, Graphics.height);
	}

	createTimer(..._args: any[]): any {
		this._timerSprite = new Sprite_Timer();
		this.addChild(this._timerSprite);
	}

	createOverallFilters(..._args: any[]): any {
		this.createScreenSprites();
	}

	updateBaseFilters(..._args: any[]): any {
		this.updateToneChanger();
	}

	updateOverallFilters(..._args: any[]): any {
		this.updateScreenSprites();
	}

	updatePosition(..._args: any[]): any {
		const screen: any = $gameScreen;
		const scale: any = screen.zoomScale();
		this.scale.x = scale;
		this.scale.y = scale;
		this.x = Math.round(-screen.zoomX() * (scale - 1));
		this.y = Math.round(-screen.zoomY() * (scale - 1));
		this.x += Math.round(screen.shake());
	}

	findTargetSprite(..._args: any[]): any {
		return null;
	}

	updateAnimations(..._args: any[]): any {
		for (const sprite of this._animationSprites) {
			if (!sprite.isPlaying()) {
				this.removeAnimation(sprite);
			}
		}
		this.processAnimationRequests();
	}

	processAnimationRequests(..._args: any[]): any {
		for (;;) {
			const request: any = $gameTemp.retrieveAnimation();
			if (request) {
				this.createAnimation(request);
			} else {
				break;
			}
		}
	}

	createAnimation(request?: any, ..._args: any[]): any {
		const animation: any = $dataAnimations[request.animationId];
		const targets: any = request.targets;
		const mirror: any = request.mirror;
		let delay: any = this.animationBaseDelay();
		const nextDelay: any = this.animationNextDelay();
		if (this.isAnimationForEach(animation)) {
			for (const target of targets) {
				this.createAnimationSprite([target], animation, mirror, delay);
				delay += nextDelay;
			}
		} else {
			this.createAnimationSprite(targets, animation, mirror, delay);
		}
	}

	createAnimationSprite(targets?: any, animation?: any, mirror?: any, delay?: any, ..._args: any[]): any {
		const mv: any = this.isMVAnimation(animation);
		const sprite: any = new (mv ? Sprite_AnimationMV : Sprite_Animation)();
		const targetSprites: any = this.makeTargetSprites(targets);
		const baseDelay: any = this.animationBaseDelay();
		const previous: any = delay > baseDelay ? this.lastAnimationSprite() : null;
		if (this.animationShouldMirror(targets[0])) {
			mirror = !mirror;
		}
		sprite.targetObjects = targets;
		sprite.setup(targetSprites, animation, mirror, delay, previous);
		this._effectsContainer.addChild(sprite);
		this._animationSprites.push(sprite);
	}

	isMVAnimation(animation?: any, ..._args: any[]): any {
		return !!animation.frames;
	}

	makeTargetSprites(targets?: any, ..._args: any[]): any {
		const targetSprites: any = [];
		for (const target of targets) {
			const targetSprite: any = this.findTargetSprite(target);
			if (targetSprite) {
				targetSprites.push(targetSprite);
			}
		}
		return targetSprites;
	}

	lastAnimationSprite(..._args: any[]): any {
		return this._animationSprites[this._animationSprites.length - 1];
	}

	isAnimationForEach(animation?: any, ..._args: any[]): any {
		const mv: any = this.isMVAnimation(animation);
		return mv ? animation.position !== 3 : animation.displayType === 0;
	}

	animationBaseDelay(..._args: any[]): any {
		return 8;
	}

	animationNextDelay(..._args: any[]): any {
		return 12;
	}

	animationShouldMirror(target?: any, ..._args: any[]): any {
		return target && target.isActor && target.isActor();
	}

	removeAnimation(sprite?: any, ..._args: any[]): any {
		Utils.remove(this._animationSprites, sprite);
		this._effectsContainer.removeChild(sprite);
		for (const target of sprite.targetObjects) {
			if (target.endAnimation) {
				target.endAnimation();
			}
		}
		sprite.destroy();
	}

	removeAllAnimations(..._args: any[]): any {
		for (const sprite of Utils.cloneArray(this._animationSprites)) {
			this.removeAnimation(sprite);
		}
	}

	isAnimationPlaying(..._args: any[]): any {
		return this._animationSprites.length > 0;
	}
}
