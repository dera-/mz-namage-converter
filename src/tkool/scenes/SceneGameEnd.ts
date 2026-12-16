// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { SceneManager } from "../managers/SceneManager";
import { Window_GameEnd } from "../windows/WindowGameEnd";
import { Window_TitleCommand } from "../windows/WindowTitleCommand";
import { Scene_MenuBase } from "./SceneMenuBase";
import { Scene_Title } from "./SceneTitle";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_GameEnd extends Scene_MenuBase {
	[key: string]: any;

	_commandWindow: Window_GameEnd;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_GameEnd.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
		this.createCommandWindow();
	}

	stop(..._args: any[]): any {
		Scene_MenuBase.prototype.stop.call(this);
		this._commandWindow.close();
	}

	createBackground(..._args: any[]): any {
		Scene_MenuBase.prototype.createBackground.call(this);
		this.setBackgroundOpacity(128);
	}

	createCommandWindow(..._args: any[]): any {
		const rect: any = this.commandWindowRect();
		this._commandWindow = new Window_GameEnd(rect);
		this._commandWindow.setHandler("toTitle", this.commandToTitle.bind(this));
		this._commandWindow.setHandler("cancel", this.popScene.bind(this));
		this.addWindow(this._commandWindow);
	}

	commandWindowRect(..._args: any[]): any {
		const ww: any = this.mainCommandWidth();
		const wh: any = this.calcWindowHeight(2, true);
		const wx: any = (Graphics.boxWidth - ww) / 2;
		const wy: any = (Graphics.boxHeight - wh) / 2;
		return new Rectangle(wx, wy, ww, wh);
	}

	commandToTitle(..._args: any[]): any {
		this.fadeOutAll();
		SceneManager.goto(Scene_Title);
		Window_TitleCommand.initCommandPosition();
	}
}
