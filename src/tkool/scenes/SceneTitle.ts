// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Bitmap } from "../core/Bitmap";
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { Sprite } from "../core/Sprite";
import { AudioManager } from "../managers/AudioManager";
import { DataManager } from "../managers/DataManager";
import { $dataSystem } from "../managers/globals";
import { $gameSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { SceneManager } from "../managers/SceneManager";
import { Window_TitleCommand } from "../windows/WindowTitleCommand";
import { Scene_Base } from "./SceneBase";
import { Scene_Load } from "./SceneLoad";
import { Scene_Map } from "./SceneMap";
import { Scene_Options } from "./SceneOptions";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Title extends Scene_Base {
	[key: string]: any;

	_backSprite1: Sprite;

	_backSprite2: Sprite;

	_commandWindow: Window_TitleCommand;

	_gameTitleSprite: Sprite;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Title.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_Base.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_Base.prototype.create.call(this);
		this.createBackground();
		this.createForeground();
		this.createWindowLayer();
		this.createCommandWindow();
	}

	start(..._args: any[]): any {
		Scene_Base.prototype.start.call(this);
		SceneManager.clearStack();
		this.adjustBackground();
		this.playTitleMusic();
		this.startFadeIn(this.fadeSpeed(), false);
	}

	update(..._args: any[]): any {
		if (!this.isBusy()) {
			this._commandWindow.open();
		}
		Scene_Base.prototype.update.call(this);
	}

	isBusy(..._args: any[]): any {
		return this._commandWindow.isClosing() || Scene_Base.prototype.isBusy.call(this);
	}

	terminate(..._args: any[]): any {
		Scene_Base.prototype.terminate.call(this);
		SceneManager.snapForBackground();
		if (this._gameTitleSprite) {
			this._gameTitleSprite.bitmap.destroy();
		}
	}

	createBackground(..._args: any[]): any {
		this._backSprite1 = new Sprite(ImageManager.loadTitle1($dataSystem.title1Name));
		this._backSprite2 = new Sprite(ImageManager.loadTitle2($dataSystem.title2Name));
		this.addChild(this._backSprite1);
		this.addChild(this._backSprite2);
	}

	createForeground(..._args: any[]): any {
		this._gameTitleSprite = new Sprite(new Bitmap(Graphics.width, Graphics.height));
		this.addChild(this._gameTitleSprite);
		if ($dataSystem.optDrawTitle) {
			this.drawGameTitle();
		}
	}

	drawGameTitle(..._args: any[]): any {
		const x: any = 20;
		const y: any = Graphics.height / 4;
		const maxWidth: any = Graphics.width - x * 2;
		const text: any = $dataSystem.gameTitle;
		const bitmap: any = this._gameTitleSprite.bitmap;
		bitmap.fontFace = $gameSystem.mainFontFace();
		bitmap.outlineColor = "black";
		bitmap.outlineWidth = 8;
		bitmap.fontSize = 72;
		bitmap.drawText(text, x, y, maxWidth, 48, "center");
	}

	adjustBackground(..._args: any[]): any {
		this.scaleSprite(this._backSprite1);
		this.scaleSprite(this._backSprite2);
		this.centerSprite(this._backSprite1);
		this.centerSprite(this._backSprite2);
	}

	createCommandWindow(..._args: any[]): any {
		const background: any = $dataSystem.titleCommandWindow.background;
		const rect: any = this.commandWindowRect();
		this._commandWindow = new Window_TitleCommand(rect);
		this._commandWindow.setBackgroundType(background);
		this._commandWindow.setHandler("newGame", this.commandNewGame.bind(this));
		this._commandWindow.setHandler("continue", this.commandContinue.bind(this));
		this._commandWindow.setHandler("options", this.commandOptions.bind(this));
		this.addWindow(this._commandWindow);
	}

	commandWindowRect(..._args: any[]): any {
		const offsetX: any = $dataSystem.titleCommandWindow.offsetX;
		const offsetY: any = $dataSystem.titleCommandWindow.offsetY;
		const ww: any = this.mainCommandWidth();
		const wh: any = this.calcWindowHeight(3, true);
		const wx: any = (Graphics.boxWidth - ww) / 2 + offsetX;
		const wy: any = Graphics.boxHeight - wh - 96 + offsetY;
		return new Rectangle(wx, wy, ww, wh);
	}

	commandNewGame(..._args: any[]): any {
		DataManager.setupNewGame();
		this._commandWindow.close();
		this.fadeOutAll();
		SceneManager.goto(Scene_Map);
	}

	commandContinue(..._args: any[]): any {
		this._commandWindow.close();
		SceneManager.push(Scene_Load);
	}

	commandOptions(..._args: any[]): any {
		this._commandWindow.close();
		SceneManager.push(Scene_Options);
	}

	playTitleMusic(..._args: any[]): any {
		AudioManager.playBgm($dataSystem.titleBgm);
		AudioManager.stopBgs();
		AudioManager.stopMe();
	}
}
