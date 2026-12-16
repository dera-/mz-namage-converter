// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Sprite } from "../core/Sprite";
import { ImageManager } from "../managers/ImageManager";
import type { Game_Battler } from "../objects/GameBattler";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_StateIcon extends Sprite {
	static _iconWidth: number = 32;

	static _iconHeight: number = 32;

	[key: string]: any;

	_battler: Game_Battler;

	_iconIndex: number;

	_animationCount: number;

	_animationIndex: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this.initMembers();
		this.loadBitmap();
	}

	initMembers(..._args: any[]): any {
		this._battler = null;
		this._iconIndex = 0;
		this._animationCount = 0;
		this._animationIndex = 0;
		this.anchor.x = 0.5;
		this.anchor.y = 0.5;
	}

	loadBitmap(..._args: any[]): any {
		this.bitmap = ImageManager.loadSystem("IconSet");
		this.setFrame(0, 0, 0, 0);
	}

	setup(battler?: any, ..._args: any[]): any {
		if (this._battler !== battler) {
			this._battler = battler;
			this._animationCount = this.animationWait();
		}
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		this._animationCount++;
		if (this._animationCount >= this.animationWait()) {
			this.updateIcon();
			this.updateFrame();
			this._animationCount = 0;
		}
	}

	animationWait(..._args: any[]): any {
		return 40;
	}

	updateIcon(..._args: any[]): any {
		const icons: any = [];
		if (this.shouldDisplay()) {
			icons.push(...this._battler.allIcons());
		}
		if (icons.length > 0) {
			this._animationIndex++;
			if (this._animationIndex >= icons.length) {
				this._animationIndex = 0;
			}
			this._iconIndex = icons[this._animationIndex];
		} else {
			this._animationIndex = 0;
			this._iconIndex = 0;
		}
	}

	shouldDisplay(..._args: any[]): any {
		const battler: any = this._battler;
		return battler && (battler.isActor() || battler.isAlive());
	}

	updateFrame(..._args: any[]): any {
		const pw: any = ImageManager.iconWidth;
		const ph: any = ImageManager.iconHeight;
		const sx: any = (this._iconIndex % 16) * pw;
		const sy: any = Math.floor(this._iconIndex / 16) * ph;
		this.setFrame(sx, sy, pw, ph);
	}
}
