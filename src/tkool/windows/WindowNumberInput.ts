// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Input } from "../core/Input";
import { Rectangle } from "../core/Rectangle";
import { Utils } from "../core/Utils";
import { ConfigManager } from "../managers/ConfigManager";
import { $gameMessage, $gameVariables } from "../managers/globals";
import { Sprite_Button } from "../sprites/SpriteButton";
import type { Window_Message } from "./WindowMessage";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_NumberInput extends Window_Selectable {
	[key: string]: any;

	_messageWindow: Window_Message;

	_number: number;

	_maxDigits: number;

	_buttons: Sprite_Button[];

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, new Rectangle());
		this._number = 0;
		this._maxDigits = 1;
		this.openness = 0;
		this.createButtons();
		this.deactivate();
		this._canRepeat = false;
	}

	setMessageWindow(messageWindow?: any, ..._args: any[]): any {
		this._messageWindow = messageWindow;
	}

	start(..._args: any[]): any {
		this._maxDigits = $gameMessage.numInputMaxDigits();
		this._number = $gameVariables.value($gameMessage.numInputVariableId());
		this._number = Utils.clamp(this._number, 0, Math.pow(10, this._maxDigits) - 1);
		this.updatePlacement();
		this.placeButtons();
		this.createContents();
		this.refresh();
		this.open();
		this.activate();
		this.select(0);
	}

	updatePlacement(..._args: any[]): any {
		const messageY: any = this._messageWindow.y;
		const spacing: any = 8;
		this.width = this.windowWidth();
		this.height = this.windowHeight();
		this.x = (Graphics.boxWidth - this.width) / 2;
		if (messageY >= Graphics.boxHeight / 2) {
			this.y = messageY - this.height - spacing;
		} else {
			this.y = messageY + this._messageWindow.height + spacing;
		}
	}

	windowWidth(..._args: any[]): any {
		const totalItemWidth: any = this.maxCols() * this.itemWidth();
		const totalButtonWidth: any = this.totalButtonWidth();
		return Math.max(totalItemWidth, totalButtonWidth) + this.padding * 2;
	}

	windowHeight(..._args: any[]): any {
		if (ConfigManager.touchUI) {
			return this.fittingHeight(1) + this.buttonSpacing() + 48;
		} else {
			return this.fittingHeight(1);
		}
	}

	maxCols(..._args: any[]): any {
		return this._maxDigits;
	}

	maxItems(..._args: any[]): any {
		return this._maxDigits;
	}

	itemWidth(..._args: any[]): any {
		return 48;
	}

	itemRect(index?: any, ..._args: any[]): any {
		const rect: any = Window_Selectable.prototype.itemRect.call(this, index);
		const innerMargin: any = this.innerWidth - this.maxCols() * this.itemWidth();
		rect.x += innerMargin / 2;
		return rect;
	}

	isScrollEnabled(..._args: any[]): any {
		return false;
	}

	isHoverEnabled(..._args: any[]): any {
		return false;
	}

	createButtons(..._args: any[]): any {
		this._buttons = [];
		if (ConfigManager.touchUI) {
			for (const type of ["down", "up", "ok"]) {
				const button: any = new Sprite_Button(type);
				this._buttons.push(button);
				this.addInnerChild(button);
			}
			this._buttons[0].setClickHandler(this.onButtonDown.bind(this));
			this._buttons[1].setClickHandler(this.onButtonUp.bind(this));
			this._buttons[2].setClickHandler(this.onButtonOk.bind(this));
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

	buttonY(..._args: any[]): any {
		return this.itemHeight() + this.buttonSpacing();
	}

	update(..._args: any[]): any {
		Window_Selectable.prototype.update.call(this);
		this.processDigitChange();
	}

	processDigitChange(..._args: any[]): any {
		if (this.isOpenAndActive()) {
			if (Input.isRepeated("up")) {
				this.changeDigit(true);
			} else if (Input.isRepeated("down")) {
				this.changeDigit(false);
			}
		}
	}

	changeDigit(up?: any, ..._args: any[]): any {
		const index: any = this.index();
		const place: any = Math.pow(10, this._maxDigits - 1 - index);
		let n: any = Math.floor(this._number / place) % 10;
		this._number -= n * place;
		if (up) {
			n = (n + 1) % 10;
		} else {
			n = (n + 9) % 10;
		}
		this._number += n * place;
		this.refresh();
		this.playCursorSound();
	}

	isTouchOkEnabled(..._args: any[]): any {
		return false;
	}

	isOkEnabled(..._args: any[]): any {
		return true;
	}

	isCancelEnabled(..._args: any[]): any {
		return false;
	}

	processOk(..._args: any[]): any {
		this.playOkSound();
		$gameVariables.setValue($gameMessage.numInputVariableId(), this._number);
		this._messageWindow.terminateMessage();
		this.updateInputData();
		this.deactivate();
		this.close();
	}

	drawItem(index?: any, ..._args: any[]): any {
		const rect: any = this.itemLineRect(index);
		const align: any = "center";
		const s: any = Utils.padZero(this._number, this._maxDigits);
		const c: any = s.slice(index, index + 1);
		this.resetTextColor();
		this.drawText(c, rect.x, rect.y, rect.width, align);
	}

	onButtonUp(..._args: any[]): any {
		this.changeDigit(true);
	}

	onButtonDown(..._args: any[]): any {
		this.changeDigit(false);
	}

	onButtonOk(..._args: any[]): any {
		this.processOk();
	}
}
