// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Sprite } from "../core/Sprite";
import { ImageManager } from "../managers/ImageManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Weapon extends Sprite {
	[key: string]: any;

	_weaponImageId: number;

	_animationCount: number;

	_pattern: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this.initMembers();
	}

	initMembers(..._args: any[]): any {
		this._weaponImageId = 0;
		this._animationCount = 0;
		this._pattern = 0;
		this.anchor.x = 0.5;
		this.anchor.y = 1;
		this.x = -16;
	}

	setup(weaponImageId?: any, ..._args: any[]): any {
		this._weaponImageId = weaponImageId;
		this._animationCount = 0;
		this._pattern = 0;
		this.loadBitmap();
		this.updateFrame();
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		this._animationCount++;
		if (this._animationCount >= this.animationWait()) {
			this.updatePattern();
			this.updateFrame();
			this._animationCount = 0;
		}
	}

	animationWait(..._args: any[]): any {
		return 12;
	}

	updatePattern(..._args: any[]): any {
		this._pattern++;
		if (this._pattern >= 3) {
			this._weaponImageId = 0;
		}
	}

	loadBitmap(..._args: any[]): any {
		const pageId: any = Math.floor((this._weaponImageId - 1) / 12) + 1;
		if (pageId >= 1) {
			this.bitmap = ImageManager.loadSystem("Weapons" + pageId);
		} else {
			this.bitmap = ImageManager.loadSystem("");
		}
	}

	updateFrame(..._args: any[]): any {
		if (this._weaponImageId > 0) {
			const index: any = (this._weaponImageId - 1) % 12;
			const w: any = 96;
			const h: any = 64;
			const sx: any = (Math.floor(index / 6) * 3 + this._pattern) * w;
			const sy: any = Math.floor(index % 6) * h;
			this.setFrame(sx, sy, w, h);
		} else {
			this.setFrame(0, 0, 0, 0);
		}
	}

	isPlaying(..._args: any[]): any {
		return this._weaponImageId > 0;
	}
}
