// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Bitmap } from "../core/Bitmap";
import { Sprite } from "../core/Sprite";
import { ColorManager } from "../managers/ColorManager";
import { $gameSystem } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Damage extends Sprite {
	[key: string]: any;

	_duration: number;

	_flashColor: number[];

	_flashDuration: number;

	_damageBitmap: Bitmap;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this._duration = 90;
		this._flashColor = [0, 0, 0, 0];
		this._flashDuration = 0;
		this._colorType = 0;
	}

	destroy(options?: any, ..._args: any[]): any {
		for (const child of this.children) {
			if (child.bitmap) {
				child.bitmap.destroy();
			}
		}
		Sprite.prototype.destroy.call(this, options);
	}

	setup(target?: any, ..._args: any[]): any {
		const result: any = target.result();
		if (result.missed || result.evaded) {
			this._colorType = 0;
			this.createMiss();
		} else if (result.hpAffected) {
			this._colorType = result.hpDamage >= 0 ? 0 : 1;
			this.createDigits(result.hpDamage);
		} else if (target.isAlive() && result.mpDamage !== 0) {
			this._colorType = result.mpDamage >= 0 ? 2 : 3;
			this.createDigits(result.mpDamage);
		}
		if (result.critical) {
			this.setupCriticalEffect();
		}
	}

	setupCriticalEffect(..._args: any[]): any {
		this._flashColor = [255, 0, 0, 160];
		this._flashDuration = 60;
	}

	fontFace(..._args: any[]): any {
		return $gameSystem.numberFontFace();
	}

	fontSize(..._args: any[]): any {
		return $gameSystem.mainFontSize() + 4;
	}

	damageColor(..._args: any[]): any {
		return ColorManager.damageColor(this._colorType);
	}

	outlineColor(..._args: any[]): any {
		return "rgba(0, 0, 0, 0.7)";
	}

	outlineWidth(..._args: any[]): any {
		return 4;
	}

	createMiss(..._args: any[]): any {
		const h: any = this.fontSize();
		const w: any = Math.floor(h * 3.0);
		const sprite: any = this.createChildSprite(w, h);
		sprite.bitmap.drawText("Miss", 0, 0, w, h, "center");
		sprite.dy = 0;
	}

	createDigits(value?: any, ..._args: any[]): any {
		const string: any = Math.abs(value).toString();
		const h: any = this.fontSize();
		const w: any = Math.floor(h * 0.75);
		for (let i: any = 0; i < string.length; i++) {
			const sprite: any = this.createChildSprite(w, h);
			sprite.bitmap.drawText(string[i], 0, 0, w, h, "center");
			sprite.x = (i - (string.length - 1) / 2) * w;
			sprite.dy = -i;
		}
	}

	createChildSprite(width?: any, height?: any, ..._args: any[]): any {
		const sprite: any = new Sprite();
		sprite.bitmap = this.createBitmap(width, height);
		sprite.anchor.x = 0.5;
		sprite.anchor.y = 1;
		sprite.y = -40;
		sprite.ry = sprite.y;
		this.addChild(sprite);
		return sprite;
	}

	createBitmap(width?: any, height?: any, ..._args: any[]): any {
		const bitmap: any = new Bitmap(width, height);
		bitmap.fontFace = this.fontFace();
		bitmap.fontSize = this.fontSize();
		bitmap.textColor = this.damageColor();
		bitmap.outlineColor = this.outlineColor();
		bitmap.outlineWidth = this.outlineWidth();
		return bitmap;
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		if (this._duration > 0) {
			this._duration--;
			for (const child of this.children) {
				this.updateChild(child);
			}
		}
		this.updateFlash();
		this.updateOpacity();
	}

	updateChild(sprite?: any, ..._args: any[]): any {
		sprite.dy += 0.5;
		sprite.ry += sprite.dy;
		if (sprite.ry >= 0) {
			sprite.ry = 0;
			sprite.dy *= -0.6;
		}
		sprite.y = Math.round(sprite.ry);
		sprite.setBlendColor(this._flashColor);
	}

	updateFlash(..._args: any[]): any {
		if (this._flashDuration > 0) {
			const d: any = this._flashDuration--;
			this._flashColor[3] *= (d - 1) / d;
		}
	}

	updateOpacity(..._args: any[]): any {
		if (this._duration < 10) {
			this.opacity = (255 * this._duration) / 10;
		}
	}

	isPlaying(..._args: any[]): any {
		return this._duration > 0;
	}
}
