// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { DataManager } from "../managers/DataManager";
import { $gameParty } from "../managers/globals";
import { $dataSystem } from "../managers/globals";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ItemList extends Window_Selectable {
	[key: string]: any;

	_category: string;

	_data: any[];

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this._category = "none";
		this._data = [];
	}

	setCategory(category?: any, ..._args: any[]): any {
		if (this._category !== category) {
			this._category = category;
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
		return this.isEnabled(this.item());
	}

	includes(item?: any, ..._args: any[]): any {
		switch (this._category) {
			case "item":
				return DataManager.isItem(item) && item.itypeId === 1;
			case "weapon":
				return DataManager.isWeapon(item);
			case "armor":
				return DataManager.isArmor(item);
			case "keyItem":
				return DataManager.isItem(item) && item.itypeId === 2;
			default:
				return false;
		}
	}

	needsNumber(..._args: any[]): any {
		if (this._category === "keyItem") {
			return $dataSystem.optKeyItemsNumber;
		} else {
			return true;
		}
	}

	isEnabled(item?: any, ..._args: any[]): any {
		return $gameParty.canUse(item);
	}

	makeItemList(..._args: any[]): any {
		this._data = $gameParty.allItems().filter((item: any) => this.includes(item));
		if (this.includes(null)) {
			this._data.push(null);
		}
	}

	selectLast(..._args: any[]): any {
		const index: any = this._data.indexOf($gameParty.lastItem());
		this.forceSelect(index >= 0 ? index : 0);
	}

	drawItem(index?: any, ..._args: any[]): any {
		const item: any = this.itemAt(index);
		if (item) {
			const numberWidth: any = this.numberWidth();
			const rect: any = this.itemLineRect(index);
			this.changePaintOpacity(this.isEnabled(item));
			this.drawItemName(item, rect.x, rect.y, rect.width - numberWidth);
			this.drawItemNumber(item, rect.x, rect.y, rect.width);
			this.changePaintOpacity(1);
		}
	}

	numberWidth(..._args: any[]): any {
		return this.textWidth("000");
	}

	drawItemNumber(item?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		if (this.needsNumber()) {
			this.drawText(":", x, y, width - this.textWidth("00"), "right");
			this.drawText($gameParty.numItems(item), x, y, width, "right");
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
