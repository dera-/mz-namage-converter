// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { $gameParty } from "../managers/globals";
import { SoundManager } from "../managers/SoundManager";
import { Window_Base } from "../windows/WindowBase";
import { Window_Gold } from "../windows/WindowGold";
import { Window_ItemCategory } from "../windows/WindowItemCategory";
import { Window_ShopBuy } from "../windows/WindowShopBuy";
import { Window_ShopCommand } from "../windows/WindowShopCommand";
import { Window_ShopNumber } from "../windows/WindowShopNumber";
import { Window_ShopSell } from "../windows/WindowShopSell";
import { Window_ShopStatus } from "../windows/WindowShopStatus";
import { Scene_MenuBase } from "./SceneMenuBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Shop extends Scene_MenuBase {
	[key: string]: any;

	_goods: any[];

	_goldWindow: Window_Gold;

	_commandWindow: Window_ShopCommand;

	_purchaseOnly: boolean;

	_dummyWindow: Window_Base;

	_numberWindow: Window_ShopNumber;

	_statusWindow: Window_ShopStatus;

	_buyWindow: Window_ShopBuy;

	_categoryWindow: Window_ItemCategory;

	_sellWindow: Window_ShopSell;

	_item: any;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Shop.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	prepare(goods?: any, purchaseOnly?: any, ..._args: any[]): any {
		this._goods = goods;
		this._purchaseOnly = purchaseOnly;
		this._item = null;
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
		this.createHelpWindow();
		this.createGoldWindow();
		this.createCommandWindow();
		this.createDummyWindow();
		this.createNumberWindow();
		this.createStatusWindow();
		this.createBuyWindow();
		this.createCategoryWindow();
		this.createSellWindow();
	}

	createGoldWindow(..._args: any[]): any {
		const rect: any = this.goldWindowRect();
		this._goldWindow = new Window_Gold(rect);
		this.addWindow(this._goldWindow);
	}

	goldWindowRect(..._args: any[]): any {
		const ww: any = this.mainCommandWidth();
		const wh: any = this.calcWindowHeight(1, true);
		const wx: any = Graphics.boxWidth - ww;
		const wy: any = this.mainAreaTop();
		return new Rectangle(wx, wy, ww, wh);
	}

	createCommandWindow(..._args: any[]): any {
		const rect: any = this.commandWindowRect();
		this._commandWindow = new Window_ShopCommand(rect);
		this._commandWindow.setPurchaseOnly(this._purchaseOnly);
		this._commandWindow.y = this.mainAreaTop();
		this._commandWindow.setHandler("buy", this.commandBuy.bind(this));
		this._commandWindow.setHandler("sell", this.commandSell.bind(this));
		this._commandWindow.setHandler("cancel", this.popScene.bind(this));
		this.addWindow(this._commandWindow);
	}

	commandWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this.mainAreaTop();
		const ww: any = this._goldWindow.x;
		const wh: any = this.calcWindowHeight(1, true);
		return new Rectangle(wx, wy, ww, wh);
	}

	createDummyWindow(..._args: any[]): any {
		const rect: any = this.dummyWindowRect();
		this._dummyWindow = new Window_Base(rect);
		this.addWindow(this._dummyWindow);
	}

	dummyWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this._commandWindow.y + this._commandWindow.height;
		const ww: any = Graphics.boxWidth;
		const wh: any = this.mainAreaHeight() - this._commandWindow.height;
		return new Rectangle(wx, wy, ww, wh);
	}

	createNumberWindow(..._args: any[]): any {
		const rect: any = this.numberWindowRect();
		this._numberWindow = new Window_ShopNumber(rect);
		this._numberWindow.hide();
		this._numberWindow.setHandler("ok", this.onNumberOk.bind(this));
		this._numberWindow.setHandler("cancel", this.onNumberCancel.bind(this));
		this.addWindow(this._numberWindow);
	}

	numberWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this._dummyWindow.y;
		const ww: any = Graphics.boxWidth - this.statusWidth();
		const wh: any = this._dummyWindow.height;
		return new Rectangle(wx, wy, ww, wh);
	}

	createStatusWindow(..._args: any[]): any {
		const rect: any = this.statusWindowRect();
		this._statusWindow = new Window_ShopStatus(rect);
		this._statusWindow.hide();
		this.addWindow(this._statusWindow);
	}

	statusWindowRect(..._args: any[]): any {
		const ww: any = this.statusWidth();
		const wh: any = this._dummyWindow.height;
		const wx: any = Graphics.boxWidth - ww;
		const wy: any = this._dummyWindow.y;
		return new Rectangle(wx, wy, ww, wh);
	}

	createBuyWindow(..._args: any[]): any {
		const rect: any = this.buyWindowRect();
		this._buyWindow = new Window_ShopBuy(rect);
		this._buyWindow.setupGoods(this._goods);
		this._buyWindow.setHelpWindow(this._helpWindow);
		this._buyWindow.setStatusWindow(this._statusWindow);
		this._buyWindow.hide();
		this._buyWindow.setHandler("ok", this.onBuyOk.bind(this));
		this._buyWindow.setHandler("cancel", this.onBuyCancel.bind(this));
		this.addWindow(this._buyWindow);
	}

	buyWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this._dummyWindow.y;
		const ww: any = Graphics.boxWidth - this.statusWidth();
		const wh: any = this._dummyWindow.height;
		return new Rectangle(wx, wy, ww, wh);
	}

	createCategoryWindow(..._args: any[]): any {
		const rect: any = this.categoryWindowRect();
		this._categoryWindow = new Window_ItemCategory(rect);
		this._categoryWindow.setHelpWindow(this._helpWindow);
		this._categoryWindow.hide();
		this._categoryWindow.deactivate();
		this._categoryWindow.setHandler("ok", this.onCategoryOk.bind(this));
		this._categoryWindow.setHandler("cancel", this.onCategoryCancel.bind(this));
		this.addWindow(this._categoryWindow);
	}

	categoryWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this._dummyWindow.y;
		const ww: any = Graphics.boxWidth;
		const wh: any = this.calcWindowHeight(1, true);
		return new Rectangle(wx, wy, ww, wh);
	}

	createSellWindow(..._args: any[]): any {
		const rect: any = this.sellWindowRect();
		this._sellWindow = new Window_ShopSell(rect);
		this._sellWindow.setHelpWindow(this._helpWindow);
		this._sellWindow.hide();
		this._sellWindow.setHandler("ok", this.onSellOk.bind(this));
		this._sellWindow.setHandler("cancel", this.onSellCancel.bind(this));
		this._categoryWindow.setItemWindow(this._sellWindow);
		this.addWindow(this._sellWindow);
		if (!this._categoryWindow.needsSelection()) {
			this._sellWindow.y -= this._categoryWindow.height;
			this._sellWindow.height += this._categoryWindow.height;
		}
	}

	sellWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this._categoryWindow.y + this._categoryWindow.height;
		const ww: any = Graphics.boxWidth;
		const wh: any = this.mainAreaHeight() - this._commandWindow.height - this._categoryWindow.height;
		return new Rectangle(wx, wy, ww, wh);
	}

	statusWidth(..._args: any[]): any {
		return 352;
	}

	activateBuyWindow(..._args: any[]): any {
		this._buyWindow.setMoney(this.money());
		this._buyWindow.show();
		this._buyWindow.activate();
		this._statusWindow.show();
	}

	activateSellWindow(..._args: any[]): any {
		if (this._categoryWindow.needsSelection()) {
			this._categoryWindow.show();
		}
		this._sellWindow.refresh();
		this._sellWindow.show();
		this._sellWindow.activate();
		this._statusWindow.hide();
	}

	commandBuy(..._args: any[]): any {
		this._dummyWindow.hide();
		this.activateBuyWindow();
	}

	commandSell(..._args: any[]): any {
		this._dummyWindow.hide();
		this._sellWindow.show();
		this._sellWindow.deselect();
		this._sellWindow.refresh();
		if (this._categoryWindow.needsSelection()) {
			this._categoryWindow.show();
			this._categoryWindow.activate();
		} else {
			this.onCategoryOk();
		}
	}

	onBuyOk(..._args: any[]): any {
		this._item = this._buyWindow.item();
		this._buyWindow.hide();
		this._numberWindow.setup(this._item, this.maxBuy(), this.buyingPrice());
		this._numberWindow.setCurrencyUnit(this.currencyUnit());
		this._numberWindow.show();
		this._numberWindow.activate();
	}

	onBuyCancel(..._args: any[]): any {
		this._commandWindow.activate();
		this._dummyWindow.show();
		this._buyWindow.hide();
		this._statusWindow.hide();
		this._statusWindow.setItem(null);
		this._helpWindow.clear();
	}

	onCategoryOk(..._args: any[]): any {
		this.activateSellWindow();
		this._sellWindow.select(0);
	}

	onCategoryCancel(..._args: any[]): any {
		this._commandWindow.activate();
		this._dummyWindow.show();
		this._categoryWindow.hide();
		this._sellWindow.hide();
	}

	onSellOk(..._args: any[]): any {
		this._item = this._sellWindow.item();
		this._categoryWindow.hide();
		this._sellWindow.hide();
		this._numberWindow.setup(this._item, this.maxSell(), this.sellingPrice());
		this._numberWindow.setCurrencyUnit(this.currencyUnit());
		this._numberWindow.show();
		this._numberWindow.activate();
		this._statusWindow.setItem(this._item);
		this._statusWindow.show();
	}

	onSellCancel(..._args: any[]): any {
		this._sellWindow.deselect();
		this._statusWindow.setItem(null);
		this._helpWindow.clear();
		if (this._categoryWindow.needsSelection()) {
			this._categoryWindow.activate();
		} else {
			this.onCategoryCancel();
		}
	}

	onNumberOk(..._args: any[]): any {
		SoundManager.playShop();
		switch (this._commandWindow.currentSymbol()) {
			case "buy":
				this.doBuy(this._numberWindow.number());
				break;
			case "sell":
				this.doSell(this._numberWindow.number());
				break;
		}
		this.endNumberInput();
		this._goldWindow.refresh();
		this._statusWindow.refresh();
	}

	onNumberCancel(..._args: any[]): any {
		SoundManager.playCancel();
		this.endNumberInput();
	}

	doBuy(number?: any, ..._args: any[]): any {
		$gameParty.loseGold(number * this.buyingPrice());
		$gameParty.gainItem(this._item, number);
	}

	doSell(number?: any, ..._args: any[]): any {
		$gameParty.gainGold(number * this.sellingPrice());
		$gameParty.loseItem(this._item, number);
	}

	endNumberInput(..._args: any[]): any {
		this._numberWindow.hide();
		switch (this._commandWindow.currentSymbol()) {
			case "buy":
				this.activateBuyWindow();
				break;
			case "sell":
				this.activateSellWindow();
				break;
		}
	}

	maxBuy(..._args: any[]): any {
		const num: any = $gameParty.numItems(this._item);
		const max: any = $gameParty.maxItems(this._item) - num;
		const price: any = this.buyingPrice();
		if (price > 0) {
			return Math.min(max, Math.floor(this.money() / price));
		} else {
			return max;
		}
	}

	maxSell(..._args: any[]): any {
		return $gameParty.numItems(this._item);
	}

	money(..._args: any[]): any {
		return this._goldWindow.value();
	}

	currencyUnit(..._args: any[]): any {
		return this._goldWindow.currencyUnit();
	}

	buyingPrice(..._args: any[]): any {
		return this._buyWindow.price(this._item);
	}

	sellingPrice(..._args: any[]): any {
		return Math.floor(this._item.price / 2);
	}
}
