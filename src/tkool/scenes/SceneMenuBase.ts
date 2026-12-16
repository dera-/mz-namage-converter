// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { Sprite } from "../core/Sprite";
import { ConfigManager } from "../managers/ConfigManager";
import { $gameParty } from "../managers/globals";
import { SceneManager } from "../managers/SceneManager";
import { SoundManager } from "../managers/SoundManager";
import type { Game_Actor } from "../objects/GameActor";
import { Sprite_Button } from "../sprites/SpriteButton";
import { Window_Help } from "../windows/WindowHelp";
import { Scene_Base } from "./SceneBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_MenuBase extends Scene_Base {
	[key: string]: any;

	_actor: Game_Actor;

	_backgroundSprite: Sprite;

	_helpWindow: Window_Help;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_MenuBase.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_Base.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_Base.prototype.create.call(this);
		this.createBackground();
		this.updateActor();
		this.createWindowLayer();
		this.createButtons();
	}

	update(..._args: any[]): any {
		Scene_Base.prototype.update.call(this);
		this.updatePageButtons();
	}

	helpAreaTop(..._args: any[]): any {
		if (this.isBottomHelpMode()) {
			return this.mainAreaBottom();
		} else if (this.isBottomButtonMode()) {
			return 0;
		} else {
			return this.buttonAreaBottom();
		}
	}

	helpAreaBottom(..._args: any[]): any {
		return this.helpAreaTop() + this.helpAreaHeight();
	}

	helpAreaHeight(..._args: any[]): any {
		return this.calcWindowHeight(2, false);
	}

	mainAreaTop(..._args: any[]): any {
		if (!this.isBottomHelpMode()) {
			return this.helpAreaBottom();
		} else if (this.isBottomButtonMode()) {
			return 0;
		} else {
			return this.buttonAreaBottom();
		}
	}

	mainAreaBottom(..._args: any[]): any {
		return this.mainAreaTop() + this.mainAreaHeight();
	}

	mainAreaHeight(..._args: any[]): any {
		return Graphics.boxHeight - this.buttonAreaHeight() - this.helpAreaHeight();
	}

	actor(..._args: any[]): any {
		return this._actor;
	}

	updateActor(..._args: any[]): any {
		this._actor = $gameParty.menuActor();
	}

	createBackground(..._args: any[]): any {
		this._backgroundFilter = null;
		this._backgroundSprite = new Sprite();
		this._backgroundSprite.bitmap = SceneManager.backgroundBitmap();
		this._backgroundSprite.filters = [this._backgroundFilter];
		this.addChild(this._backgroundSprite);
		this.setBackgroundOpacity(192);
	}

	setBackgroundOpacity(opacity?: any, ..._args: any[]): any {
		this._backgroundSprite.opacity = opacity;
	}

	createHelpWindow(..._args: any[]): any {
		const rect: any = this.helpWindowRect();
		this._helpWindow = new Window_Help(rect);
		this.addWindow(this._helpWindow);
	}

	helpWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this.helpAreaTop();
		const ww: any = Graphics.boxWidth;
		const wh: any = this.helpAreaHeight();
		return new Rectangle(wx, wy, ww, wh);
	}

	createButtons(..._args: any[]): any {
		if (ConfigManager.touchUI) {
			if (this.needsCancelButton()) {
				this.createCancelButton();
			}
			if (this.needsPageButtons()) {
				this.createPageButtons();
			}
		}
	}

	needsCancelButton(..._args: any[]): any {
		return true;
	}

	createCancelButton(..._args: any[]): any {
		this._cancelButton = new Sprite_Button("cancel");
		this._cancelButton.x = Graphics.boxWidth - this._cancelButton.width - 4;
		this._cancelButton.y = this.buttonY();
		this.addWindow(this._cancelButton);
	}

	needsPageButtons(..._args: any[]): any {
		return false;
	}

	createPageButtons(..._args: any[]): any {
		this._pageupButton = new Sprite_Button("pageup");
		this._pageupButton.x = 4;
		this._pageupButton.y = this.buttonY();
		const pageupRight: any = this._pageupButton.x + this._pageupButton.width;
		this._pagedownButton = new Sprite_Button("pagedown");
		this._pagedownButton.x = pageupRight + 4;
		this._pagedownButton.y = this.buttonY();
		this.addWindow(this._pageupButton);
		this.addWindow(this._pagedownButton);
		this._pageupButton.setClickHandler(this.previousActor.bind(this));
		this._pagedownButton.setClickHandler(this.nextActor.bind(this));
	}

	updatePageButtons(..._args: any[]): any {
		if (this._pageupButton && this._pagedownButton) {
			const enabled: any = this.arePageButtonsEnabled();
			this._pageupButton.visible = enabled;
			this._pagedownButton.visible = enabled;
		}
	}

	arePageButtonsEnabled(..._args: any[]): any {
		return true;
	}

	nextActor(..._args: any[]): any {
		$gameParty.makeMenuActorNext();
		this.updateActor();
		this.onActorChange();
	}

	previousActor(..._args: any[]): any {
		$gameParty.makeMenuActorPrevious();
		this.updateActor();
		this.onActorChange();
	}

	onActorChange(..._args: any[]): any {
		SoundManager.playCursor();
	}
}
