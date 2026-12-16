// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { JsonEx } from "../core/JsonEx";
import type { Game_Actor } from "../objects/GameActor";
import type { Window_EquipStatus } from "./WindowEquipStatus";
import { Window_ItemList } from "./WindowItemList";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_EquipItem extends Window_ItemList {
	[key: string]: any;

	_actor: Game_Actor;

	_slotId: number;

	_statusWindow: Window_EquipStatus;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_ItemList.prototype.initialize.call(this, rect);
		this._actor = null;
		this._slotId = 0;
	}

	maxCols(..._args: any[]): any {
		return 1;
	}

	colSpacing(..._args: any[]): any {
		return 8;
	}

	setActor(actor?: any, ..._args: any[]): any {
		if (this._actor !== actor) {
			this._actor = actor;
			this.refresh();
			this.scrollTo(0, 0);
		}
	}

	setSlotId(slotId?: any, ..._args: any[]): any {
		if (this._slotId !== slotId) {
			this._slotId = slotId;
			this.refresh();
			this.scrollTo(0, 0);
		}
	}

	includes(item?: any, ..._args: any[]): any {
		if (item === null) {
			return true;
		}
		return this._actor && this._actor.canEquip(item) && item.etypeId === this.etypeId();
	}

	etypeId(..._args: any[]): any {
		if (this._actor && this._slotId >= 0) {
			return this._actor.equipSlots()[this._slotId];
		} else {
			return 0;
		}
	}

	isEnabled(..._args: any[]): any {
		return true;
	}

	selectLast(..._args: any[]): any {
		//
	}

	setStatusWindow(statusWindow?: any, ..._args: any[]): any {
		this._statusWindow = statusWindow;
		this.callUpdateHelp();
	}

	updateHelp(..._args: any[]): any {
		Window_ItemList.prototype.updateHelp.call(this);
		if (this._actor && this._statusWindow && this._slotId >= 0) {
			const actor: any = JsonEx.makeDeepCopy(this._actor);
			actor.forceChangeEquip(this._slotId, this.item());
			this._statusWindow.setTempActor(actor);
		}
	}

	playOkSound(..._args: any[]): any {
		//
	}
}
