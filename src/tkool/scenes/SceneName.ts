// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { $gameActors } from "../managers/globals";
import { $gameSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { Window_NameEdit } from "../windows/WindowNameEdit";
import { Window_NameInput } from "../windows/WindowNameInput";
import { Scene_MenuBase } from "./SceneMenuBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Name extends Scene_MenuBase {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
		if (Object.getPrototypeOf(this) === Scene_Name.prototype) this.initialize(...args);
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	prepare(actorId?: any, maxLength?: any, ..._args: any[]): any {
		this._actorId = actorId;
		this._maxLength = maxLength;
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
		this._actor = $gameActors.actor(this._actorId);
		this.createEditWindow();
		this.createInputWindow();
	}

	start(..._args: any[]): any {
		Scene_MenuBase.prototype.start.call(this);
		this._editWindow.refresh();
	}

	createEditWindow(..._args: any[]): any {
		const rect: any = this.editWindowRect();
		this._editWindow = new Window_NameEdit(rect);
		this._editWindow.setup(this._actor, this._maxLength);
		this.addWindow(this._editWindow);
	}

	editWindowRect(..._args: any[]): any {
		const inputWindowHeight: any = this.calcWindowHeight(9, true);
		const padding: any = $gameSystem.windowPadding();
		const ww: any = 600;
		const wh: any = ImageManager.standardFaceHeight + padding * 2;
		const wx: any = (Graphics.boxWidth - ww) / 2;
		const wy: any = (Graphics.boxHeight - (wh + inputWindowHeight + 8)) / 2;
		return new Rectangle(wx, wy, ww, wh);
	}

	createInputWindow(..._args: any[]): any {
		const rect: any = this.inputWindowRect();
		this._inputWindow = new Window_NameInput(rect);
		this._inputWindow.setEditWindow(this._editWindow);
		this._inputWindow.setHandler("ok", this.onInputOk.bind(this));
		this.addWindow(this._inputWindow);
	}

	inputWindowRect(..._args: any[]): any {
		const wx: any = this._editWindow.x;
		const wy: any = this._editWindow.y + this._editWindow.height + 8;
		const ww: any = this._editWindow.width;
		const wh: any = this.calcWindowHeight(9, true);
		return new Rectangle(wx, wy, ww, wh);
	}

	onInputOk(..._args: any[]): any {
		this._actor.setName(this._editWindow.name());
		this.popScene();
	}
}
