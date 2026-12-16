// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Input } from "../core/Input";
import { Sprite } from "../core/Sprite";
import { TouchInput } from "../core/TouchInput";
import { AudioManager } from "../managers/AudioManager";
import { $dataSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { SceneManager } from "../managers/SceneManager";
import { Scene_Base } from "./SceneBase";
import { Scene_Title } from "./SceneTitle";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Gameover extends Scene_Base {
	[key: string]: any;

	_backSprite: Sprite;

	constructor(..._args: any[]) {
		super();

		if (Object.getPrototypeOf(this) === Scene_Gameover.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_Base.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_Base.prototype.create.call(this);
		this.playGameoverMusic();
		this.createBackground();
	}

	start(..._args: any[]): any {
		Scene_Base.prototype.start.call(this);
		this.adjustBackground();
		this.startFadeIn(this.slowFadeSpeed(), false);
	}

	update(..._args: any[]): any {
		if (this.isActive() && !this.isBusy() && this.isTriggered()) {
			this.gotoTitle();
		}
		Scene_Base.prototype.update.call(this);
	}

	stop(..._args: any[]): any {
		Scene_Base.prototype.stop.call(this);
		this.fadeOutAll();
	}

	terminate(..._args: any[]): any {
		Scene_Base.prototype.terminate.call(this);
		AudioManager.stopAll();
	}

	playGameoverMusic(..._args: any[]): any {
		AudioManager.stopBgm();
		AudioManager.stopBgs();
		AudioManager.playMe($dataSystem.gameoverMe);
	}

	createBackground(..._args: any[]): any {
		this._backSprite = new Sprite();
		this._backSprite.bitmap = ImageManager.loadSystem("GameOver");
		this.addChild(this._backSprite);
	}

	adjustBackground(..._args: any[]): any {
		this.scaleSprite(this._backSprite);
		this.centerSprite(this._backSprite);
	}

	isTriggered(..._args: any[]): any {
		return Input.isTriggered("ok") || TouchInput.isTriggered();
	}

	gotoTitle(..._args: any[]): any {
		SceneManager.goto(Scene_Title);
	}
}
