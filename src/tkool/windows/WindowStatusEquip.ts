// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { ColorManager } from "../managers/ColorManager";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_StatusEquip extends Window_StatusBase {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_StatusBase.prototype.initialize.call(this, rect);
		this._actor = null;
	}

	setActor(actor?: any, ..._args: any[]): any {
		if (this._actor !== actor) {
			this._actor = actor;
			this.refresh();
		}
	}

	maxItems(..._args: any[]): any {
		return this._actor ? this._actor.equipSlots().length : 0;
	}

	itemHeight(..._args: any[]): any {
		return this.lineHeight();
	}

	drawItem(index?: any, ..._args: any[]): any {
		const rect: any = this.itemLineRect(index);
		const equips: any = this._actor.equips();
		const item: any = equips[index];
		const slotName: any = this.actorSlotName(this._actor, index);
		const sw: any = 138;
		this.changeTextColor(ColorManager.systemColor());
		this.drawText(slotName, rect.x, rect.y, sw, rect.height);
		this.drawItemName(item, rect.x + sw, rect.y, rect.width - sw);
	}

	drawItemBackground(..._args: any[]): any {
		//
	}
}
