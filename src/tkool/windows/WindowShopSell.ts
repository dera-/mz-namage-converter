// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Window_ItemList } from "./WindowItemList";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ShopSell extends Window_ItemList {
	[key: string]: any;

	initialize(rect?: any, ..._args: any[]): any {
		Window_ItemList.prototype.initialize.call(this, rect);
	}

	isEnabled(item?: any, ..._args: any[]): any {
		return item && item.price > 0;
	}
}
