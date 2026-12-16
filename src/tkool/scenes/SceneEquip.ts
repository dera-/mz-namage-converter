// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { SoundManager } from "../managers/SoundManager";
import { Window_EquipCommand } from "../windows/WindowEquipCommand";
import { Window_EquipItem } from "../windows/WindowEquipItem";
import { Window_EquipSlot } from "../windows/WindowEquipSlot";
import { Window_EquipStatus } from "../windows/WindowEquipStatus";
import { Scene_MenuBase } from "./SceneMenuBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Equip extends Scene_MenuBase {
	[key: string]: any;

	_statusWindow: Window_EquipStatus;

	_commandWindow: Window_EquipCommand;

	_slotWindow: Window_EquipSlot;

	_itemWindow: Window_EquipItem;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Equip.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
		this.createHelpWindow();
		this.createStatusWindow();
		this.createCommandWindow();
		this.createSlotWindow();
		this.createItemWindow();
		this.refreshActor();
	}

	createStatusWindow(..._args: any[]): any {
		const rect: any = this.statusWindowRect();
		this._statusWindow = new Window_EquipStatus(rect);
		this.addWindow(this._statusWindow);
	}

	statusWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this.mainAreaTop();
		const ww: any = this.statusWidth();
		const wh: any = this.mainAreaHeight();
		return new Rectangle(wx, wy, ww, wh);
	}

	createCommandWindow(..._args: any[]): any {
		const rect: any = this.commandWindowRect();
		this._commandWindow = new Window_EquipCommand(rect);
		this._commandWindow.setHelpWindow(this._helpWindow);
		this._commandWindow.setHandler("equip", this.commandEquip.bind(this));
		this._commandWindow.setHandler("optimize", this.commandOptimize.bind(this));
		this._commandWindow.setHandler("clear", this.commandClear.bind(this));
		this._commandWindow.setHandler("cancel", this.popScene.bind(this));
		this._commandWindow.setHandler("pagedown", this.nextActor.bind(this));
		this._commandWindow.setHandler("pageup", this.previousActor.bind(this));
		this.addWindow(this._commandWindow);
	}

	commandWindowRect(..._args: any[]): any {
		const wx: any = this.statusWidth();
		const wy: any = this.mainAreaTop();
		const ww: any = Graphics.boxWidth - this.statusWidth();
		const wh: any = this.calcWindowHeight(1, true);
		return new Rectangle(wx, wy, ww, wh);
	}

	createSlotWindow(..._args: any[]): any {
		const rect: any = this.slotWindowRect();
		this._slotWindow = new Window_EquipSlot(rect);
		this._slotWindow.setHelpWindow(this._helpWindow);
		this._slotWindow.setStatusWindow(this._statusWindow);
		this._slotWindow.setHandler("ok", this.onSlotOk.bind(this));
		this._slotWindow.setHandler("cancel", this.onSlotCancel.bind(this));
		this.addWindow(this._slotWindow);
	}

	slotWindowRect(..._args: any[]): any {
		const commandWindowRect: any = this.commandWindowRect();
		const wx: any = this.statusWidth();
		const wy: any = commandWindowRect.y + commandWindowRect.height;
		const ww: any = Graphics.boxWidth - this.statusWidth();
		const wh: any = this.mainAreaHeight() - commandWindowRect.height;
		return new Rectangle(wx, wy, ww, wh);
	}

	createItemWindow(..._args: any[]): any {
		const rect: any = this.itemWindowRect();
		this._itemWindow = new Window_EquipItem(rect);
		this._itemWindow.setHelpWindow(this._helpWindow);
		this._itemWindow.setStatusWindow(this._statusWindow);
		this._itemWindow.setHandler("ok", this.onItemOk.bind(this));
		this._itemWindow.setHandler("cancel", this.onItemCancel.bind(this));
		this._itemWindow.hide();
		this._slotWindow.setItemWindow(this._itemWindow);
		this.addWindow(this._itemWindow);
	}

	itemWindowRect(..._args: any[]): any {
		return this.slotWindowRect();
	}

	statusWidth(..._args: any[]): any {
		return 312;
	}

	needsPageButtons(..._args: any[]): any {
		return true;
	}

	arePageButtonsEnabled(..._args: any[]): any {
		return !(this._itemWindow && this._itemWindow.active);
	}

	refreshActor(..._args: any[]): any {
		const actor: any = this.actor();
		this._statusWindow.setActor(actor);
		this._slotWindow.setActor(actor);
		this._itemWindow.setActor(actor);
	}

	commandEquip(..._args: any[]): any {
		this._slotWindow.activate();
		this._slotWindow.select(0);
	}

	commandOptimize(..._args: any[]): any {
		SoundManager.playEquip();
		this.actor().optimizeEquipments();
		this._statusWindow.refresh();
		this._slotWindow.refresh();
		this._commandWindow.activate();
	}

	commandClear(..._args: any[]): any {
		SoundManager.playEquip();
		this.actor().clearEquipments();
		this._statusWindow.refresh();
		this._slotWindow.refresh();
		this._commandWindow.activate();
	}

	onSlotOk(..._args: any[]): any {
		this._slotWindow.hide();
		this._itemWindow.show();
		this._itemWindow.activate();
		this._itemWindow.forceSelect(0);
	}

	onSlotCancel(..._args: any[]): any {
		this._slotWindow.deselect();
		this._commandWindow.activate();
	}

	onItemOk(..._args: any[]): any {
		SoundManager.playEquip();
		this.executeEquipChange();
		this.hideItemWindow();
		this._slotWindow.refresh();
		this._itemWindow.refresh();
		this._statusWindow.refresh();
	}

	executeEquipChange(..._args: any[]): any {
		const actor: any = this.actor();
		const slotId: any = this._slotWindow.index();
		const item: any = this._itemWindow.item();
		actor.changeEquip(slotId, item);
	}

	onItemCancel(..._args: any[]): any {
		this.hideItemWindow();
	}

	onActorChange(..._args: any[]): any {
		Scene_MenuBase.prototype.onActorChange.call(this);
		this.refreshActor();
		this.hideItemWindow();
		this._slotWindow.deselect();
		this._slotWindow.deactivate();
		this._commandWindow.activate();
	}

	hideItemWindow(..._args: any[]): any {
		this._slotWindow.show();
		this._slotWindow.activate();
		this._itemWindow.hide();
		this._itemWindow.deselect();
	}
}
