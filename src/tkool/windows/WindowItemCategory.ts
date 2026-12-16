import { $dataSystem } from "../managers/globals";
import { TextManager } from "../managers/TextManager";
import { Window_HorzCommand } from "./WindowHorzCommand";
import type { Window_ItemList } from "./WindowItemList";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ItemCategory extends Window_HorzCommand {
	[key: string]: any;

	_itemWindow: Window_ItemList;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_HorzCommand.prototype.initialize.call(this, rect);
	}

	maxCols(..._args: any[]): any {
		return 4;
	}

	update(..._args: any[]): any {
		Window_HorzCommand.prototype.update.call(this);
		if (this._itemWindow) {
			this._itemWindow.setCategory(this.currentSymbol());
		}
	}

	makeCommandList(..._args: any[]): any {
		if (this.needsCommand("item")) {
			this.addCommand(TextManager.item, "item");
		}
		if (this.needsCommand("weapon")) {
			this.addCommand(TextManager.weapon, "weapon");
		}
		if (this.needsCommand("armor")) {
			this.addCommand(TextManager.armor, "armor");
		}
		if (this.needsCommand("keyItem")) {
			this.addCommand(TextManager.keyItem, "keyItem");
		}
	}

	needsCommand(name?: any, ..._args: any[]): any {
		const table: any = ["item", "weapon", "armor", "keyItem"];
		const index: any = table.indexOf(name);
		if (index >= 0) {
			return $dataSystem.itemCategories[index];
		}
		return true;
	}

	setItemWindow(itemWindow?: any, ..._args: any[]): any {
		this._itemWindow = itemWindow;
	}

	needsSelection(..._args: any[]): any {
		return this.maxItems() >= 2;
	}
}
