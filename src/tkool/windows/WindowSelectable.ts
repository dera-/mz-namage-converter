import { Input } from "../core/Input";
import { Rectangle } from "../core/Rectangle";
import { TouchInput } from "../core/TouchInput";
import { Utils } from "../core/Utils";
import { ColorManager } from "../managers/ColorManager";
import { SoundManager } from "../managers/SoundManager";
import { Point } from "../PIXI/Point";
import type { Window_Help } from "./WindowHelp";
import { Window_Scrollable } from "./WindowScrollable";

// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_Selectable extends Window_Scrollable {
	[key: string]: any;

	_index: number;

	_cursorFixed: boolean;

	_cursorAll: boolean;

	_stayCount: number;

	_helpWindow: Window_Help;

	_handlers: { [key: string]: () => void };

	_touching: boolean;

	_scrollX: number;

	_scrollY: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Scrollable.prototype.initialize.call(this, rect);
		this._index = -1;
		this._cursorFixed = false;
		this._cursorAll = false;
		this._helpWindow = null;
		this._handlers = {};
		this._doubleTouch = false;
		this._canRepeat = true;
		this.deactivate();
	}

	index(..._args: any[]): any {
		return this._index;
	}

	cursorFixed(..._args: any[]): any {
		return this._cursorFixed;
	}

	setCursorFixed(cursorFixed?: any, ..._args: any[]): any {
		this._cursorFixed = cursorFixed;
	}

	cursorAll(..._args: any[]): any {
		return this._cursorAll;
	}

	setCursorAll(cursorAll?: any, ..._args: any[]): any {
		this._cursorAll = cursorAll;
	}

	maxCols(..._args: any[]): any {
		return 1;
	}

	maxItems(..._args: any[]): any {
		return 0;
	}

	colSpacing(..._args: any[]): any {
		return 8;
	}

	rowSpacing(..._args: any[]): any {
		return 4;
	}

	itemWidth(..._args: any[]): any {
		return Math.floor(this.innerWidth / this.maxCols());
	}

	itemHeight(..._args: any[]): any {
		return Window_Scrollable.prototype.itemHeight.call(this) + 8;
	}

	contentsHeight(..._args: any[]): any {
		return this.innerHeight + this.itemHeight();
	}

	maxRows(..._args: any[]): any {
		return Math.max(Math.ceil(this.maxItems() / this.maxCols()), 1);
	}

	overallHeight(..._args: any[]): any {
		return this.maxRows() * this.itemHeight();
	}

	activate(..._args: any[]): any {
		Window_Scrollable.prototype.activate.call(this);
		this.reselect();
	}

	deactivate(..._args: any[]): any {
		Window_Scrollable.prototype.deactivate.call(this);
		this.reselect();
	}

	select(index?: any, ..._args: any[]): any {
		this._index = index;
		this.refreshCursor();
		this.callUpdateHelp();
	}

	forceSelect(index?: any, ..._args: any[]): any {
		this.select(index);
		this.ensureCursorVisible(false);
	}

	smoothSelect(index?: any, ..._args: any[]): any {
		this.select(index);
		this.ensureCursorVisible(true);
	}

	deselect(..._args: any[]): any {
		this.select(-1);
	}

	reselect(..._args: any[]): any {
		this.select(this._index);
		this.ensureCursorVisible(true);
		this.cursorVisible = true;
	}

	row(..._args: any[]): any {
		return Math.floor(this.index() / this.maxCols());
	}

	topRow(..._args: any[]): any {
		return Math.floor(this.scrollY() / this.itemHeight());
	}

	maxTopRow(..._args: any[]): any {
		return Math.max(0, this.maxRows() - this.maxPageRows());
	}

	setTopRow(row?: any, ..._args: any[]): any {
		this.scrollTo(this.scrollX(), row * this.itemHeight());
	}

	maxPageRows(..._args: any[]): any {
		return Math.floor(this.innerHeight / this.itemHeight());
	}

	maxPageItems(..._args: any[]): any {
		return this.maxPageRows() * this.maxCols();
	}

	maxVisibleItems(..._args: any[]): any {
		const visibleRows: any = Math.ceil(this.contentsHeight() / this.itemHeight());
		return visibleRows * this.maxCols();
	}

	isHorizontal(..._args: any[]): any {
		return this.maxPageRows() === 1;
	}

	topIndex(..._args: any[]): any {
		return this.topRow() * this.maxCols();
	}

	itemRect(index?: any, ..._args: any[]): any {
		const maxCols: any = this.maxCols();
		const itemWidth: any = this.itemWidth();
		const itemHeight: any = this.itemHeight();
		const colSpacing: any = this.colSpacing();
		const rowSpacing: any = this.rowSpacing();
		const col: any = index % maxCols;
		const row: any = Math.floor(index / maxCols);
		const x: any = col * itemWidth + colSpacing / 2 - this.scrollBaseX();
		const y: any = row * itemHeight + rowSpacing / 2 - this.scrollBaseY();
		const width: any = itemWidth - colSpacing;
		const height: any = itemHeight - rowSpacing;
		return new Rectangle(x, y, width, height);
	}

	itemRectWithPadding(index?: any, ..._args: any[]): any {
		const rect: any = this.itemRect(index);
		const padding: any = this.itemPadding();
		rect.x += padding;
		rect.width -= padding * 2;
		return rect;
	}

	itemLineRect(index?: any, ..._args: any[]): any {
		const rect: any = this.itemRectWithPadding(index);
		const padding: any = (rect.height - this.lineHeight()) / 2;
		rect.y += padding;
		rect.height -= padding * 2;
		return rect;
	}

	setHelpWindow(helpWindow?: any, ..._args: any[]): any {
		this._helpWindow = helpWindow;
		this.callUpdateHelp();
	}

	showHelpWindow(..._args: any[]): any {
		if (this._helpWindow) {
			this._helpWindow.show();
		}
	}

	hideHelpWindow(..._args: any[]): any {
		if (this._helpWindow) {
			this._helpWindow.hide();
		}
	}

	setHandler(symbol?: any, method?: any, ..._args: any[]): any {
		this._handlers[symbol] = method;
	}

	isHandled(symbol?: any, ..._args: any[]): any {
		return !!this._handlers[symbol];
	}

	callHandler(symbol?: any, ..._args: any[]): any {
		if (this.isHandled(symbol)) {
			this._handlers[symbol]();
		}
	}

	isOpenAndActive(..._args: any[]): any {
		return this.isOpen() && this.visible && this.active;
	}

	isCursorMovable(..._args: any[]): any {
		return this.isOpenAndActive() && !this._cursorFixed && !this._cursorAll && this.maxItems() > 0;
	}

	cursorDown(wrap?: any, ..._args: any[]): any {
		const index: any = this.index();
		const maxItems: any = this.maxItems();
		const maxCols: any = this.maxCols();
		if (index < maxItems - maxCols || (wrap && maxCols === 1)) {
			this.smoothSelect((index + maxCols) % maxItems);
		}
	}

	cursorUp(wrap?: any, ..._args: any[]): any {
		const index: any = Math.max(0, this.index());
		const maxItems: any = this.maxItems();
		const maxCols: any = this.maxCols();
		if (index >= maxCols || (wrap && maxCols === 1)) {
			this.smoothSelect((index - maxCols + maxItems) % maxItems);
		}
	}

	cursorRight(wrap?: any, ..._args: any[]): any {
		const index: any = this.index();
		const maxItems: any = this.maxItems();
		const maxCols: any = this.maxCols();
		const horizontal: any = this.isHorizontal();
		if (maxCols >= 2 && (index < maxItems - 1 || (wrap && horizontal))) {
			this.smoothSelect((index + 1) % maxItems);
		}
	}

	cursorLeft(wrap?: any, ..._args: any[]): any {
		const index: any = Math.max(0, this.index());
		const maxItems: any = this.maxItems();
		const maxCols: any = this.maxCols();
		const horizontal: any = this.isHorizontal();
		if (maxCols >= 2 && (index > 0 || (wrap && horizontal))) {
			this.smoothSelect((index - 1 + maxItems) % maxItems);
		}
	}

	cursorPagedown(..._args: any[]): any {
		const index: any = this.index();
		const maxItems: any = this.maxItems();
		if (this.topRow() + this.maxPageRows() < this.maxRows()) {
			this.smoothScrollDown(this.maxPageRows());
			this.select(Math.min(index + this.maxPageItems(), maxItems - 1));
		}
	}

	cursorPageup(..._args: any[]): any {
		const index: any = this.index();
		if (this.topRow() > 0) {
			this.smoothScrollUp(this.maxPageRows());
			this.select(Math.max(index - this.maxPageItems(), 0));
		}
	}

	isScrollEnabled(..._args: any[]): any {
		return this.active || this.index() < 0;
	}

	update(..._args: any[]): any {
		this.processCursorMove();
		this.processHandling();
		this.processTouch();
		Window_Scrollable.prototype.update.call(this);
	}

	processCursorMove(..._args: any[]): any {
		if (this.isCursorMovable()) {
			const lastIndex: any = this.index();
			if (Input.isRepeated("down")) {
				this.cursorDown(Input.isTriggered("down"));
			}
			if (Input.isRepeated("up")) {
				this.cursorUp(Input.isTriggered("up"));
			}
			if (Input.isRepeated("right")) {
				this.cursorRight(Input.isTriggered("right"));
			}
			if (Input.isRepeated("left")) {
				this.cursorLeft(Input.isTriggered("left"));
			}
			if (!this.isHandled("pagedown") && Input.isTriggered("pagedown")) {
				this.cursorPagedown();
			}
			if (!this.isHandled("pageup") && Input.isTriggered("pageup")) {
				this.cursorPageup();
			}
			if (this.index() !== lastIndex) {
				this.playCursorSound();
			}
		}
	}

	processHandling(..._args: any[]): any {
		if (this.isOpenAndActive()) {
			if (this.isOkEnabled() && this.isOkTriggered()) {
				return this.processOk();
			}
			if (this.isCancelEnabled() && this.isCancelTriggered()) {
				return this.processCancel();
			}
			if (this.isHandled("pagedown") && Input.isTriggered("pagedown")) {
				return this.processPagedown();
			}
			if (this.isHandled("pageup") && Input.isTriggered("pageup")) {
				return this.processPageup();
			}
		}
	}

	processTouch(..._args: any[]): any {
		if (this.isOpenAndActive()) {
			if (this.isHoverEnabled() && TouchInput.isHovered()) {
				this.onTouchSelect(false);
			} else if (TouchInput.isTriggered()) {
				this.onTouchSelect(true);
			}
			if (TouchInput.isClicked()) {
				this.onTouchOk();
			} else if (TouchInput.isCancelled()) {
				this.onTouchCancel();
			}
		}
	}

	isHoverEnabled(..._args: any[]): any {
		return true;
	}

	onTouchSelect(trigger?: any, ..._args: any[]): any {
		this._doubleTouch = false;
		if (this.isCursorMovable()) {
			const lastIndex: any = this.index();
			const hitIndex: any = this.hitIndex();
			if (hitIndex >= 0) {
				if (hitIndex === this.index()) {
					this._doubleTouch = true;
				}
				this.select(hitIndex);
			}
			if (trigger && this.index() !== lastIndex) {
				this.playCursorSound();
			}
		}
	}

	onTouchOk(..._args: any[]): any {
		if (this.isTouchOkEnabled()) {
			const hitIndex: any = this.hitIndex();
			if (this._cursorFixed) {
				if (hitIndex === this.index()) {
					this.processOk();
				}
			} else if (hitIndex >= 0) {
				this.processOk();
			}
		}
	}

	onTouchCancel(..._args: any[]): any {
		if (this.isCancelEnabled()) {
			this.processCancel();
		}
	}

	hitIndex(..._args: any[]): any {
		const touchPos: any = new Point(TouchInput.x, TouchInput.y);
		const localPos: any = this.worldTransform.applyInverse(touchPos);
		return this.hitTest(localPos.x, localPos.y);
	}

	hitTest(x?: any, y?: any, ..._args: any[]): any {
		if (Utils.contains(this.innerRect, x, y)) {
			const cx: any = this.origin.x + x - this.padding;
			const cy: any = this.origin.y + y - this.padding;
			const topIndex: any = this.topIndex();
			for (let i: any = 0; i < this.maxVisibleItems(); i++) {
				const index: any = topIndex + i;
				if (index < this.maxItems()) {
					const rect: any = this.itemRect(index);
					if (Utils.contains(rect, cx, cy)) {
						return index;
					}
				}
			}
		}
		return -1;
	}

	isTouchOkEnabled(..._args: any[]): any {
		return this.isOkEnabled() && (this._cursorFixed || this._cursorAll || this._doubleTouch);
	}

	isOkEnabled(..._args: any[]): any {
		return this.isHandled("ok");
	}

	isCancelEnabled(..._args: any[]): any {
		return this.isHandled("cancel");
	}

	isOkTriggered(..._args: any[]): any {
		return this._canRepeat ? Input.isRepeated("ok") : Input.isTriggered("ok");
	}

	isCancelTriggered(..._args: any[]): any {
		return Input.isRepeated("cancel");
	}

	processOk(..._args: any[]): any {
		if (this.isCurrentItemEnabled()) {
			this.playOkSound();
			this.updateInputData();
			this.deactivate();
			this.callOkHandler();
		} else {
			this.playBuzzerSound();
		}
	}

	callOkHandler(..._args: any[]): any {
		this.callHandler("ok");
	}

	processCancel(..._args: any[]): any {
		SoundManager.playCancel();
		this.updateInputData();
		this.deactivate();
		this.callCancelHandler();
	}

	callCancelHandler(..._args: any[]): any {
		this.callHandler("cancel");
	}

	processPageup(..._args: any[]): any {
		this.updateInputData();
		this.deactivate();
		this.callHandler("pageup");
	}

	processPagedown(..._args: any[]): any {
		this.updateInputData();
		this.deactivate();
		this.callHandler("pagedown");
	}

	updateInputData(..._args: any[]): any {
		Input.update();
		TouchInput.update();
		this.clearScrollStatus();
	}

	ensureCursorVisible(smooth?: any, ..._args: any[]): any {
		if (this._cursorAll) {
			this.scrollTo(0, 0);
		} else if (this.innerHeight > 0 && this.row() >= 0) {
			const scrollY: any = this.scrollY();
			const itemTop: any = this.row() * this.itemHeight();
			const itemBottom: any = itemTop + this.itemHeight();
			const scrollMin: any = itemBottom - this.innerHeight;
			if (scrollY > itemTop) {
				if (smooth) {
					this.smoothScrollTo(0, itemTop);
				} else {
					this.scrollTo(0, itemTop);
				}
			} else if (scrollY < scrollMin) {
				if (smooth) {
					this.smoothScrollTo(0, scrollMin);
				} else {
					this.scrollTo(0, scrollMin);
				}
			}
		}
	}

	callUpdateHelp(..._args: any[]): any {
		if (this.active && this._helpWindow) {
			this.updateHelp();
		}
	}

	updateHelp(..._args: any[]): any {
		this._helpWindow.clear();
	}

	setHelpWindowItem(item?: any, ..._args: any[]): any {
		if (this._helpWindow) {
			this._helpWindow.setItem(item);
		}
	}

	isCurrentItemEnabled(..._args: any[]): any {
		return true;
	}

	drawAllItems(..._args: any[]): any {
		const topIndex: any = this.topIndex();
		for (let i: any = 0; i < this.maxVisibleItems(); i++) {
			const index: any = topIndex + i;
			if (index < this.maxItems()) {
				this.drawItemBackground(index);
				this.drawItem(index);
			}
		}
	}

	drawItem(..._args: any[]): any {
		//
	}

	clearItem(index?: any, ..._args: any[]): any {
		const rect: any = this.itemRect(index);
		this.contents.clearRect(rect.x, rect.y, rect.width, rect.height);
		this.contentsBack.clearRect(rect.x, rect.y, rect.width, rect.height);
	}

	drawItemBackground(index?: any, ..._args: any[]): any {
		const rect: any = this.itemRect(index);
		this.drawBackgroundRect(rect);
	}

	drawBackgroundRect(rect?: any, ..._args: any[]): any {
		const c1: any = ColorManager.itemBackColor1();
		const c2: any = ColorManager.itemBackColor2();
		const x: any = rect.x;
		const y: any = rect.y;
		const w: any = rect.width;
		const h: any = rect.height;
		this.contentsBack.gradientFillRect(x, y, w, h, c1, c2, true);
		this.contentsBack.strokeRect(x, y, w, h, c1);
	}

	redrawItem(index?: any, ..._args: any[]): any {
		if (index >= 0) {
			this.clearItem(index);
			this.drawItemBackground(index);
			this.drawItem(index);
		}
	}

	redrawCurrentItem(..._args: any[]): any {
		this.redrawItem(this.index());
	}

	refresh(..._args: any[]): any {
		this.paint();
	}

	paint(..._args: any[]): any {
		if (this.contents) {
			this.contents.clear();
			this.contentsBack.clear();
			this.drawAllItems();
		}
	}

	refreshCursor(..._args: any[]): any {
		if (this._cursorAll) {
			this.refreshCursorForAll();
		} else if (this.index() >= 0) {
			const rect: any = this.itemRect(this.index());
			this.setCursorRect(rect.x, rect.y, rect.width, rect.height);
		} else {
			this.setCursorRect(0, 0, 0, 0);
		}
	}

	refreshCursorForAll(..._args: any[]): any {
		const maxItems: any = this.maxItems();
		if (maxItems > 0) {
			const rect: any = this.itemRect(0);
			rect.enlarge(this.itemRect(maxItems - 1));
			this.setCursorRect(rect.x, rect.y, rect.width, rect.height);
		} else {
			this.setCursorRect(0, 0, 0, 0);
		}
	}
}
