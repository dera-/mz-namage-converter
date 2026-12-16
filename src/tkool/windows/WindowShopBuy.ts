// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $gameParty, $dataItems, $dataWeapons, $dataArmors } from "../managers/globals";
import { Window_Selectable } from "./WindowSelectable";
import type { Window_ShopStatus } from "./WindowShopStatus";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ShopBuy extends Window_Selectable {
	[key: string]: any;

	_shopGoods: any[];

	_money: number;

	_data: any[];

	_price: number[];

	_statusWindow: Window_ShopStatus;

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this._money = 0;
	}

	setupGoods(shopGoods?: any, ..._args: any[]): any {
		this._shopGoods = shopGoods;
		this.refresh();
		this.select(0);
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

	setMoney(money?: any, ..._args: any[]): any {
		this._money = money;
		this.refresh();
	}

	isCurrentItemEnabled(..._args: any[]): any {
		return this.isEnabled(this._data[this.index()]);
	}

	price(item?: any, ..._args: any[]): any {
		return this._price[this._data.indexOf(item)] || 0;
	}

	isEnabled(item?: any, ..._args: any[]): any {
		return item && this.price(item) <= this._money && !$gameParty.hasMaxItems(item);
	}

	refresh(..._args: any[]): any {
		this.makeItemList();
		Window_Selectable.prototype.refresh.call(this);
	}

	makeItemList(..._args: any[]): any {
		this._data = [];
		this._price = [];
		for (const goods of this._shopGoods) {
			const item: any = this.goodsToItem(goods);
			if (item) {
				this._data.push(item);
				this._price.push(goods[2] === 0 ? item.price : goods[3]);
			}
		}
	}

	goodsToItem(goods?: any, ..._args: any[]): any {
		switch (goods[0]) {
			case 0:
				return $dataItems[goods[1]];
			case 1:
				return $dataWeapons[goods[1]];
			case 2:
				return $dataArmors[goods[1]];
			default:
				return null;
		}
	}

	drawItem(index?: any, ..._args: any[]): any {
		const item: any = this.itemAt(index);
		const price: any = this.price(item);
		const rect: any = this.itemLineRect(index);
		const priceWidth: any = this.priceWidth();
		const priceX: any = rect.x + rect.width - priceWidth;
		const nameWidth: any = rect.width - priceWidth;
		this.changePaintOpacity(this.isEnabled(item));
		this.drawItemName(item, rect.x, rect.y, nameWidth);
		this.drawText(price, priceX, rect.y, priceWidth, "right");
		this.changePaintOpacity(true);
	}

	priceWidth(..._args: any[]): any {
		return 96;
	}

	setStatusWindow(statusWindow?: any, ..._args: any[]): any {
		this._statusWindow = statusWindow;
		this.callUpdateHelp();
	}

	updateHelp(..._args: any[]): any {
		this.setHelpWindowItem(this.item());
		if (this._statusWindow) {
			this._statusWindow.setItem(this.item());
		}
	}
}
