// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Rectangle } from "../core/Rectangle";
import { Sprite } from "../core/Sprite";
import { TouchInput } from "../core/TouchInput";
import { Utils } from "../core/Utils";
import { Point } from "../PIXI/Point";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Clickable extends Sprite {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this._pressed = false;
		this._hovered = false;
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		this.processTouch();
	}

	processTouch(..._args: any[]): any {
		if (this.isClickEnabled()) {
			if (this.isBeingTouched()) {
				if (!this._hovered && TouchInput.isHovered()) {
					this._hovered = true;
					this.onMouseEnter();
				}
				if (TouchInput.isTriggered()) {
					this._pressed = true;
					this.onPress();
				}
			} else {
				if (this._hovered) {
					this.onMouseExit();
				}
				this._pressed = false;
				this._hovered = false;
			}
			if (this._pressed && TouchInput.isReleased()) {
				this._pressed = false;
				this.onClick();
			}
		} else {
			this._pressed = false;
			this._hovered = false;
		}
	}

	isPressed(..._args: any[]): any {
		return this._pressed;
	}

	isClickEnabled(..._args: any[]): any {
		return this.worldVisible;
	}

	isBeingTouched(..._args: any[]): any {
		const touchPos: any = new Point(TouchInput.x, TouchInput.y);
		const localPos: any = this.worldTransform.applyInverse(touchPos);
		return this.hitTest(localPos.x, localPos.y);
	}

	hitTest(x?: any, y?: any, ..._args: any[]): any {
		const rect: any = new Rectangle(-this.anchor.x * this.width, -this.anchor.y * this.height, this.width, this.height);
		return Utils.contains(rect, x, y);
	}

	onMouseEnter(..._args: any[]): any {
		//
	}

	onMouseExit(..._args: any[]): any {
		//
	}

	onPress(..._args: any[]): any {
		//
	}

	onClick(..._args: any[]): any {
		//
	}
}
