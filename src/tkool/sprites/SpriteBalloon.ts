// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Sprite } from "../core/Sprite";
import { ImageManager } from "../managers/ImageManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Balloon extends Sprite {
	[key: string]: any;

	_balloonId: number;

	_duration: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this.initMembers();
		this.loadBitmap();
	}

	initMembers(..._args: any[]): any {
		this._target = null;
		this._balloonId = 0;
		this._duration = 0;
		this.anchor.x = 0.5;
		this.anchor.y = 1;
		this.z = 7;
	}

	loadBitmap(..._args: any[]): any {
		this.bitmap = ImageManager.loadSystem("Balloon");
		this.setFrame(0, 0, 0, 0);
	}

	setup(targetSprite?: any, balloonId?: any, ..._args: any[]): any {
		this._target = targetSprite;
		this._balloonId = balloonId;
		this._duration = 8 * this.speed() + this.waitTime();
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		if (this._duration > 0) {
			this._duration--;
			if (this._duration > 0) {
				this.updatePosition();
				this.updateFrame();
			}
		}
	}

	updatePosition(..._args: any[]): any {
		this.x = this._target.x;
		this.y = this._target.y - this._target.height;
	}

	updateFrame(..._args: any[]): any {
		const w: any = 48;
		const h: any = 48;
		const sx: any = this.frameIndex() * w;
		const sy: any = (this._balloonId - 1) * h;
		this.setFrame(sx, sy, w, h);
	}

	speed(..._args: any[]): any {
		return 8;
	}

	waitTime(..._args: any[]): any {
		return 12;
	}

	frameIndex(..._args: any[]): any {
		const index: any = (this._duration - this.waitTime()) / this.speed();
		return 7 - Math.max(Math.floor(index), 0);
	}

	isPlaying(..._args: any[]): any {
		return this._duration > 0;
	}
}
