// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Input } from "../core/Input";
import { Sprite } from "../core/Sprite";
import { TouchInput } from "../core/TouchInput";
import { $dataSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { SceneManager } from "../managers/SceneManager";
import { Scene_Base } from "./SceneBase";
import { Scene_Title } from "./SceneTitle";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Splash extends Scene_Base {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
		if (Object.getPrototypeOf(this) === Scene_Splash.prototype) this.initialize(...args);
	}

	initialize(..._args: any[]): any {
		Scene_Base.prototype.initialize.call(this);
		this.initWaitCount();
	}

	create(..._args: any[]): any {
		Scene_Base.prototype.create.call(this);
		if (this.isEnabled()) {
			this.createBackground();
		}
	}

	start(..._args: any[]): any {
		Scene_Base.prototype.start.call(this);
		if (this.isEnabled()) {
			this.adjustBackground();
			this.startFadeIn(this.fadeSpeed(), false);
		}
	}

	update(..._args: any[]): any {
		Scene_Base.prototype.update.call(this);
		if (this.isActive()) {
			if (!this.updateWaitCount()) {
				this.gotoTitle();
			}
			this.checkSkip();
		}
	}

	stop(..._args: any[]): any {
		Scene_Base.prototype.stop.call(this);
		if (this.isEnabled()) {
			this.startFadeOut(this.fadeSpeed());
		}
	}

	createBackground(..._args: any[]): any {
		this._backSprite = new Sprite();
		this._backSprite.bitmap = ImageManager.loadSystem("Splash");
		this.addChild(this._backSprite);
	}

	adjustBackground(..._args: any[]): any {
		this.scaleSprite(this._backSprite);
		this.centerSprite(this._backSprite);
	}

	isEnabled(..._args: any[]): any {
		return $dataSystem.optSplashScreen;
	}

	initWaitCount(..._args: any[]): any {
		if (this.isEnabled()) {
			this._waitCount = 120;
		} else {
			this._waitCount = 0;
		}
	}

	updateWaitCount(..._args: any[]): any {
		if (this._waitCount > 0) {
			this._waitCount--;
			return true;
		}
		return false;
	}

	checkSkip(..._args: any[]): any {
		if (Input.isTriggered("ok") || TouchInput.isTriggered()) {
			this._waitCount = 0;
		}
	}

	gotoTitle(..._args: any[]): any {
		SceneManager.goto(Scene_Title);
	}
}
