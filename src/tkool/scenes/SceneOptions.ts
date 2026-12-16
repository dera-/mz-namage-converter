// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { ConfigManager } from "../managers/ConfigManager";
import { Window_Options } from "../windows/WindowOptions";
import { Scene_MenuBase } from "./SceneMenuBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Options extends Scene_MenuBase {
	[key: string]: any;

	_optionsWindow: Window_Options;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Options.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
		this.createOptionsWindow();
	}

	terminate(..._args: any[]): any {
		Scene_MenuBase.prototype.terminate.call(this);
		ConfigManager.save();
	}

	createOptionsWindow(..._args: any[]): any {
		const rect: any = this.optionsWindowRect();
		this._optionsWindow = new Window_Options(rect);
		this._optionsWindow.setHandler("cancel", this.popScene.bind(this));
		this.addWindow(this._optionsWindow);
	}

	optionsWindowRect(..._args: any[]): any {
		const n: any = Math.min(this.maxCommands(), this.maxVisibleCommands());
		const ww: any = 400;
		const wh: any = this.calcWindowHeight(n, true);
		const wx: any = (Graphics.boxWidth - ww) / 2;
		const wy: any = (Graphics.boxHeight - wh) / 2;
		return new Rectangle(wx, wy, ww, wh);
	}

	maxCommands(..._args: any[]): any {
		// Increase this value when adding option items.
		return 7;
	}

	maxVisibleCommands(..._args: any[]): any {
		return 12;
	}
}
