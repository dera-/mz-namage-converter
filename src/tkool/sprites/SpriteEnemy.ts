import { $gameSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { SoundManager } from "../managers/SoundManager";
import type { Game_Enemy } from "../objects/GameEnemy";
import { Sprite_Battler } from "./SpriteBattler";
import { Sprite_StateIcon } from "./SpriteStateIcon";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Enemy extends Sprite_Battler {
	[key: string]: any;

	_enemy: Game_Enemy;

	_appeared: boolean;

	_battlerName: string;

	_battlerHue: number;

	_effectType: string;

	_effectDuration: number;

	_shake: number;

	_stateIconSprite: Sprite_StateIcon;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(battler?: any, ..._args: any[]): any {
		Sprite_Battler.prototype.initialize.call(this, battler);
	}

	initMembers(..._args: any[]): any {
		Sprite_Battler.prototype.initMembers.call(this);
		this._enemy = null;
		this._appeared = false;
		this._battlerName = null;
		this._battlerHue = 0;
		this._effectType = null;
		this._effectDuration = 0;
		this._shake = 0;
		this.createStateIconSprite();
	}

	createStateIconSprite(..._args: any[]): any {
		this._stateIconSprite = new Sprite_StateIcon();
		this.addChild(this._stateIconSprite);
	}

	setBattler(battler?: any, ..._args: any[]): any {
		Sprite_Battler.prototype.setBattler.call(this, battler);
		this._enemy = battler;
		this.setHome(battler.screenX(), battler.screenY());
		this._stateIconSprite.setup(battler);
	}

	update(..._args: any[]): any {
		Sprite_Battler.prototype.update.call(this);
		if (this._enemy) {
			this.updateEffect();
			this.updateStateSprite();
		}
	}

	updateBitmap(..._args: any[]): any {
		Sprite_Battler.prototype.updateBitmap.call(this);
		const name: any = this._enemy.battlerName();
		const hue: any = this._enemy.battlerHue();
		if (this._battlerName !== name || this._battlerHue !== hue) {
			this._battlerName = name;
			this._battlerHue = hue;
			this.loadBitmap(name);
			this.setHue(hue);
			this.initVisibility();
		}
	}

	loadBitmap(name?: any, ..._args: any[]): any {
		if ($gameSystem.isSideView()) {
			this.bitmap = ImageManager.loadSvEnemy(name);
		} else {
			this.bitmap = ImageManager.loadEnemy(name);
		}
	}

	setHue(hue?: any, ..._args: any[]): any {
		Sprite_Battler.prototype.setHue.call(this, hue);
		for (const child of this.children) {
			if (child.setHue) {
				child.setHue(-hue);
			}
		}
	}

	updateFrame(..._args: any[]): any {
		Sprite_Battler.prototype.updateFrame.call(this);
		if (this._effectType === "bossCollapse") {
			this.setFrame(0, 0, this.bitmap.width, this._effectDuration);
		} else {
			this.setFrame(0, 0, this.bitmap.width, this.bitmap.height);
		}
	}

	updatePosition(..._args: any[]): any {
		Sprite_Battler.prototype.updatePosition.call(this);
		this.x += this._shake;
	}

	updateStateSprite(..._args: any[]): any {
		this._stateIconSprite.y = -Math.round((this.bitmap.height + 40) * 0.9);
		if (this._stateIconSprite.y < 20 - this.y) {
			this._stateIconSprite.y = 20 - this.y;
		}
	}

	initVisibility(..._args: any[]): any {
		this._appeared = this._enemy.isAlive();
		if (!this._appeared) {
			this.opacity = 0;
		}
	}

	setupEffect(..._args: any[]): any {
		if (this._appeared && this._enemy.isEffectRequested()) {
			this.startEffect(this._enemy.effectType());
			this._enemy.clearEffect();
		}
		if (!this._appeared && this._enemy.isAlive()) {
			this.startEffect("appear");
		} else if (this._appeared && this._enemy.isHidden()) {
			this.startEffect("disappear");
		}
	}

	startEffect(effectType?: any, ..._args: any[]): any {
		this._effectType = effectType;
		switch (this._effectType) {
			case "appear":
				this.startAppear();
				break;
			case "disappear":
				this.startDisappear();
				break;
			case "whiten":
				this.startWhiten();
				break;
			case "blink":
				this.startBlink();
				break;
			case "collapse":
				this.startCollapse();
				break;
			case "bossCollapse":
				this.startBossCollapse();
				break;
			case "instantCollapse":
				this.startInstantCollapse();
				break;
		}
		this.revertToNormal();
	}

	startAppear(..._args: any[]): any {
		this._effectDuration = 16;
		this._appeared = true;
	}

	startDisappear(..._args: any[]): any {
		this._effectDuration = 32;
		this._appeared = false;
	}

	startWhiten(..._args: any[]): any {
		this._effectDuration = 16;
	}

	startBlink(..._args: any[]): any {
		this._effectDuration = 20;
	}

	startCollapse(..._args: any[]): any {
		this._effectDuration = 32;
		this._appeared = false;
	}

	startBossCollapse(..._args: any[]): any {
		this._effectDuration = this.bitmap.height;
		this._appeared = false;
	}

	startInstantCollapse(..._args: any[]): any {
		this._effectDuration = 16;
		this._appeared = false;
	}

	updateEffect(..._args: any[]): any {
		this.setupEffect();
		if (this._effectDuration > 0) {
			this._effectDuration--;
			switch (this._effectType) {
				case "whiten":
					this.updateWhiten();
					break;
				case "blink":
					this.updateBlink();
					break;
				case "appear":
					this.updateAppear();
					break;
				case "disappear":
					this.updateDisappear();
					break;
				case "collapse":
					this.updateCollapse();
					break;
				case "bossCollapse":
					this.updateBossCollapse();
					break;
				case "instantCollapse":
					this.updateInstantCollapse();
					break;
			}
			if (this._effectDuration === 0) {
				this._effectType = null;
			}
		}
	}

	isEffecting(..._args: any[]): any {
		return this._effectType !== null;
	}

	revertToNormal(..._args: any[]): any {
		this._shake = 0;
		this.blendMode = 0;
		this.opacity = 255;
		this.setBlendColor([0, 0, 0, 0]);
	}

	updateWhiten(..._args: any[]): any {
		const alpha: any = 128 - (16 - this._effectDuration) * 8;
		this.setBlendColor([255, 255, 255, alpha]);
	}

	updateBlink(..._args: any[]): any {
		this.opacity = this._effectDuration % 10 < 5 ? 255 : 0;
	}

	updateAppear(..._args: any[]): any {
		this.opacity = (16 - this._effectDuration) * 16;
	}

	updateDisappear(..._args: any[]): any {
		this.opacity = 256 - (32 - this._effectDuration) * 10;
	}

	updateCollapse(..._args: any[]): any {
		this.blendMode = 1;
		this.setBlendColor([255, 128, 128, 128]);
		this.opacity *= this._effectDuration / (this._effectDuration + 1);
	}

	updateBossCollapse(..._args: any[]): any {
		this._shake = (this._effectDuration % 2) * 4 - 2;
		this.blendMode = 1;
		this.opacity *= this._effectDuration / (this._effectDuration + 1);
		this.setBlendColor([255, 255, 255, 255 - this.opacity]);
		if (this._effectDuration % 20 === 19) {
			SoundManager.playBossCollapse2();
		}
	}

	updateInstantCollapse(..._args: any[]): any {
		this.opacity = 0;
	}

	damageOffsetX(..._args: any[]): any {
		return Sprite_Battler.prototype.damageOffsetX.call(this);
	}

	damageOffsetY(..._args: any[]): any {
		return Sprite_Battler.prototype.damageOffsetY.call(this) - 8;
	}
}
