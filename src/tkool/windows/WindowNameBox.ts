// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { $gameMessage } from "../managers/globals";
import { Window_Base } from "./WindowBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_NameBox extends Window_Base {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Window_Base.prototype.initialize.call(this, new Rectangle());
		this.openness = 0;
		this._name = "";
	}

	setMessageWindow(messageWindow?: any, ..._args: any[]): any {
		this._messageWindow = messageWindow;
	}

	setName(name?: any, ..._args: any[]): any {
		if (this._name !== name) {
			this._name = name;
			this.refresh();
		}
	}

	clear(..._args: any[]): any {
		this.setName("");
	}

	start(..._args: any[]): any {
		this.updatePlacement();
		this.updateBackground();
		this.createContents();
		this.refresh();
	}

	updatePlacement(..._args: any[]): any {
		this.width = this.windowWidth();
		this.height = this.windowHeight();
		const messageWindow: any = this._messageWindow;
		if ($gameMessage.isRTL()) {
			this.x = messageWindow.x + messageWindow.width - this.width;
		} else {
			this.x = messageWindow.x;
		}
		if (messageWindow.y > 0) {
			this.y = messageWindow.y - this.height;
		} else {
			this.y = messageWindow.y + messageWindow.height;
		}
	}

	updateBackground(..._args: any[]): any {
		this.setBackgroundType($gameMessage.background());
	}

	windowWidth(..._args: any[]): any {
		if (this._name) {
			const textWidth: any = this.textSizeEx(this._name).width;
			const padding: any = this.padding + this.itemPadding();
			const width: any = Math.ceil(textWidth) + padding * 2;
			return Math.min(width, Graphics.boxWidth);
		} else {
			return 0;
		}
	}

	windowHeight(..._args: any[]): any {
		return this.fittingHeight(1);
	}

	refresh(..._args: any[]): any {
		const rect: any = this.baseTextRect();
		this.contents.clear();
		this.drawTextEx(this._name, rect.x, rect.y, rect.width);
	}
}
