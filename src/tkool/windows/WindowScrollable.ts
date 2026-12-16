import { Input } from "../core/Input";
import { TouchInput } from "../core/TouchInput";
import { Utils } from "../core/Utils";
import { Point } from "../PIXI/Point";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Window_Base } from "./WindowBase";

// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_Scrollable extends Window_Base {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Base.prototype.initialize.call(this, rect);
		this._scrollX = 0;
		this._scrollY = 0;
		this._scrollBaseX = 0;
		this._scrollBaseY = 0;
		this.clearScrollStatus();
	}

	clearScrollStatus(..._args: any[]): any {
		this._scrollTargetX = 0;
		this._scrollTargetY = 0;
		this._scrollDuration = 0;
		this._scrollAccelX = 0;
		this._scrollAccelY = 0;
		this._scrollTouching = false;
		this._scrollLastTouchX = 0;
		this._scrollLastTouchY = 0;
		this._scrollLastCursorVisible = false;
	}

	scrollX(..._args: any[]): any {
		return this._scrollX;
	}

	scrollY(..._args: any[]): any {
		return this._scrollY;
	}

	scrollBaseX(..._args: any[]): any {
		return this._scrollBaseX;
	}

	scrollBaseY(..._args: any[]): any {
		return this._scrollBaseY;
	}

	scrollTo(x?: any, y?: any, ..._args: any[]): any {
		const scrollX: any = Utils.clamp(x, 0, this.maxScrollX());
		const scrollY: any = Utils.clamp(y, 0, this.maxScrollY());
		if (this._scrollX !== scrollX || this._scrollY !== scrollY) {
			this._scrollX = scrollX;
			this._scrollY = scrollY;
			this.updateOrigin();
		}
	}

	scrollBy(x?: any, y?: any, ..._args: any[]): any {
		this.scrollTo(this._scrollX + x, this._scrollY + y);
	}

	smoothScrollTo(x?: any, y?: any, ..._args: any[]): any {
		this._scrollTargetX = Utils.clamp(x, 0, this.maxScrollX());
		this._scrollTargetY = Utils.clamp(y, 0, this.maxScrollY());
		this._scrollDuration = Input.keyRepeatInterval;
	}

	smoothScrollBy(x?: any, y?: any, ..._args: any[]): any {
		if (this._scrollDuration === 0) {
			this._scrollTargetX = this.scrollX();
			this._scrollTargetY = this.scrollY();
		}
		this.smoothScrollTo(this._scrollTargetX + x, this._scrollTargetY + y);
	}

	setScrollAccel(x?: any, y?: any, ..._args: any[]): any {
		this._scrollAccelX = x;
		this._scrollAccelY = y;
	}

	overallWidth(..._args: any[]): any {
		return this.innerWidth;
	}

	overallHeight(..._args: any[]): any {
		return this.innerHeight;
	}

	maxScrollX(..._args: any[]): any {
		return Math.max(0, this.overallWidth() - this.innerWidth);
	}

	maxScrollY(..._args: any[]): any {
		return Math.max(0, this.overallHeight() - this.innerHeight);
	}

	scrollBlockWidth(..._args: any[]): any {
		return this.itemWidth();
	}

	scrollBlockHeight(..._args: any[]): any {
		return this.itemHeight();
	}

	smoothScrollDown(n?: any, ..._args: any[]): any {
		this.smoothScrollBy(0, this.itemHeight() * n);
	}

	smoothScrollUp(n?: any, ..._args: any[]): any {
		this.smoothScrollBy(0, -this.itemHeight() * n);
	}

	update(..._args: any[]): any {
		Window_Base.prototype.update.call(this);
		this.processWheelScroll();
		this.processTouchScroll();
		this.updateSmoothScroll();
		this.updateScrollAccel();
		this.updateArrows();
		this.updateOrigin();
	}

	processWheelScroll(..._args: any[]): any {
		if (this.isWheelScrollEnabled() && this.isTouchedInsideFrame()) {
			const threshold: any = 20;
			if (TouchInput.wheelY >= threshold) {
				this.smoothScrollDown(1);
			}
			if (TouchInput.wheelY <= -threshold) {
				this.smoothScrollUp(1);
			}
		}
	}

	processTouchScroll(..._args: any[]): any {
		if (this.isTouchScrollEnabled()) {
			if (TouchInput.isTriggered() && this.isTouchedInsideFrame()) {
				this.onTouchScrollStart();
			}
			if (this._scrollTouching) {
				if (TouchInput.isReleased()) {
					this.onTouchScrollEnd();
				} else if (TouchInput.isMoved()) {
					this.onTouchScroll();
				}
			}
		}
	}

	isWheelScrollEnabled(..._args: any[]): any {
		return this.isScrollEnabled();
	}

	isTouchScrollEnabled(..._args: any[]): any {
		return this.isScrollEnabled();
	}

	isScrollEnabled(..._args: any[]): any {
		return true;
	}

	isTouchedInsideFrame(..._args: any[]): any {
		const touchPos: any = new Point(TouchInput.x, TouchInput.y);
		const localPos: any = this.worldTransform.applyInverse(touchPos);
		return Utils.contains(this.innerRect, localPos.x, localPos.y);
	}

	onTouchScrollStart(..._args: any[]): any {
		this._scrollTouching = true;
		this._scrollLastTouchX = TouchInput.x;
		this._scrollLastTouchY = TouchInput.y;
		this._scrollLastCursorVisible = this.cursorVisible;
		this.setScrollAccel(0, 0);
	}

	onTouchScroll(..._args: any[]): any {
		const accelX: any = this._scrollLastTouchX - TouchInput.x;
		const accelY: any = this._scrollLastTouchY - TouchInput.y;
		this.setScrollAccel(accelX, accelY);
		this._scrollLastTouchX = TouchInput.x;
		this._scrollLastTouchY = TouchInput.y;
		this.cursorVisible = false;
	}

	onTouchScrollEnd(..._args: any[]): any {
		this._scrollTouching = false;
		this.cursorVisible = this._scrollLastCursorVisible;
	}

	updateSmoothScroll(..._args: any[]): any {
		if (this._scrollDuration > 0) {
			const d: any = this._scrollDuration;
			const deltaX: any = (this._scrollTargetX - this._scrollX) / d;
			const deltaY: any = (this._scrollTargetY - this._scrollY) / d;
			this.scrollBy(deltaX, deltaY);
			this._scrollDuration--;
		}
	}

	updateScrollAccel(..._args: any[]): any {
		if (this._scrollAccelX !== 0 || this._scrollAccelY !== 0) {
			this.scrollBy(this._scrollAccelX, this._scrollAccelY);
			this._scrollAccelX *= 0.92;
			this._scrollAccelY *= 0.92;
			if (Math.abs(this._scrollAccelX) < 1) {
				this._scrollAccelX = 0;
			}
			if (Math.abs(this._scrollAccelY) < 1) {
				this._scrollAccelY = 0;
			}
		}
	}

	updateArrows(..._args: any[]): any {
		this.downArrowVisible = this._scrollY < this.maxScrollY();
		this.upArrowVisible = this._scrollY > 0;
	}

	updateOrigin(..._args: any[]): any {
		const blockWidth: any = this.scrollBlockWidth() || 1;
		const blockHeight: any = this.scrollBlockHeight() || 1;
		const baseX: any = this._scrollX - (this._scrollX % blockWidth);
		const baseY: any = this._scrollY - (this._scrollY % blockHeight);
		if (baseX !== this._scrollBaseX || baseY !== this._scrollBaseY) {
			this.updateScrollBase(baseX, baseY);
			this.paint();
		}
		this.origin.x = this._scrollX % blockWidth;
		this.origin.y = this._scrollY % blockHeight;
	}

	updateScrollBase(baseX?: any, baseY?: any, ..._args: any[]): any {
		const deltaX: any = baseX - this._scrollBaseX;
		const deltaY: any = baseY - this._scrollBaseY;
		this._scrollBaseX = baseX;
		this._scrollBaseY = baseY;
		this.moveCursorBy(-deltaX, -deltaY);
		this.moveInnerChildrenBy(-deltaX, -deltaY);
	}

	paint(..._args: any[]): any {
		// to be overridden
	}
}
