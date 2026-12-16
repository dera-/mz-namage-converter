// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { ConfigManager } from "../managers/ConfigManager";
import { DataManager } from "../managers/DataManager";
import { $gameVariables, $gameMessage } from "../managers/globals";
import { $dataSystem } from "../managers/globals";
import { Sprite_Button } from "../sprites/SpriteButton";
import { Window_ItemList } from "./WindowItemList";
import type { Window_Message } from "./WindowMessage";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_EventItem extends Window_ItemList {
	[key: string]: any;

	_messageWindow: Window_Message;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_ItemList.prototype.initialize.call(this, rect);
		this.createCancelButton();
		this.openness = 0;
		this.deactivate();
		this.setHandler("ok", this.onOk.bind(this));
		this.setHandler("cancel", this.onCancel.bind(this));
		this._canRepeat = false;
	}

	setMessageWindow(messageWindow?: any, ..._args: any[]): any {
		this._messageWindow = messageWindow;
	}

	createCancelButton(..._args: any[]): any {
		if (ConfigManager.touchUI) {
			this._cancelButton = new Sprite_Button("cancel");
			this._cancelButton.visible = false;
			this.addChild(this._cancelButton);
		}
	}

	start(..._args: any[]): any {
		this.refresh();
		this.updatePlacement();
		this.placeCancelButton();
		this.forceSelect(0);
		this.open();
		this.activate();
	}

	update(..._args: any[]): any {
		Window_Selectable.prototype.update.call(this);
		this.updateCancelButton();
	}

	updateCancelButton(..._args: any[]): any {
		if (this._cancelButton) {
			this._cancelButton.visible = this.isOpen();
		}
	}

	updatePlacement(..._args: any[]): any {
		if (this._messageWindow.y >= Graphics.boxHeight / 2) {
			this.y = 0;
		} else {
			this.y = Graphics.boxHeight - this.height;
		}
	}

	placeCancelButton(..._args: any[]): any {
		if (this._cancelButton) {
			const spacing: any = 8;
			const button: any = this._cancelButton;
			if (this.y === 0) {
				button.y = this.height + spacing;
			} else if (this._messageWindow.y >= Graphics.boxHeight / 4) {
				const distance: any = this.y - this._messageWindow.y;
				button.y = -button.height - spacing - distance;
			} else {
				button.y = -button.height - spacing;
			}
			button.x = this.width - button.width - spacing;
		}
	}

	includes(item?: any, ..._args: any[]): any {
		const itypeId: any = $gameMessage.itemChoiceItypeId();
		return DataManager.isItem(item) && item.itypeId === itypeId;
	}

	needsNumber(..._args: any[]): any {
		const itypeId: any = $gameMessage.itemChoiceItypeId();
		if (itypeId === 2) {
			// Key Item
			return $dataSystem.optKeyItemsNumber;
		} else if (itypeId >= 3) {
			// Hidden Item
			return false;
		} else {
			// Normal Item
			return true;
		}
	}

	isEnabled(..._args: any[]): any {
		return true;
	}

	onOk(..._args: any[]): any {
		const item: any = this.item();
		const itemId: any = item ? item.id : 0;
		$gameVariables.setValue($gameMessage.itemChoiceVariableId(), itemId);
		this._messageWindow.terminateMessage();
		this.close();
	}

	onCancel(..._args: any[]): any {
		$gameVariables.setValue($gameMessage.itemChoiceVariableId(), 0);
		this._messageWindow.terminateMessage();
		this.close();
	}
}
