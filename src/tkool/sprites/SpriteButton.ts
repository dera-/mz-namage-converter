// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Input } from "../core/Input";
import { Rectangle } from "../core/Rectangle";
import { ImageManager } from "../managers/ImageManager";
import { Sprite_Clickable } from "./SpriteClickable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Button extends Sprite_Clickable {
	[key: string]: any;

	_touching: boolean;

	_coldFrame: Rectangle;

	_hotFrame: Rectangle;

	_clickHandler: () => void;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(buttonType?: any, ..._args: any[]): any {
		Sprite_Clickable.prototype.initialize.call(this);
		this._buttonType = buttonType;
		this._clickHandler = null;
		this._coldFrame = null;
		this._hotFrame = null;
		this.setupFrames();
	}

	setupFrames(..._args: any[]): any {
		const data: any = this.buttonData();
		const x: any = data.x * this.blockWidth();
		const width: any = data.w * this.blockWidth();
		const height: any = this.blockHeight();
		this.loadButtonImage();
		this.setColdFrame(x, 0, width, height);
		this.setHotFrame(x, height, width, height);
		this.updateFrame();
		this.updateOpacity();
	}

	blockWidth(..._args: any[]): any {
		return 48;
	}

	blockHeight(..._args: any[]): any {
		return 48;
	}

	loadButtonImage(..._args: any[]): any {
		this.bitmap = ImageManager.loadSystem("ButtonSet");
	}

	buttonData(..._args: any[]): any {
		const buttonTable: any = {
			cancel: { x: 0, w: 2 },
			pageup: { x: 2, w: 1 },
			pagedown: { x: 3, w: 1 },
			down: { x: 4, w: 1 },
			up: { x: 5, w: 1 },
			down2: { x: 6, w: 1 },
			up2: { x: 7, w: 1 },
			ok: { x: 8, w: 2 },
			menu: { x: 10, w: 1 }
		};
		return buttonTable[this._buttonType];
	}

	update(..._args: any[]): any {
		Sprite_Clickable.prototype.update.call(this);
		this.checkBitmap();
		this.updateFrame();
		this.updateOpacity();
		this.processTouch();
	}

	checkBitmap(..._args: any[]): any {
		if (this.bitmap.isReady() && this.bitmap.width < this.blockWidth() * 11) {
			throw new Error("ButtonSet image is too small");
		}
	}

	updateFrame(..._args: any[]): any {
		const frame: any = this.isPressed() ? this._hotFrame : this._coldFrame;
		if (frame) {
			this.setFrame(frame.x, frame.y, frame.width, frame.height);
		}
	}

	updateOpacity(..._args: any[]): any {
		this.opacity = this._pressed ? 255 : 192;
	}

	setColdFrame(x?: any, y?: any, width?: any, height?: any, ..._args: any[]): any {
		this._coldFrame = new Rectangle(x, y, width, height);
	}

	setHotFrame(x?: any, y?: any, width?: any, height?: any, ..._args: any[]): any {
		this._hotFrame = new Rectangle(x, y, width, height);
	}

	setClickHandler(method?: any, ..._args: any[]): any {
		this._clickHandler = method;
	}

	onClick(..._args: any[]): any {
		if (this._clickHandler) {
			this._clickHandler();
		} else {
			Input.virtualClick(this._buttonType);
		}
	}
}
