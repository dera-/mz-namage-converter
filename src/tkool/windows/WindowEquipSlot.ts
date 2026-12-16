// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { ColorManager } from "../managers/ColorManager";
import type { Game_Actor } from "../objects/GameActor";
import type { Window_EquipItem } from "./WindowEquipItem";
import type { Window_EquipStatus } from "./WindowEquipStatus";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_EquipSlot extends Window_StatusBase {
	[key: string]: any;

	_actor: Game_Actor;

	_itemWindow: Window_EquipItem;

	_statusWindow: Window_EquipStatus;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_StatusBase.prototype.initialize.call(this, rect);
		this._actor = null;
		this.refresh();
	}

	setActor(actor?: any, ..._args: any[]): any {
		if (this._actor !== actor) {
			this._actor = actor;
			this.refresh();
		}
	}

	update(..._args: any[]): any {
		Window_StatusBase.prototype.update.call(this);
		if (this._itemWindow) {
			this._itemWindow.setSlotId(this.index());
		}
	}

	maxItems(..._args: any[]): any {
		return this._actor ? this._actor.equipSlots().length : 0;
	}

	item(..._args: any[]): any {
		return this.itemAt(this.index());
	}

	itemAt(index?: any, ..._args: any[]): any {
		return this._actor ? this._actor.equips()[index] : null;
	}

	drawItem(index?: any, ..._args: any[]): any {
		if (this._actor) {
			const slotName: any = this.actorSlotName(this._actor, index);
			const item: any = this.itemAt(index);
			const slotNameWidth: any = this.slotNameWidth();
			const rect: any = this.itemLineRect(index);
			const itemWidth: any = rect.width - slotNameWidth;
			this.changeTextColor(ColorManager.systemColor());
			this.changePaintOpacity(this.isEnabled(index));
			this.drawText(slotName, rect.x, rect.y, slotNameWidth, rect.height);
			this.drawItemName(item, rect.x + slotNameWidth, rect.y, itemWidth);
			this.changePaintOpacity(true);
		}
	}

	slotNameWidth(..._args: any[]): any {
		return 138;
	}

	isEnabled(index?: any, ..._args: any[]): any {
		return this._actor ? this._actor.isEquipChangeOk(index) : false;
	}

	isCurrentItemEnabled(..._args: any[]): any {
		return this.isEnabled(this.index());
	}

	setStatusWindow(statusWindow?: any, ..._args: any[]): any {
		this._statusWindow = statusWindow;
		this.callUpdateHelp();
	}

	setItemWindow(itemWindow?: any, ..._args: any[]): any {
		this._itemWindow = itemWindow;
	}

	updateHelp(..._args: any[]): any {
		Window_StatusBase.prototype.updateHelp.call(this);
		this.setHelpWindowItem(this.item());
		if (this._statusWindow) {
			this._statusWindow.setTempActor(null);
		}
	}
}
