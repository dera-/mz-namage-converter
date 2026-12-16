// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { DataManager } from "../managers/DataManager";
import { $gameSystem } from "../managers/globals";
import { Window_Help } from "../windows/WindowHelp";
import { Window_SavefileList } from "../windows/WindowSavefileList";
import { Scene_MenuBase } from "./SceneMenuBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_File extends Scene_MenuBase {
	[key: string]: any;

	_listWindow: Window_SavefileList;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_File.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
		DataManager.loadAllSavefileImages();
		this.createHelpWindow();
		this.createListWindow();
		this._helpWindow.setText(this.helpWindowText());
	}

	helpAreaHeight(..._args: any[]): any {
		return 0;
	}

	start(..._args: any[]): any {
		Scene_MenuBase.prototype.start.call(this);
		this._listWindow.refresh();
	}

	savefileId(..._args: any[]): any {
		return this._listWindow.savefileId();
	}

	isSavefileEnabled(savefileId?: any, ..._args: any[]): any {
		return this._listWindow.isEnabled(savefileId);
	}

	createHelpWindow(..._args: any[]): any {
		const rect: any = this.helpWindowRect();
		this._helpWindow = new Window_Help(rect);
		this.addWindow(this._helpWindow);
	}

	helpWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this.mainAreaTop();
		const ww: any = Graphics.boxWidth;
		const wh: any = this.calcWindowHeight(1, false);
		return new Rectangle(wx, wy, ww, wh);
	}

	createListWindow(..._args: any[]): any {
		const rect: any = this.listWindowRect();
		this._listWindow = new Window_SavefileList(rect);
		this._listWindow.setHandler("ok", this.onSavefileOk.bind(this));
		this._listWindow.setHandler("cancel", this.popScene.bind(this));
		this._listWindow.setMode(this.mode(), this.needsAutosave());
		this._listWindow.selectSavefile(this.firstSavefileId());
		this._listWindow.refresh();
		this.addWindow(this._listWindow);
	}

	listWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this.mainAreaTop() + this._helpWindow.height;
		const ww: any = Graphics.boxWidth;
		const wh: any = this.mainAreaHeight() - this._helpWindow.height;
		return new Rectangle(wx, wy, ww, wh);
	}

	mode(..._args: any[]): any {
		return null;
	}

	needsAutosave(..._args: any[]): any {
		return $gameSystem.isAutosaveEnabled();
	}

	activateListWindow(..._args: any[]): any {
		this._listWindow.activate();
	}

	helpWindowText(..._args: any[]): any {
		return "";
	}

	firstSavefileId(..._args: any[]): any {
		return 0;
	}

	onSavefileOk(..._args: any[]): any {
		//
	}
}
