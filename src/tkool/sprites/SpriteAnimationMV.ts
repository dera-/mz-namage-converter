// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { ScreenSprite } from "../core/ScreenSprite";
import { Sprite } from "../core/Sprite";
import { Utils } from "../core/Utils";
import { AudioManager } from "../managers/AudioManager";
import { ImageManager } from "../managers/ImageManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_AnimationMV extends Sprite {
	[key: string]: any;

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
		this._rate = 4;
		this._duration = 0;
		this._flashColor = [0, 0, 0, 0];
		this._flashDuration = 0;
		this._screenFlashDuration = 0;
		this._hidingDuration = 0;
		this._hue1 = 0;
		this._hue2 = 0;
		this._bitmap1 = null;
		this._bitmap2 = null;
		this._cellSprites = [];
		this._screenFlashSprite = null;
		this.z = 8;
	}

	setup(targets?: any, animation?: any, mirror?: any, delay?: any, ..._args: any[]): any {
		this._targets = targets;
		this._animation = animation;
		this._mirror = mirror;
		this._delay = delay;
		if (this._animation) {
			this.setupRate();
			this.setupDuration();
			this.loadBitmaps();
			this.createCellSprites();
			this.createScreenFlashSprite();
		}
	}

	setupRate(..._args: any[]): any {
		this._rate = 4;
	}

	setupDuration(..._args: any[]): any {
		this._duration = this._animation.frames.length * this._rate + 1;
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		this.updateMain();
		this.updateFlash();
		this.updateScreenFlash();
		this.updateHiding();
	}

	updateFlash(..._args: any[]): any {
		if (this._flashDuration > 0) {
			const d: any = this._flashDuration--;
			this._flashColor[3] *= (d - 1) / d;
			for (const target of this._targets) {
				target.setBlendColor(this._flashColor);
			}
		}
	}

	updateScreenFlash(..._args: any[]): any {
		if (this._screenFlashDuration > 0) {
			const d: any = this._screenFlashDuration--;
			if (this._screenFlashSprite) {
				this._screenFlashSprite.x = -this.absoluteX();
				this._screenFlashSprite.y = -this.absoluteY();
				this._screenFlashSprite.opacity *= (d - 1) / d;
				this._screenFlashSprite.visible = this._screenFlashDuration > 0;
			}
		}
	}

	absoluteX(..._args: any[]): any {
		let x: any = 0;
		let object: any = this;
		while (object) {
			x += object.x;
			object = object.parent;
		}
		return x;
	}

	absoluteY(..._args: any[]): any {
		let y: any = 0;
		let object: any = this;
		while (object) {
			y += object.y;
			object = object.parent;
		}
		return y;
	}

	updateHiding(..._args: any[]): any {
		if (this._hidingDuration > 0) {
			this._hidingDuration--;
			if (this._hidingDuration === 0) {
				for (const target of this._targets) {
					target.show();
				}
			}
		}
	}

	isPlaying(..._args: any[]): any {
		return this._duration > 0;
	}

	loadBitmaps(..._args: any[]): any {
		const name1: any = this._animation.animation1Name;
		const name2: any = this._animation.animation2Name;
		this._hue1 = this._animation.animation1Hue;
		this._hue2 = this._animation.animation2Hue;
		this._bitmap1 = ImageManager.loadAnimation(name1);
		this._bitmap2 = ImageManager.loadAnimation(name2);
	}

	isReady(..._args: any[]): any {
		return this._bitmap1 && this._bitmap1.isReady() && this._bitmap2 && this._bitmap2.isReady();
	}

	createCellSprites(..._args: any[]): any {
		this._cellSprites = [];
		for (let i: any = 0; i < 16; i++) {
			const sprite: any = new Sprite();
			sprite.anchor.x = 0.5;
			sprite.anchor.y = 0.5;
			this._cellSprites.push(sprite);
			this.addChild(sprite);
		}
	}

	createScreenFlashSprite(..._args: any[]): any {
		this._screenFlashSprite = new ScreenSprite();
		this.addChild(this._screenFlashSprite);
	}

	updateMain(..._args: any[]): any {
		if (this.isPlaying() && this.isReady()) {
			if (this._delay > 0) {
				this._delay--;
			} else {
				this._duration--;
				this.updatePosition();
				if (this._duration % this._rate === 0) {
					this.updateFrame();
				}
				if (this._duration <= 0) {
					this.onEnd();
				}
			}
		}
	}

	updatePosition(..._args: any[]): any {
		if (this._animation.position === 3) {
			this.x = this.parent.width / 2;
			this.y = this.parent.height / 2;
		} else if (this._targets.length > 0) {
			const target: any = this._targets[0];
			const parent: any = target.parent;
			const grandparent: any = parent ? parent.parent : null;
			this.x = target.x;
			this.y = target.y;
			if (this.parent === grandparent) {
				this.x += parent.x;
				this.y += parent.y;
			}
			if (this._animation.position === 0) {
				this.y -= target.height;
			} else if (this._animation.position === 1) {
				this.y -= target.height / 2;
			}
		}
	}

	updateFrame(..._args: any[]): any {
		if (this._duration > 0) {
			const frameIndex: any = this.currentFrameIndex();
			this.updateAllCellSprites(this._animation.frames[frameIndex]);
			for (const timing of this._animation.timings) {
				if (timing.frame === frameIndex) {
					this.processTimingData(timing);
				}
			}
		}
	}

	currentFrameIndex(..._args: any[]): any {
		return this._animation.frames.length - Math.floor((this._duration + this._rate - 1) / this._rate);
	}

	updateAllCellSprites(frame?: any, ..._args: any[]): any {
		if (this._targets.length > 0) {
			for (let i: any = 0; i < this._cellSprites.length; i++) {
				const sprite: any = this._cellSprites[i];
				if (i < frame.length) {
					this.updateCellSprite(sprite, frame[i]);
				} else {
					sprite.visible = false;
				}
			}
		}
	}

	updateCellSprite(sprite?: any, cell?: any, ..._args: any[]): any {
		const pattern: any = cell[0];
		if (pattern >= 0) {
			const sx: any = (pattern % 5) * 192;
			const sy: any = Math.floor((pattern % 100) / 5) * 192;
			const mirror: any = this._mirror;
			sprite.bitmap = pattern < 100 ? this._bitmap1 : this._bitmap2;
			sprite.setHue(pattern < 100 ? this._hue1 : this._hue2);
			sprite.setFrame(sx, sy, 192, 192);
			sprite.x = cell[1];
			sprite.y = cell[2];
			sprite.rotation = (cell[4] * Math.PI) / 180;
			sprite.scale.x = cell[3] / 100;
			if (cell[5]) {
				sprite.scale.x *= -1;
			}
			if (mirror) {
				sprite.x *= -1;
				sprite.rotation *= -1;
				sprite.scale.x *= -1;
			}
			sprite.scale.y = cell[3] / 100;
			sprite.opacity = cell[6];
			sprite.blendMode = cell[7];
			sprite.visible = true;
		} else {
			sprite.visible = false;
		}
	}

	processTimingData(timing?: any, ..._args: any[]): any {
		const duration: any = timing.flashDuration * this._rate;
		switch (timing.flashScope) {
			case 1:
				this.startFlash(timing.flashColor, duration);
				break;
			case 2:
				this.startScreenFlash(timing.flashColor, duration);
				break;
			case 3:
				this.startHiding(duration);
				break;
		}
		if (timing.se) {
			AudioManager.playSe(timing.se);
		}
	}

	startFlash(color?: any, duration?: any, ..._args: any[]): any {
		this._flashColor = Utils.cloneArray(color);
		this._flashDuration = duration;
	}

	startScreenFlash(color?: any, duration?: any, ..._args: any[]): any {
		this._screenFlashDuration = duration;
		if (this._screenFlashSprite) {
			this._screenFlashSprite.setColor(color[0], color[1], color[2]);
			this._screenFlashSprite.opacity = color[3];
		}
	}

	startHiding(duration?: any, ..._args: any[]): any {
		this._hidingDuration = duration;
		for (const target of this._targets) {
			target.hide();
		}
	}

	onEnd(..._args: any[]): any {
		this._flashDuration = 0;
		this._screenFlashDuration = 0;
		this._hidingDuration = 0;
		for (const target of this._targets) {
			target.setBlendColor([0, 0, 0, 0]);
			target.show();
		}
	}
}
