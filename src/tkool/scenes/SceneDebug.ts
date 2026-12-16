// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { Window_Base } from "../windows/WindowBase";
import { Window_DebugEdit } from "../windows/WindowDebugEdit";
import { Window_DebugRange } from "../windows/WindowDebugRange";
import { Scene_MenuBase } from "./SceneMenuBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Debug extends Scene_MenuBase {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
		if (Object.getPrototypeOf(this) === Scene_Debug.prototype) this.initialize(...args);
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
		this.createRangeWindow();
		this.createEditWindow();
		this.createDebugHelpWindow();
	}

	needsCancelButton(..._args: any[]): any {
		return false;
	}

	createRangeWindow(..._args: any[]): any {
		const rect: any = this.rangeWindowRect();
		this._rangeWindow = new Window_DebugRange(rect);
		this._rangeWindow.setHandler("ok", this.onRangeOk.bind(this));
		this._rangeWindow.setHandler("cancel", this.popScene.bind(this));
		this.addWindow(this._rangeWindow);
	}

	rangeWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = 0;
		const ww: any = 246;
		const wh: any = Graphics.boxHeight;
		return new Rectangle(wx, wy, ww, wh);
	}

	createEditWindow(..._args: any[]): any {
		const rect: any = this.editWindowRect();
		this._editWindow = new Window_DebugEdit(rect);
		this._editWindow.setHandler("cancel", this.onEditCancel.bind(this));
		this._rangeWindow.setEditWindow(this._editWindow);
		this.addWindow(this._editWindow);
	}

	editWindowRect(..._args: any[]): any {
		const wx: any = this._rangeWindow.width;
		const wy: any = 0;
		const ww: any = Graphics.boxWidth - wx;
		const wh: any = this.calcWindowHeight(10, true);
		return new Rectangle(wx, wy, ww, wh);
	}

	createDebugHelpWindow(..._args: any[]): any {
		const rect: any = this.debugHelpWindowRect();
		this._debugHelpWindow = new Window_Base(rect);
		this.addWindow(this._debugHelpWindow);
	}

	debugHelpWindowRect(..._args: any[]): any {
		const wx: any = this._editWindow.x;
		const wy: any = this._editWindow.height;
		const ww: any = this._editWindow.width;
		const wh: any = Graphics.boxHeight - wy;
		return new Rectangle(wx, wy, ww, wh);
	}

	onRangeOk(..._args: any[]): any {
		this._editWindow.activate();
		this._editWindow.select(0);
		this.refreshHelpWindow();
	}

	onEditCancel(..._args: any[]): any {
		this._rangeWindow.activate();
		this._editWindow.deselect();
		this.refreshHelpWindow();
	}

	refreshHelpWindow(..._args: any[]): any {
		const helpWindow: any = this._debugHelpWindow;
		helpWindow.contents.clear();
		if (this._editWindow.active) {
			const rect: any = helpWindow.baseTextRect();
			helpWindow.drawTextEx(this.helpText(), rect.x, rect.y, rect.width);
		}
	}

	helpText(..._args: any[]): any {
		if (this._rangeWindow.mode() === "switch") {
			return "Enter : ON / OFF";
		} else {
			return "Left     :  -1    Pageup   : -10\n" + "Right    :  +1    Pagedown : +10";
		}
	}
}
