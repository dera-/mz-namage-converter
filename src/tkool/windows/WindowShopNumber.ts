// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Input } from "../core/Input";
import { Rectangle } from "../core/Rectangle";
import { Utils } from "../core/Utils";
import { ConfigManager } from "../managers/ConfigManager";
import { TextManager } from "../managers/TextManager";
import type { Game_Item } from "../objects/GameItem";
import { Sprite_Button } from "../sprites/SpriteButton";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ShopNumber extends Window_Selectable {
	[key: string]: any;

	_item: Game_Item;

	_max: number;

	_price: number;

	_number: number;

	_currencyUnit: string;

	_buttons: Sprite_Button[];

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this._item = null;
		this._max = 1;
		this._price = 0;
		this._number = 1;
		this._currencyUnit = TextManager.currencyUnit;
		this.createButtons();
		this.select(0);
		this._canRepeat = false;
	}

	isScrollEnabled(..._args: any[]): any {
		return false;
	}

	number(..._args: any[]): any {
		return this._number;
	}

	setup(item?: any, max?: any, price?: any, ..._args: any[]): any {
		this._item = item;
		this._max = Math.floor(max);
		this._price = price;
		this._number = 1;
		this.placeButtons();
		this.refresh();
	}

	setCurrencyUnit(currencyUnit?: any, ..._args: any[]): any {
		this._currencyUnit = currencyUnit;
		this.refresh();
	}

	createButtons(..._args: any[]): any {
		this._buttons = [];
		if (ConfigManager.touchUI) {
			for (const type of ["down2", "down", "up", "up2", "ok"]) {
				const button: any = new Sprite_Button(type);
				this._buttons.push(button);
				this.addInnerChild(button);
			}
			this._buttons[0].setClickHandler(this.onButtonDown2.bind(this));
			this._buttons[1].setClickHandler(this.onButtonDown.bind(this));
			this._buttons[2].setClickHandler(this.onButtonUp.bind(this));
			this._buttons[3].setClickHandler(this.onButtonUp2.bind(this));
			this._buttons[4].setClickHandler(this.onButtonOk.bind(this));
		}
	}

	placeButtons(..._args: any[]): any {
		const sp: any = this.buttonSpacing();
		const totalWidth: any = this.totalButtonWidth();
		let x: any = (this.innerWidth - totalWidth) / 2;
		for (const button of this._buttons) {
			button.x = x;
			button.y = this.buttonY();
			x += button.width + sp;
		}
	}

	totalButtonWidth(..._args: any[]): any {
		const sp: any = this.buttonSpacing();
		return this._buttons.reduce((r: any, button: any) => r + button.width + sp, -sp);
	}

	buttonSpacing(..._args: any[]): any {
		return 8;
	}

	refresh(..._args: any[]): any {
		Window_Selectable.prototype.refresh.call(this);
		this.drawItemBackground(0);
		this.drawCurrentItemName();
		this.drawMultiplicationSign();
		this.drawNumber();
		this.drawHorzLine();
		this.drawTotalPrice();
	}

	drawCurrentItemName(..._args: any[]): any {
		const padding: any = this.itemPadding();
		const x: any = padding * 2;
		const y: any = this.itemNameY();
		const width: any = this.multiplicationSignX() - padding * 3;
		this.drawItemName(this._item, x, y, width);
	}

	drawMultiplicationSign(..._args: any[]): any {
		const sign: any = this.multiplicationSign();
		const width: any = this.textWidth(sign);
		const x: any = this.multiplicationSignX();
		const y: any = this.itemNameY();
		this.resetTextColor();
		this.drawText(sign, x, y, width);
	}

	multiplicationSign(..._args: any[]): any {
		return "\u00d7";
	}

	multiplicationSignX(..._args: any[]): any {
		const sign: any = this.multiplicationSign();
		const width: any = this.textWidth(sign);
		return this.cursorX() - width * 2;
	}

	drawNumber(..._args: any[]): any {
		const x: any = this.cursorX();
		const y: any = this.itemNameY();
		const width: any = this.cursorWidth() - this.itemPadding();
		this.resetTextColor();
		this.drawText(this._number, x, y, width, "right");
	}

	drawHorzLine(..._args: any[]): any {
		const padding: any = this.itemPadding();
		const lineHeight: any = this.lineHeight();
		const itemY: any = this.itemNameY();
		const totalY: any = this.totalPriceY();
		const x: any = padding;
		const y: any = Math.floor((itemY + totalY + lineHeight) / 2);
		const width: any = this.innerWidth - padding * 2;
		this.drawRect(x, y, width, 5);
	}

	drawTotalPrice(..._args: any[]): any {
		const padding: any = this.itemPadding();
		const total: any = this._price * this._number;
		const width: any = this.innerWidth - padding * 2;
		const y: any = this.totalPriceY();
		this.drawCurrencyValue(total, this._currencyUnit, 0, y, width);
	}

	itemNameY(..._args: any[]): any {
		return Math.floor(this.innerHeight / 2 - this.lineHeight() * 1.5);
	}

	totalPriceY(..._args: any[]): any {
		return Math.floor(this.itemNameY() + this.lineHeight() * 2);
	}

	buttonY(..._args: any[]): any {
		return Math.floor(this.totalPriceY() + this.lineHeight() * 2);
	}

	cursorWidth(..._args: any[]): any {
		const padding: any = this.itemPadding();
		const digitWidth: any = this.textWidth("0");
		return this.maxDigits() * digitWidth + padding * 2;
	}

	cursorX(..._args: any[]): any {
		const padding: any = this.itemPadding();
		return this.innerWidth - this.cursorWidth() - padding * 2;
	}

	maxDigits(..._args: any[]): any {
		return 2;
	}

	update(..._args: any[]): any {
		Window_Selectable.prototype.update.call(this);
		this.processNumberChange();
	}

	playOkSound(..._args: any[]): any {
		//
	}

	processNumberChange(..._args: any[]): any {
		if (this.isOpenAndActive()) {
			if (Input.isRepeated("right")) {
				this.changeNumber(1);
			}
			if (Input.isRepeated("left")) {
				this.changeNumber(-1);
			}
			if (Input.isRepeated("up")) {
				this.changeNumber(10);
			}
			if (Input.isRepeated("down")) {
				this.changeNumber(-10);
			}
		}
	}

	changeNumber(amount?: any, ..._args: any[]): any {
		const lastNumber: any = this._number;
		this._number = Utils.clamp(this._number + amount, 1, this._max);
		if (this._number !== lastNumber) {
			this.playCursorSound();
			this.refresh();
		}
	}

	itemRect(..._args: any[]): any {
		const rect: any = new Rectangle();
		rect.x = this.cursorX();
		rect.y = this.itemNameY();
		rect.width = this.cursorWidth();
		rect.height = this.lineHeight();
		return rect;
	}

	isTouchOkEnabled(..._args: any[]): any {
		return false;
	}

	onButtonUp(..._args: any[]): any {
		this.changeNumber(1);
	}

	onButtonUp2(..._args: any[]): any {
		this.changeNumber(10);
	}

	onButtonDown(..._args: any[]): any {
		this.changeNumber(-1);
	}

	onButtonDown2(..._args: any[]): any {
		this.changeNumber(-10);
	}

	onButtonOk(..._args: any[]): any {
		this.processOk();
	}
}
