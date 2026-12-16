// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { ColorManager } from "../managers/ColorManager";
import type { Game_Actor } from "../objects/GameActor";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_SkillList extends Window_Selectable {
	[key: string]: any;

	_actor: Game_Actor;

	_stypeId: number;

	_data: any[];

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this._actor = null;
		this._stypeId = 0;
		this._data = [];
	}

	setActor(actor?: any, ..._args: any[]): any {
		if (this._actor !== actor) {
			this._actor = actor;
			this.refresh();
			this.scrollTo(0, 0);
		}
	}

	setStypeId(stypeId?: any, ..._args: any[]): any {
		if (this._stypeId !== stypeId) {
			this._stypeId = stypeId;
			this.refresh();
			this.scrollTo(0, 0);
		}
	}

	maxCols(..._args: any[]): any {
		return 2;
	}

	colSpacing(..._args: any[]): any {
		return 16;
	}

	maxItems(..._args: any[]): any {
		return this._data ? this._data.length : 1;
	}

	item(..._args: any[]): any {
		return this.itemAt(this.index());
	}

	itemAt(index?: any, ..._args: any[]): any {
		return this._data && index >= 0 ? this._data[index] : null;
	}

	isCurrentItemEnabled(..._args: any[]): any {
		return this.isEnabled(this._data[this.index()]);
	}

	includes(item?: any, ..._args: any[]): any {
		return item && item.stypeId === this._stypeId;
	}

	isEnabled(item?: any, ..._args: any[]): any {
		return this._actor && this._actor.canUse(item);
	}

	makeItemList(..._args: any[]): any {
		if (this._actor) {
			this._data = this._actor.skills().filter((item: any) => this.includes(item));
		} else {
			this._data = [];
		}
	}

	selectLast(..._args: any[]): any {
		const index: any = this._data.indexOf(this._actor.lastSkill());
		this.forceSelect(index >= 0 ? index : 0);
	}

	drawItem(index?: any, ..._args: any[]): any {
		const skill: any = this.itemAt(index);
		if (skill) {
			const costWidth: any = this.costWidth();
			const rect: any = this.itemLineRect(index);
			this.changePaintOpacity(this.isEnabled(skill));
			this.drawItemName(skill, rect.x, rect.y, rect.width - costWidth);
			this.drawSkillCost(skill, rect.x, rect.y, rect.width);
			this.changePaintOpacity(1);
		}
	}

	costWidth(..._args: any[]): any {
		return this.textWidth("000");
	}

	drawSkillCost(skill?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		if (this._actor.skillTpCost(skill) > 0) {
			this.changeTextColor(ColorManager.tpCostColor());
			this.drawText(this._actor.skillTpCost(skill), x, y, width, "right");
		} else if (this._actor.skillMpCost(skill) > 0) {
			this.changeTextColor(ColorManager.mpCostColor());
			this.drawText(this._actor.skillMpCost(skill), x, y, width, "right");
		}
	}

	updateHelp(..._args: any[]): any {
		this.setHelpWindowItem(this.item());
	}

	refresh(..._args: any[]): any {
		this.makeItemList();
		Window_Selectable.prototype.refresh.call(this);
	}
}
