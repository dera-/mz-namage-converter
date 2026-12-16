// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import type { Bitmap } from "../core/Bitmap";
import { Graphics } from "../core/Graphics";
import { Input } from "../core/Input";
import { TouchInput } from "../core/TouchInput";
import { $gameMessage } from "../managers/globals";
import { $gameSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import type { TextState } from "./WindowBase";
import { Window_Base } from "./WindowBase";
import type { Window_ChoiceList } from "./WindowChoiceList";
import type { Window_EventItem } from "./WindowEventItem";
import type { Window_Gold } from "./WindowGold";
import type { Window_NumberInput } from "./WindowNumberInput";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_Message extends Window_Base {
	[key: string]: any;

	_imageReservationId: number;

	_background: number;

	_positionType: number;

	_waitCount: number;

	_faceBitmap: Bitmap;

	_textState: TextState;

	_goldWindow: Window_Gold;

	_choiceWindow: Window_ChoiceList;

	_numberWindow: Window_NumberInput;

	_itemWindow: Window_EventItem;

	_showFast: boolean;

	_lineShowFast: boolean;

	_pauseSkip: boolean;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Base.prototype.initialize.call(this, rect);
		this.openness = 0;
		this.initMembers();
	}

	initMembers(..._args: any[]): any {
		this._background = 0;
		this._positionType = 2;
		this._waitCount = 0;
		this._faceBitmap = null;
		this._textState = null;
		this._goldWindow = null;
		this._nameBoxWindow = null;
		this._choiceListWindow = null;
		this._numberInputWindow = null;
		this._eventItemWindow = null;
		this.clearFlags();
	}

	setGoldWindow(goldWindow?: any, ..._args: any[]): any {
		this._goldWindow = goldWindow;
	}

	setNameBoxWindow(nameBoxWindow?: any, ..._args: any[]): any {
		this._nameBoxWindow = nameBoxWindow;
	}

	setChoiceListWindow(choiceListWindow?: any, ..._args: any[]): any {
		this._choiceListWindow = choiceListWindow;
	}

	setNumberInputWindow(numberInputWindow?: any, ..._args: any[]): any {
		this._numberInputWindow = numberInputWindow;
	}

	setEventItemWindow(eventItemWindow?: any, ..._args: any[]): any {
		this._eventItemWindow = eventItemWindow;
	}

	clearFlags(..._args: any[]): any {
		this._showFast = false;
		this._lineShowFast = false;
		this._pauseSkip = false;
	}

	update(..._args: any[]): any {
		this.checkToNotClose();
		Window_Base.prototype.update.call(this);
		this.synchronizeNameBox();
		while (!this.isOpening() && !this.isClosing()) {
			if (this.updateWait()) {
				return;
			} else if (this.updateLoading()) {
				return;
			} else if (this.updateInput()) {
				return;
			} else if (this.updateMessage()) {
				return;
			} else if (this.canStart()) {
				this.startMessage();
			} else {
				this.startInput();
				return;
			}
		}
	}

	checkToNotClose(..._args: any[]): any {
		if (this.isOpen() && this.isClosing() && this.doesContinue()) {
			this.open();
		}
	}

	synchronizeNameBox(..._args: any[]): any {
		this._nameBoxWindow.openness = this.openness;
	}

	canStart(..._args: any[]): any {
		return $gameMessage.hasText() && !$gameMessage.scrollMode();
	}

	startMessage(..._args: any[]): any {
		const text: any = $gameMessage.allText();
		const textState: any = this.createTextState(text, 0, 0, 0);
		textState.x = this.newLineX(textState);
		textState.startX = textState.x;
		this._textState = textState;
		this.newPage(this._textState);
		this.updatePlacement();
		this.updateBackground();
		this.open();
		this._nameBoxWindow.start();
	}

	newLineX(textState?: any, ..._args: any[]): any {
		const faceExists: any = $gameMessage.faceName() !== "";
		const faceWidth: any = ImageManager.standardFaceWidth;
		const spacing: any = 20;
		const margin: any = faceExists ? faceWidth + spacing : 4;
		return textState.rtl ? this.innerWidth - margin : margin;
	}

	updatePlacement(..._args: any[]): any {
		const goldWindow: any = this._goldWindow;
		this._positionType = $gameMessage.positionType();
		this.y = (this._positionType * (Graphics.boxHeight - this.height)) / 2;
		if (goldWindow) {
			goldWindow.y = this.y > 0 ? 0 : Graphics.boxHeight - goldWindow.height;
		}
	}

	updateBackground(..._args: any[]): any {
		this._background = $gameMessage.background();
		this.setBackgroundType(this._background);
	}

	terminateMessage(..._args: any[]): any {
		this.close();
		this._goldWindow.close();
		$gameMessage.clear();
	}

	updateWait(..._args: any[]): any {
		if (this._waitCount > 0) {
			this._waitCount--;
			return true;
		} else {
			return false;
		}
	}

	cancelWait(..._args: any[]): any {
		if ($gameSystem.isMessageSkipEnabled()) {
			this._waitCount = 0;
		}
	}

	updateLoading(..._args: any[]): any {
		if (this._faceBitmap) {
			if (this._faceBitmap.isReady()) {
				this.drawMessageFace();
				this._faceBitmap = null;
				return false;
			} else {
				return true;
			}
		} else {
			return false;
		}
	}

	updateInput(..._args: any[]): any {
		if (this.isAnySubWindowActive()) {
			return true;
		}
		if (this.pause) {
			if (this.isTriggered()) {
				Input.update();
				this.pause = false;
				if (!this._textState) {
					this.terminateMessage();
				}
			}
			return true;
		}
		return false;
	}

	isAnySubWindowActive(..._args: any[]): any {
		return this._choiceListWindow.active || this._numberInputWindow.active || this._eventItemWindow.active;
	}

	updateMessage(..._args: any[]): any {
		const textState: any = this._textState;
		if (textState) {
			while (!this.isEndOfText(textState)) {
				if (this.needsNewPage(textState)) {
					this.newPage(textState);
				}
				this.updateShowFast();
				this.processCharacter(textState);
				if (this.shouldBreakHere(textState)) {
					break;
				}
			}
			this.flushTextState(textState);
			if (this.isEndOfText(textState) && !this.isWaiting()) {
				this.onEndOfText();
			}
			return true;
		} else {
			return false;
		}
	}

	shouldBreakHere(textState?: any, ..._args: any[]): any {
		if (this.canBreakHere(textState)) {
			if (!this._showFast && !this._lineShowFast) {
				return true;
			}
			if (this.isWaiting()) {
				return true;
			}
		}
		return false;
	}

	canBreakHere(textState?: any, ..._args: any[]): any {
		if (!this.isEndOfText(textState)) {
			const c: any = textState.text[textState.index];
			if (c.charCodeAt(0) >= 0xdc00 && c.charCodeAt(0) <= 0xdfff) {
				// surrogate pair
				return false;
			}
			if (textState.rtl && c.charCodeAt(0) > 0x20) {
				return false;
			}
		}
		return true;
	}

	onEndOfText(..._args: any[]): any {
		if (!this.startInput()) {
			if (!this._pauseSkip) {
				this.startPause();
			} else {
				this.terminateMessage();
			}
		}
		this._textState = null;
	}

	startInput(..._args: any[]): any {
		if ($gameMessage.isChoice()) {
			this._choiceListWindow.start();
			return true;
		} else if ($gameMessage.isNumberInput()) {
			this._numberInputWindow.start();
			return true;
		} else if ($gameMessage.isItemChoice()) {
			this._eventItemWindow.start();
			return true;
		} else {
			return false;
		}
	}

	isTriggered(..._args: any[]): any {
		return Input.isRepeated("ok") || Input.isRepeated("cancel") || TouchInput.isRepeated();
	}

	doesContinue(..._args: any[]): any {
		return $gameMessage.hasText() && !$gameMessage.scrollMode() && !this.areSettingsChanged();
	}

	areSettingsChanged(..._args: any[]): any {
		return this._background !== $gameMessage.background() || this._positionType !== $gameMessage.positionType();
	}

	updateShowFast(..._args: any[]): any {
		if (this.isTriggered()) {
			this._showFast = true;
		}
	}

	newPage(textState?: any, ..._args: any[]): any {
		this.contents.clear();
		this.resetFontSettings();
		this.clearFlags();
		this.updateSpeakerName();
		this.loadMessageFace();
		textState.x = textState.startX;
		textState.y = 0;
		textState.height = this.calcTextHeight(textState);
	}

	updateSpeakerName(..._args: any[]): any {
		this._nameBoxWindow.setName($gameMessage.speakerName());
	}

	loadMessageFace(..._args: any[]): any {
		this._faceBitmap = ImageManager.loadFace($gameMessage.faceName());
	}

	drawMessageFace(..._args: any[]): any {
		const faceName: any = $gameMessage.faceName();
		const faceIndex: any = $gameMessage.faceIndex();
		const rtl: any = $gameMessage.isRTL();
		const width: any = ImageManager.standardFaceWidth;
		const height: any = this.innerHeight;
		const x: any = rtl ? this.innerWidth - width - 4 : 4;
		this.drawFace(faceName, faceIndex, x, 0, width, height);
	}

	processControlCharacter(textState?: any, c?: any, ..._args: any[]): any {
		Window_Base.prototype.processControlCharacter.call(this, textState, c);
		if (c === "\f") {
			this.processNewPage(textState);
		}
	}

	processNewLine(textState?: any, ..._args: any[]): any {
		this._lineShowFast = false;
		Window_Base.prototype.processNewLine.call(this, textState);
		if (this.needsNewPage(textState)) {
			this.startPause();
		}
	}

	processNewPage(textState?: any, ..._args: any[]): any {
		if (textState.text[textState.index] === "\n") {
			textState.index++;
		}
		textState.y = this.contents.height;
		this.startPause();
	}

	isEndOfText(textState?: any, ..._args: any[]): any {
		return textState.index >= textState.text.length;
	}

	needsNewPage(textState?: any, ..._args: any[]): any {
		return !this.isEndOfText(textState) && textState.y + textState.height > this.contents.height;
	}

	processEscapeCharacter(code?: any, textState?: any, ..._args: any[]): any {
		switch (code) {
			case "$":
				this._goldWindow.open();
				break;
			case ".":
				this.startWait(15);
				break;
			case "|":
				this.startWait(60);
				break;
			case "!":
				this.startPause();
				break;
			case ">":
				this._lineShowFast = true;
				break;
			case "<":
				this._lineShowFast = false;
				break;
			case "^":
				this._pauseSkip = true;
				break;
			default:
				Window_Base.prototype.processEscapeCharacter.call(this, code, textState);
				break;
		}
	}

	startWait(count?: any, ..._args: any[]): any {
		this._waitCount = count;
	}

	startPause(..._args: any[]): any {
		this.startWait(10);
		this.pause = true;
	}

	isWaiting(..._args: any[]): any {
		return this.pause || this._waitCount > 0;
	}
}
