// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { ConfigManager } from "../managers/ConfigManager";
import { $gameMessage } from "../managers/globals";
import { Sprite_Button } from "../sprites/SpriteButton";
import { Window_Command } from "./WindowCommand";
import type { Window_Message } from "./WindowMessage";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ChoiceList extends Window_Command {
	[key: string]: any;

	_messageWindow: Window_Message;

	_background: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Window_Command.prototype.initialize.call(this, new Rectangle());
		this.createCancelButton();
		this.openness = 0;
		this.deactivate();
		this._background = 0;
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
		this.updatePlacement();
		this.updateBackground();
		this.placeCancelButton();
		this.createContents();
		this.refresh();
		this.scrollTo(0, 0);
		this.selectDefault();
		this.open();
		this.activate();
	}

	update(..._args: any[]): any {
		Window_Selectable.prototype.update.call(this);
		this.updateCancelButton();
	}

	updateCancelButton(..._args: any[]): any {
		if (this._cancelButton) {
			this._cancelButton.visible = this.needsCancelButton() && this.isOpen();
		}
	}

	selectDefault(..._args: any[]): any {
		this.select($gameMessage.choiceDefaultType());
	}

	updatePlacement(..._args: any[]): any {
		this.x = this.windowX();
		this.y = this.windowY();
		this.width = this.windowWidth();
		this.height = this.windowHeight();
	}

	updateBackground(..._args: any[]): any {
		this._background = $gameMessage.choiceBackground();
		this.setBackgroundType(this._background);
	}

	placeCancelButton(..._args: any[]): any {
		if (this._cancelButton) {
			const spacing: any = 8;
			const button: any = this._cancelButton;
			const right: any = this.x + this.width;
			if (right < Graphics.boxWidth - button.width + spacing) {
				button.x = this.width + spacing;
			} else {
				button.x = -button.width - spacing;
			}
			button.y = this.height / 2 - button.height / 2;
		}
	}

	windowX(..._args: any[]): any {
		const positionType: any = $gameMessage.choicePositionType();
		if (positionType === 1) {
			return (Graphics.boxWidth - this.windowWidth()) / 2;
		} else if (positionType === 2) {
			return Graphics.boxWidth - this.windowWidth();
		} else {
			return 0;
		}
	}

	windowY(..._args: any[]): any {
		const messageY: any = this._messageWindow.y;
		if (messageY >= Graphics.boxHeight / 2) {
			return messageY - this.windowHeight();
		} else {
			return messageY + this._messageWindow.height;
		}
	}

	windowWidth(..._args: any[]): any {
		const width: any = this.maxChoiceWidth() + this.colSpacing() + this.padding * 2;
		return Math.min(width, Graphics.boxWidth);
	}

	windowHeight(..._args: any[]): any {
		return this.fittingHeight(this.numVisibleRows());
	}

	numVisibleRows(..._args: any[]): any {
		const choices: any = $gameMessage.choices();
		return Math.min(choices.length, this.maxLines());
	}

	maxLines(..._args: any[]): any {
		const messageWindow: any = this._messageWindow;
		const messageY: any = messageWindow ? messageWindow.y : 0;
		const messageHeight: any = messageWindow ? messageWindow.height : 0;
		const centerY: any = Graphics.boxHeight / 2;
		if (messageY < centerY && messageY + messageHeight > centerY) {
			return 4;
		} else {
			return 8;
		}
	}

	maxChoiceWidth(..._args: any[]): any {
		let maxWidth: any = 96;
		const choices: any = $gameMessage.choices();
		for (const choice of choices) {
			const textWidth: any = this.textSizeEx(choice).width;
			const choiceWidth: any = Math.ceil(textWidth) + this.itemPadding() * 2;
			if (maxWidth < choiceWidth) {
				maxWidth = choiceWidth;
			}
		}
		return maxWidth;
	}

	makeCommandList(..._args: any[]): any {
		const choices: any = $gameMessage.choices();
		for (const choice of choices) {
			this.addCommand(choice, "choice");
		}
	}

	drawItem(index?: any, ..._args: any[]): any {
		const rect: any = this.itemLineRect(index);
		this.drawTextEx(this.commandName(index), rect.x, rect.y, rect.width);
	}

	isCancelEnabled(..._args: any[]): any {
		return $gameMessage.choiceCancelType() !== -1;
	}

	needsCancelButton(..._args: any[]): any {
		return $gameMessage.choiceCancelType() === -2;
	}

	callOkHandler(..._args: any[]): any {
		$gameMessage.onChoice(this.index());
		this._messageWindow.terminateMessage();
		this.close();
	}

	callCancelHandler(..._args: any[]): any {
		$gameMessage.onChoice($gameMessage.choiceCancelType());
		this._messageWindow.terminateMessage();
		this.close();
	}
}
