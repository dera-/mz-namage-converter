import { Input } from "../core/Input";
import { Rectangle } from "../core/Rectangle";
import { TouchInput } from "../core/TouchInput";
import { $gameMessage } from "../managers/globals";
import { Window_Base } from "./WindowBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ScrollText extends Window_Base {
	[key: string]: any;

	_text: string;

	_allTextHeight: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Base.prototype.initialize.call(this, new Rectangle());
		this.opacity = 0;
		this.hide();
		this._reservedRect = rect;
		this._text = "";
		this._maxBitmapHeight = 2048;
		this._allTextHeight = 0;
		this._blockHeight = 0;
		this._blockIndex = 0;
		this._scrollY = 0;
	}

	update(..._args: any[]): any {
		Window_Base.prototype.update.call(this);
		if ($gameMessage.scrollMode()) {
			if (this._text) {
				this.updateMessage();
			}
			if (!this._text && $gameMessage.hasText()) {
				this.startMessage();
			}
		}
	}

	startMessage(..._args: any[]): any {
		this._text = $gameMessage.allText();
		if (this._text) {
			this.updatePlacement();
			this._allTextHeight = this.textSizeEx(this._text).height;
			this._blockHeight = this._maxBitmapHeight - this.height;
			this._blockIndex = 0;
			this.origin.y = this._scrollY = -this.height;
			this.createContents();
			this.refresh();
			this.show();
		} else {
			$gameMessage.clear();
		}
	}

	refresh(..._args: any[]): any {
		const rect: any = this.baseTextRect();
		const y: any = rect.y - this._scrollY + (this._scrollY % this._blockHeight);
		this.contents.clear();
		this.drawTextEx(this._text, rect.x, y, rect.width);
	}

	updatePlacement(..._args: any[]): any {
		const rect: any = this._reservedRect;
		this.move(rect.x, rect.y, rect.width, rect.height);
	}

	contentsHeight(..._args: any[]): any {
		if (this._allTextHeight > 0) {
			return Math.min(this._allTextHeight, this._maxBitmapHeight);
		} else {
			return 0;
		}
	}

	updateMessage(..._args: any[]): any {
		this._scrollY += this.scrollSpeed();
		if (this._scrollY >= this._allTextHeight) {
			this.terminateMessage();
		} else {
			const blockIndex: any = Math.floor(this._scrollY / this._blockHeight);
			if (blockIndex > this._blockIndex) {
				this._blockIndex = blockIndex;
				this.refresh();
			}
			this.origin.y = this._scrollY % this._blockHeight;
		}
	}

	scrollSpeed(..._args: any[]): any {
		let speed: any = $gameMessage.scrollSpeed() / 2;
		if (this.isFastForward()) {
			speed *= this.fastForwardRate();
		}
		return speed;
	}

	isFastForward(..._args: any[]): any {
		if ($gameMessage.scrollNoFast()) {
			return false;
		} else {
			return Input.isPressed("ok") || Input.isPressed("shift") || TouchInput.isPressed();
		}
	}

	fastForwardRate(..._args: any[]): any {
		return 3;
	}

	terminateMessage(..._args: any[]): any {
		this._text = null;
		$gameMessage.clear();
		this.hide();
	}
}
