// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Sprite } from "../core/Sprite";
import { ImageManager } from "../managers/ImageManager";
import type { Game_Battler } from "../objects/GameBattler";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_StateOverlay extends Sprite {
	[key: string]: any;

	_battler: Game_Battler;

	_overlayIndex: number;

	_animationCount: number;

	_pattern: number;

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
		this._overlayIndex = 0;
		this._animationCount = 0;
		this._pattern = 0;
		this.anchor.x = 0.5;
		this.anchor.y = 1;
	}

	loadBitmap(..._args: any[]): any {
		this.bitmap = ImageManager.loadSystem("States");
		this.setFrame(0, 0, 0, 0);
	}

	setup(battler?: any, ..._args: any[]): any {
		this._battler = battler;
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
		return 8;
	}

	updatePattern(..._args: any[]): any {
		this._pattern++;
		this._pattern %= 8;
		if (this._battler) {
			this._overlayIndex = this._battler.stateOverlayIndex();
		} else {
			this._overlayIndex = 0;
		}
	}

	updateFrame(..._args: any[]): any {
		if (this._overlayIndex > 0) {
			const w: any = 96;
			const h: any = 96;
			const sx: any = this._pattern * w;
			const sy: any = (this._overlayIndex - 1) * h;
			this.setFrame(sx, sy, w, h);
		} else {
			this.setFrame(0, 0, 0, 0);
		}
	}
}
