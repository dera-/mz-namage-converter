// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { ScreenSprite } from "../core/ScreenSprite";
import { Stage } from "../core/Stage";
import { Utils } from "../core/Utils";
import { WindowLayer } from "../core/WindowLayer";
import { AudioManager } from "../managers/AudioManager";
import { DataManager } from "../managers/DataManager";
import { $gameParty } from "../managers/globals";
import { $gameSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { SceneManager } from "../managers/SceneManager";
import { Window_Base } from "../windows/WindowBase";
import { Window_Selectable } from "../windows/WindowSelectable";
import { Scene_Gameover } from "./SceneGameOver";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Base extends Stage {
	[key: string]: any;

	thisSceneLoaded: boolean;

	_windowLayer: WindowLayer;

	_fadeSprite: ScreenSprite;

	_active: boolean;

	_fadeSign: number;

	_fadeDuration: number;

	_imageReservationId: number;

	constructor(..._args: any[]) {
		super();
		this.thisSceneLoaded = false;
		if (Object.getPrototypeOf(this) === Scene_Base.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]) {
		super.initialize();
		this._active = false;
		this._started = false;
		this._fadeSign = 0;
		this._fadeDuration = 0;
		this._fadeSprite = null;
		this._imageReservationId = Utils.generateRuntimeId();
	}

	attachReservation(..._args: any[]) {
		ImageManager.setDefaultReservationId(this._imageReservationId);
	}

	detachReservation(..._args: any[]) {
		ImageManager.releaseReservation(this._imageReservationId);
	}

	isReady(..._args: any[]) {
		return ImageManager.isReady();
	}

	update(..._args: any[]) {
		this.updateFade();
		this.updateChildren();
	}

	terminate(..._args: any[]) {
		//
	}

	createWindowLayer(..._args: any[]) {
		const width: any = Graphics.boxWidth;
		const height: any = Graphics.boxHeight;
		const x: any = (Graphics.width - width) / 2;
		const y: any = (Graphics.height - height) / 2;
		this._windowLayer = new WindowLayer();
		this._windowLayer.move(x, y, width, height);
		this.addChild(this._windowLayer);
	}

	startFadeIn(duration: number, white: any, ..._args: any[]) {
		this.createFadeSprite(white);
		this._fadeSign = 1;
		this._fadeDuration = duration || 30;
		this._fadeSprite.opacity = 255;
	}

	startFadeOut(duration: number, white?: any, ..._args: any[]) {
		this.createFadeSprite(white);
		this._fadeSign = -1;
		this._fadeDuration = duration || 30;
		this._fadeSprite.opacity = 0;
	}

	createFadeSprite(white: boolean, ..._args: any[]) {
		if (!this._fadeSprite) {
			this._fadeSprite = new ScreenSprite(white ? "white" : "black");
			this.addChild(this._fadeSprite);
		}
		if (white) {
			this._fadeSprite.setWhite();
		} else {
			this._fadeSprite.setBlack();
		}
	}

	updateFade(..._args: any[]) {
		if (this._fadeDuration > 0) {
			const d: any = this._fadeDuration;
			if (this._fadeSign > 0) {
				this._fadeSprite.opacity -= this._fadeSprite.opacity / d;
			} else {
				this._fadeSprite.opacity += (255 - this._fadeSprite.opacity) / d;
			}
			this._fadeDuration--;
		}
	}

	updateChildren(..._args: any[]) {
		// if (! this.children) {
		// 	return;
		// }
		// this.children.forEach((_child) => {
		// 	const child = _child as any;
		// 	if (child.__update) {
		// 		child.__update();
		// 	}
		// 	if (child.updateTransform) {
		// 		child.updateTransform();
		// 	}
		// });
		const children: any = this._root.children;
		if (!children) {
			return;
		}
		children.forEach((child: any) => {
			if (child.update) {
				child.update();
			}
			if (child.updateTransform) {
				child.updateTransform();
			}
		});
	}

	assetLoadHandler(
		_asset: g.Asset,
		_assetManager: g.AssetManager,
		_holder: g.AssetHolder<g.SceneRequestAssetHandler>,
		..._args: any[]
	): number {
		return 0;
	}

	create(..._args: any[]): any {
		//
	}

	isActive(..._args: any[]): any {
		return this._active;
	}

	start(..._args: any[]): any {
		this._started = true;
		this._active = true;
	}

	stop(..._args: any[]): any {
		this._active = false;
	}

	isStarted(..._args: any[]): any {
		return this._started;
	}

	isBusy(..._args: any[]): any {
		return this.isFading();
	}

	isFading(..._args: any[]): any {
		return this._fadeDuration > 0;
	}

	addWindow(window?: any, ..._args: any[]): any {
		this._windowLayer.addChild(window);
	}

	createColorFilter(..._args: any[]): any {
		// Handled by the Akashic platform adapter.
	}

	updateColorFilter(..._args: any[]): any {
		// Handled by the Akashic platform adapter.
	}

	popScene(..._args: any[]): any {
		SceneManager.pop();
	}

	checkGameover(..._args: any[]): any {
		if ($gameParty.isAllDead()) {
			SceneManager.goto(Scene_Gameover);
		}
	}

	fadeOutAll(..._args: any[]): any {
		const time: any = this.slowFadeSpeed() / 60;
		AudioManager.fadeOutBgm(time);
		AudioManager.fadeOutBgs(time);
		AudioManager.fadeOutMe(time);
		this.startFadeOut(this.slowFadeSpeed());
	}

	fadeSpeed(..._args: any[]): any {
		return 24;
	}

	slowFadeSpeed(..._args: any[]): any {
		return this.fadeSpeed() * 2;
	}

	scaleSprite(sprite?: any, ..._args: any[]): any {
		const ratioX: any = Graphics.width / sprite.bitmap.width;
		const ratioY: any = Graphics.height / sprite.bitmap.height;
		const scale: any = Math.max(ratioX, ratioY, 1.0);
		sprite.scale.x = scale;
		sprite.scale.y = scale;
	}

	centerSprite(sprite?: any, ..._args: any[]): any {
		sprite.x = Graphics.width / 2;
		sprite.y = Graphics.height / 2;
		sprite.anchor.x = 0.5;
		sprite.anchor.y = 0.5;
	}

	isBottomHelpMode(..._args: any[]): any {
		return true;
	}

	isBottomButtonMode(..._args: any[]): any {
		return false;
	}

	isRightInputMode(..._args: any[]): any {
		return true;
	}

	mainCommandWidth(..._args: any[]): any {
		return 240;
	}

	buttonAreaTop(..._args: any[]): any {
		if (this.isBottomButtonMode()) {
			return Graphics.boxHeight - this.buttonAreaHeight();
		} else {
			return 0;
		}
	}

	buttonAreaBottom(..._args: any[]): any {
		return this.buttonAreaTop() + this.buttonAreaHeight();
	}

	buttonAreaHeight(..._args: any[]): any {
		return 52;
	}

	buttonY(..._args: any[]): any {
		const offsetY: any = Math.floor((this.buttonAreaHeight() - 48) / 2);
		return this.buttonAreaTop() + offsetY;
	}

	calcWindowHeight(numLines?: any, selectable?: any, ..._args: any[]): any {
		if (selectable) {
			return Window_Selectable.prototype.fittingHeight(numLines);
		} else {
			return Window_Base.prototype.fittingHeight(numLines);
		}
	}

	requestAutosave(..._args: any[]): any {
		if (this.isAutosaveEnabled()) {
			this.executeAutosave();
		}
	}

	isAutosaveEnabled(..._args: any[]): any {
		return !DataManager.isBattleTest() && !DataManager.isEventTest() && $gameSystem.isAutosaveEnabled() && $gameSystem.isSaveEnabled();
	}

	executeAutosave(..._args: any[]): any {
		$gameSystem.onBeforeSave();
		DataManager.saveGame(0)
			.then(() => this.onAutosaveSuccess())
			.catch(() => this.onAutosaveFailure());
	}

	onAutosaveSuccess(..._args: any[]): any {
		//
	}

	onAutosaveFailure(..._args: any[]): any {
		//
	}
}
