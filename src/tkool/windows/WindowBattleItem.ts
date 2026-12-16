// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $gameParty } from "../managers/globals";
import { Window_ItemList } from "./WindowItemList";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_BattleItem extends Window_ItemList {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_ItemList.prototype.initialize.call(this, rect);
		this.hide();
	}

	includes(item?: any, ..._args: any[]): any {
		return $gameParty.canUse(item);
	}

	show(..._args: any[]): any {
		this.selectLast();
		this.showHelpWindow();
		Window_ItemList.prototype.show.call(this);
	}

	hide(..._args: any[]): any {
		this.hideHelpWindow();
		Window_ItemList.prototype.hide.call(this);
	}
}
