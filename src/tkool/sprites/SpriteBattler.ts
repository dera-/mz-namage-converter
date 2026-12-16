// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { $gameTemp } from "../managers/globals";
import type { Game_Battler } from "../objects/GameBattler";
import { Sprite_Clickable } from "./SpriteClickable";
import { Sprite_Damage } from "./SpriteDamage";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Battler extends Sprite_Clickable {
	[key: string]: any;

	_battler: Game_Battler;

	_damages: Sprite_Damage[];

	_homeX: number;

	_homeY: number;

	_offsetX: number;

	_offsetY: number;

	_targetOffsetX: number;

	_targetOffsetY: number;

	_movementDuration: number;

	_selectionEffectCount: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(battler?: any, ..._args: any[]): any {
		Sprite_Clickable.prototype.initialize.call(this);
		this.initMembers();
		this.setBattler(battler);
	}

	initMembers(..._args: any[]): any {
		this.anchor.x = 0.5;
		this.anchor.y = 1;
		this._battler = null;
		this._damages = [];
		this._homeX = 0;
		this._homeY = 0;
		this._offsetX = 0;
		this._offsetY = 0;
		this._targetOffsetX = NaN;
		this._targetOffsetY = NaN;
		this._movementDuration = 0;
		this._selectionEffectCount = 0;
	}

	setBattler(battler?: any, ..._args: any[]): any {
		this._battler = battler;
	}

	checkBattler(battler?: any, ..._args: any[]): any {
		return this._battler === battler;
	}

	mainSprite(..._args: any[]): any {
		return this;
	}

	setHome(x?: any, y?: any, ..._args: any[]): any {
		this._homeX = x;
		this._homeY = y;
		this.updatePosition();
	}

	update(..._args: any[]): any {
		Sprite_Clickable.prototype.update.call(this);
		if (this._battler) {
			this.updateMain();
			this.updateDamagePopup();
			this.updateSelectionEffect();
			this.updateVisibility();
		} else {
			this.bitmap = null;
		}
	}

	updateVisibility(..._args: any[]): any {
		Sprite_Clickable.prototype.updateVisibility.call(this);
		if (!this._battler || !this._battler.isSpriteVisible()) {
			this.visible = false;
		}
	}

	updateMain(..._args: any[]): any {
		if (this._battler.isSpriteVisible()) {
			this.updateBitmap();
			this.updateFrame();
		}
		this.updateMove();
		this.updatePosition();
	}

	updateBitmap(..._args: any[]): any {
		//
	}

	updateFrame(..._args: any[]): any {
		//
	}

	updateMove(..._args: any[]): any {
		if (this._movementDuration > 0) {
			const d: any = this._movementDuration;
			this._offsetX = (this._offsetX * (d - 1) + this._targetOffsetX) / d;
			this._offsetY = (this._offsetY * (d - 1) + this._targetOffsetY) / d;
			this._movementDuration--;
			if (this._movementDuration === 0) {
				this.onMoveEnd();
			}
		}
	}

	updatePosition(..._args: any[]): any {
		this.x = this._homeX + this._offsetX;
		this.y = this._homeY + this._offsetY;
	}

	updateDamagePopup(..._args: any[]): any {
		this.setupDamagePopup();
		if (this._damages.length > 0) {
			for (const damage of this._damages) {
				damage.update();
			}
			if (!this._damages[0].isPlaying()) {
				this.destroyDamageSprite(this._damages[0]);
			}
		}
	}

	updateSelectionEffect(..._args: any[]): any {
		const target: any = this.mainSprite();
		if (this._battler.isSelected()) {
			this._selectionEffectCount++;
			if (this._selectionEffectCount % 30 < 15) {
				target.setBlendColor([255, 255, 255, 64]);
			} else {
				target.setBlendColor([0, 0, 0, 0]);
			}
		} else if (this._selectionEffectCount > 0) {
			this._selectionEffectCount = 0;
			target.setBlendColor([0, 0, 0, 0]);
		}
	}

	setupDamagePopup(..._args: any[]): any {
		if (this._battler.isDamagePopupRequested()) {
			if (this._battler.isSpriteVisible()) {
				this.createDamageSprite();
			}
			this._battler.clearDamagePopup();
			this._battler.clearResult();
		}
	}

	createDamageSprite(..._args: any[]): any {
		const last: any = this._damages[this._damages.length - 1];
		const sprite: any = new Sprite_Damage();
		if (last) {
			sprite.x = last.x + 8;
			sprite.y = last.y - 16;
		} else {
			sprite.x = this.x + this.damageOffsetX();
			sprite.y = this.y + this.damageOffsetY();
		}
		sprite.setup(this._battler);
		this._damages.push(sprite);
		this.parent.addChild(sprite);
	}

	destroyDamageSprite(sprite?: any, ..._args: any[]): any {
		this.parent.removeChild(sprite);
		Utils.remove(this._damages, sprite);
		sprite.destroy();
	}

	damageOffsetX(..._args: any[]): any {
		return 0;
	}

	damageOffsetY(..._args: any[]): any {
		return 0;
	}

	startMove(x?: any, y?: any, duration?: any, ..._args: any[]): any {
		if (this._targetOffsetX !== x || this._targetOffsetY !== y) {
			this._targetOffsetX = x;
			this._targetOffsetY = y;
			this._movementDuration = duration;
			if (duration === 0) {
				this._offsetX = x;
				this._offsetY = y;
			}
		}
	}

	onMoveEnd(..._args: any[]): any {
		//
	}

	isEffecting(..._args: any[]): any {
		return false;
	}

	isMoving(..._args: any[]): any {
		return this._movementDuration > 0;
	}

	inHomePosition(..._args: any[]): any {
		return this._offsetX === 0 && this._offsetY === 0;
	}

	onMouseEnter(..._args: any[]): any {
		$gameTemp.setTouchState(this._battler, "select");
	}

	onPress(..._args: any[]): any {
		$gameTemp.setTouchState(this._battler, "select");
	}

	onClick(..._args: any[]): any {
		$gameTemp.setTouchState(this._battler, "click");
	}
}
