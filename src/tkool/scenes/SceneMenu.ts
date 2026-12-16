// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { $gameParty } from "../managers/globals";
import { SceneManager } from "../managers/SceneManager";
import { Window_Gold } from "../windows/WindowGold";
import { Window_MenuCommand } from "../windows/WindowMenuCommand";
import { Window_MenuStatus } from "../windows/WindowMenuStatus";
import { Scene_Equip } from "./SceneEquip";
import { Scene_GameEnd } from "./SceneGameEnd";
import { Scene_Item } from "./SceneItem";
import { Scene_MenuBase } from "./SceneMenuBase";
import { Scene_Options } from "./SceneOptions";
import { Scene_Save } from "./SceneSave";
import { Scene_Skill } from "./SceneSkill";
import { Scene_Status } from "./SceneStatus";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Menu extends Scene_MenuBase {
	[key: string]: any;

	_statusWindow: Window_MenuStatus;

	_commandWindow: Window_MenuCommand;

	_goldWindow: Window_Gold;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Menu.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	helpAreaHeight(..._args: any[]): any {
		return 0;
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
		this.createCommandWindow();
		this.createGoldWindow();
		this.createStatusWindow();
	}

	start(..._args: any[]): any {
		Scene_MenuBase.prototype.start.call(this);
		this._statusWindow.refresh();
	}

	createCommandWindow(..._args: any[]): any {
		const rect: any = this.commandWindowRect();
		const commandWindow: any = new Window_MenuCommand(rect);
		commandWindow.setHandler("item", this.commandItem.bind(this));
		commandWindow.setHandler("skill", this.commandPersonal.bind(this));
		commandWindow.setHandler("equip", this.commandPersonal.bind(this));
		commandWindow.setHandler("status", this.commandPersonal.bind(this));
		commandWindow.setHandler("formation", this.commandFormation.bind(this));
		commandWindow.setHandler("options", this.commandOptions.bind(this));
		commandWindow.setHandler("save", this.commandSave.bind(this));
		commandWindow.setHandler("gameEnd", this.commandGameEnd.bind(this));
		commandWindow.setHandler("cancel", this.popScene.bind(this));
		this.addWindow(commandWindow);
		this._commandWindow = commandWindow;
	}

	commandWindowRect(..._args: any[]): any {
		const ww: any = this.mainCommandWidth();
		const wh: any = this.mainAreaHeight() - this.goldWindowRect().height;
		const wx: any = this.isRightInputMode() ? Graphics.boxWidth - ww : 0;
		const wy: any = this.mainAreaTop();
		return new Rectangle(wx, wy, ww, wh);
	}

	createGoldWindow(..._args: any[]): any {
		const rect: any = this.goldWindowRect();
		this._goldWindow = new Window_Gold(rect);
		this.addWindow(this._goldWindow);
	}

	goldWindowRect(..._args: any[]): any {
		const ww: any = this.mainCommandWidth();
		const wh: any = this.calcWindowHeight(1, true);
		const wx: any = this.isRightInputMode() ? Graphics.boxWidth - ww : 0;
		const wy: any = this.mainAreaBottom() - wh;
		return new Rectangle(wx, wy, ww, wh);
	}

	createStatusWindow(..._args: any[]): any {
		const rect: any = this.statusWindowRect();
		this._statusWindow = new Window_MenuStatus(rect);
		this.addWindow(this._statusWindow);
	}

	statusWindowRect(..._args: any[]): any {
		const ww: any = Graphics.boxWidth - this.mainCommandWidth();
		const wh: any = this.mainAreaHeight();
		const wx: any = this.isRightInputMode() ? 0 : Graphics.boxWidth - ww;
		const wy: any = this.mainAreaTop();
		return new Rectangle(wx, wy, ww, wh);
	}

	commandItem(..._args: any[]): any {
		SceneManager.push(Scene_Item);
	}

	commandPersonal(..._args: any[]): any {
		this._statusWindow.setFormationMode(false);
		this._statusWindow.selectLast();
		this._statusWindow.activate();
		this._statusWindow.setHandler("ok", this.onPersonalOk.bind(this));
		this._statusWindow.setHandler("cancel", this.onPersonalCancel.bind(this));
	}

	commandFormation(..._args: any[]): any {
		this._statusWindow.setFormationMode(true);
		this._statusWindow.selectLast();
		this._statusWindow.activate();
		this._statusWindow.setHandler("ok", this.onFormationOk.bind(this));
		this._statusWindow.setHandler("cancel", this.onFormationCancel.bind(this));
	}

	commandOptions(..._args: any[]): any {
		SceneManager.push(Scene_Options);
	}

	commandSave(..._args: any[]): any {
		SceneManager.push(Scene_Save);
	}

	commandGameEnd(..._args: any[]): any {
		SceneManager.push(Scene_GameEnd);
	}

	onPersonalOk(..._args: any[]): any {
		switch (this._commandWindow.currentSymbol()) {
			case "skill":
				SceneManager.push(Scene_Skill);
				break;
			case "equip":
				SceneManager.push(Scene_Equip);
				break;
			case "status":
				SceneManager.push(Scene_Status);
				break;
		}
	}

	onPersonalCancel(..._args: any[]): any {
		this._statusWindow.deselect();
		this._commandWindow.activate();
	}

	onFormationOk(..._args: any[]): any {
		const index: any = this._statusWindow.index();
		const pendingIndex: any = this._statusWindow.pendingIndex();
		if (pendingIndex >= 0) {
			$gameParty.swapOrder(index, pendingIndex);
			this._statusWindow.setPendingIndex(-1);
			this._statusWindow.redrawItem(index);
		} else {
			this._statusWindow.setPendingIndex(index);
		}
		this._statusWindow.activate();
	}

	onFormationCancel(..._args: any[]): any {
		if (this._statusWindow.pendingIndex() >= 0) {
			this._statusWindow.setPendingIndex(-1);
			this._statusWindow.activate();
		} else {
			this._statusWindow.deselect();
			this._commandWindow.activate();
		}
	}
}
