// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Bitmap } from "../core/Bitmap";
import { Rectangle } from "../core/Rectangle";
import { Sprite } from "../core/Sprite";
import { Utils } from "../core/Utils";
import { Window } from "../core/Window";
import { ColorManager } from "../managers/ColorManager";
import { $gameSystem, $gameVariables, $gameActors, $gameParty } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { SoundManager } from "../managers/SoundManager";
import { TextManager } from "../managers/TextManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

// Window.pngから色情報を取得するために毎回ImageDataを使い捨てるのが無駄なので、これらの変数で色情報をキャッシュする
const textColorMap: { [num: number]: string } = {};
let pendingColor: string;

export interface TextState {
	index?: number;
	x?: number;
	y?: number;
	left?: number;
	text: string;
	height?: number;
}

export class Window_Base extends Window {
	static _iconWidth: number = 32;

	static _iconHeight: number = 32;

	static _faceWidth: number = 144;

	static _faceHeight: number = 144;

	[key: string]: any;

	_opening: boolean;

	_closing: boolean;

	_dimmerSprite: Sprite;

	constructor(...args: any[]) {
		super(...args);
	}

	standardFontFace(..._args: any[]) {
		return $gameSystem.mainFontFace();
	}

	standardFontSize(..._args: any[]) {
		return $gameSystem.mainFontSize();
	}

	standardPadding(..._args: any[]) {
		return $gameSystem.windowPadding();
	}

	textPadding(..._args: any[]) {
		return 6;
	}

	standardBackOpacity(..._args: any[]) {
		return 192;
	}

	textColor(n: number, ..._args: any[]) {
		if (!textColorMap[n]) {
			const px: any = 96 + (n % 8) * 12 + 6;
			const py: any = 144 + Math.floor(n / 8) * 12 + 6;
			textColorMap[n] = this.windowskin.getPixel(px, py);
		}
		return textColorMap[n];
	}

	normalColor(..._args: any[]) {
		return this.textColor(0);
	}

	crisisColor(..._args: any[]) {
		return this.textColor(17);
	}

	deathColor(..._args: any[]) {
		return this.textColor(18);
	}

	gaugeBackColor(..._args: any[]) {
		return this.textColor(19);
	}

	hpGaugeColor1(..._args: any[]) {
		return this.textColor(20);
	}

	hpGaugeColor2(..._args: any[]) {
		return this.textColor(21);
	}

	mpGaugeColor1(..._args: any[]) {
		return this.textColor(22);
	}

	mpGaugeColor2(..._args: any[]) {
		return this.textColor(23);
	}

	mpCostColor(..._args: any[]) {
		return this.textColor(23);
	}

	powerUpColor(..._args: any[]) {
		return this.textColor(24);
	}

	powerDownColor(..._args: any[]) {
		return this.textColor(25);
	}

	tpGaugeColor1(..._args: any[]) {
		return this.textColor(28);
	}

	tpGaugeColor2(..._args: any[]) {
		return this.textColor(29);
	}

	tpCostColor(..._args: any[]) {
		return this.textColor(29);
	}

	pendingColor(..._args: any[]) {
		if (!pendingColor) {
			pendingColor = this.windowskin.getPixel(120, 120);
		}
		return pendingColor;
	}

	canvasToLocalX(x: number, ..._args: any[]) {
		let node: any = this;
		while (node && typeof node.x === "number") {
			// g.Scene に到達すると x が存在しない
			x -= node.x;
			node = node.parent as any;
		}
		return x;
	}

	canvasToLocalY(y: number, ..._args: any[]) {
		let node: any = this;
		while (node && typeof node.y === "number") {
			// g.Scene に到達すると y が存在しない
			y -= node.y;
			node = node.parent as any;
		}
		return y;
	}

	initialize(rect?: any, y?: any, width?: any, height?: any, ..._args: any[]): any {
		Window.prototype.initialize.call(this);
		if (typeof rect === "number") rect = new Rectangle(rect, y, width, height);
		this.loadWindowskin();
		this.checkRectObject(rect);
		this.move(rect.x, rect.y, rect.width, rect.height);
		this.updatePadding();
		this.updateBackOpacity();
		this.updateTone();
		this.createContents();
		this._opening = false;
		this._closing = false;
		this._dimmerSprite = null;
	}

	destroy(options?: any, ..._args: any[]): any {
		this.destroyContents();
		if (this._dimmerSprite) {
			this._dimmerSprite.bitmap.destroy();
		}
		Window.prototype.destroy.call(this, options);
	}

	checkRectObject(rect?: any, ..._args: any[]): any {
		if (typeof rect !== "object" || !("x" in rect)) {
			throw new Error("Argument must be a Rectangle");
		}
	}

	lineHeight(..._args: any[]): any {
		return 36;
	}

	itemWidth(..._args: any[]): any {
		return this.innerWidth;
	}

	itemHeight(..._args: any[]): any {
		return this.lineHeight();
	}

	itemPadding(..._args: any[]): any {
		return 8;
	}

	baseTextRect(..._args: any[]): any {
		const rect: any = new Rectangle(0, 0, this.innerWidth, this.innerHeight);
		rect.pad(-this.itemPadding(), 0);
		return rect;
	}

	loadWindowskin(..._args: any[]): any {
		this.windowskin = ImageManager.loadSystem("Window");
	}

	updatePadding(..._args: any[]): any {
		this.padding = $gameSystem.windowPadding();
	}

	updateBackOpacity(..._args: any[]): any {
		this.backOpacity = $gameSystem.windowOpacity();
	}

	fittingHeight(numLines?: any, ..._args: any[]): any {
		return numLines * this.itemHeight() + $gameSystem.windowPadding() * 2;
	}

	updateTone(..._args: any[]): any {
		const tone: any = $gameSystem.windowTone();
		this.setTone(tone[0], tone[1], tone[2]);
	}

	createContents(..._args: any[]): any {
		const width: any = this.contentsWidth();
		const height: any = this.contentsHeight();
		this.destroyContents();
		this.contents = new Bitmap(width, height);
		this.contentsBack = new Bitmap(width, height);
		this.resetFontSettings();
	}

	destroyContents(..._args: any[]): any {
		if (this.contents) {
			this.contents.destroy();
		}
		if (this.contentsBack) {
			this.contentsBack.destroy();
		}
	}

	contentsWidth(..._args: any[]): any {
		return this.innerWidth;
	}

	contentsHeight(..._args: any[]): any {
		return this.innerHeight;
	}

	resetFontSettings(..._args: any[]): any {
		this.contents.fontFace = $gameSystem.mainFontFace();
		this.contents.fontSize = $gameSystem.mainFontSize();
		this.resetTextColor();
	}

	resetTextColor(..._args: any[]): any {
		this.changeTextColor(ColorManager.normalColor());
		this.changeOutlineColor(ColorManager.outlineColor());
	}

	update(..._args: any[]): any {
		Window.prototype.update.call(this);
		this.updateTone();
		this.updateOpen();
		this.updateClose();
		this.updateBackgroundDimmer();
	}

	updateOpen(..._args: any[]): any {
		if (this._opening) {
			this.openness += 32;
			if (this.isOpen()) {
				this._opening = false;
			}
		}
	}

	updateClose(..._args: any[]): any {
		if (this._closing) {
			this.openness -= 32;
			if (this.isClosed()) {
				this._closing = false;
			}
		}
	}

	open(..._args: any[]): any {
		if (!this.isOpen()) {
			this._opening = true;
		}
		this._closing = false;
	}

	close(..._args: any[]): any {
		if (!this.isClosed()) {
			this._closing = true;
		}
		this._opening = false;
	}

	isOpening(..._args: any[]): any {
		return this._opening;
	}

	isClosing(..._args: any[]): any {
		return this._closing;
	}

	show(..._args: any[]): any {
		this.visible = true;
	}

	hide(..._args: any[]): any {
		this.visible = false;
	}

	activate(..._args: any[]): any {
		this.active = true;
	}

	deactivate(..._args: any[]): any {
		this.active = false;
	}

	systemColor(..._args: any[]): any {
		return ColorManager.systemColor();
	}

	translucentOpacity(..._args: any[]): any {
		return 160;
	}

	changeTextColor(color?: any, ..._args: any[]): any {
		this.contents.textColor = color;
	}

	changeOutlineColor(color?: any, ..._args: any[]): any {
		this.contents.outlineColor = color;
	}

	changePaintOpacity(enabled?: any, ..._args: any[]): any {
		this.contents.paintOpacity = enabled ? 255 : this.translucentOpacity();
	}

	drawRect(x?: any, y?: any, width?: any, height?: any, ..._args: any[]): any {
		const outlineColor: any = this.contents.outlineColor;
		const mainColor: any = this.contents.textColor;
		this.contents.fillRect(x, y, width, height, outlineColor);
		this.contents.fillRect(x + 1, y + 1, width - 2, height - 2, mainColor);
	}

	drawText(text?: any, x?: any, y?: any, maxWidth?: any, align?: any, ..._args: any[]): any {
		this.contents.drawText(text, x, y, maxWidth, this.lineHeight(), align);
	}

	textWidth(text?: any, ..._args: any[]): any {
		return this.contents.measureTextWidth(text);
	}

	drawTextEx(text?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		this.resetFontSettings();
		const textState: any = this.createTextState(text, x, y, width);
		this.processAllText(textState);
		return textState.outputWidth;
	}

	textSizeEx(text?: any, ..._args: any[]): any {
		this.resetFontSettings();
		const textState: any = this.createTextState(text, 0, 0, 0);
		textState.drawing = false;
		this.processAllText(textState);
		return { width: textState.outputWidth, height: textState.outputHeight };
	}

	createTextState(text?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		const rtl: any = Utils.containsArabic(text);
		const textState: any = {};
		textState.text = this.convertEscapeCharacters(text);
		textState.index = 0;
		textState.x = rtl ? x + width : x;
		textState.y = y;
		textState.width = width;
		textState.height = this.calcTextHeight(textState);
		textState.startX = textState.x;
		textState.startY = textState.y;
		textState.rtl = rtl;
		textState.buffer = this.createTextBuffer(rtl);
		textState.drawing = true;
		textState.outputWidth = 0;
		textState.outputHeight = 0;
		return textState;
	}

	processAllText(textState?: any, ..._args: any[]): any {
		while (textState.index < textState.text.length) {
			this.processCharacter(textState);
		}
		this.flushTextState(textState);
	}

	flushTextState(textState?: any, ..._args: any[]): any {
		const text: any = textState.buffer;
		const rtl: any = textState.rtl;
		const width: any = this.textWidth(text);
		const height: any = textState.height;
		const x: any = rtl ? textState.x - width : textState.x;
		const y: any = textState.y;
		if (textState.drawing) {
			this.contents.drawText(text, x, y, width, height);
		}
		textState.x += rtl ? -width : width;
		textState.buffer = this.createTextBuffer(rtl);
		const outputWidth: any = Math.abs(textState.x - textState.startX);
		if (textState.outputWidth < outputWidth) {
			textState.outputWidth = outputWidth;
		}
		textState.outputHeight = y - textState.startY + height;
	}

	createTextBuffer(rtl?: any, ..._args: any[]): any {
		// U+202B: RIGHT-TO-LEFT EMBEDDING
		return rtl ? "\u202B" : "";
	}

	convertEscapeCharacters(text?: any, ..._args: any[]): any {
		/* eslint no-control-regex: 0 */
		text = text.replace(/\\/g, "\x1b");
		text = text.replace(/\x1b\x1b/g, "\\");
		while (text.match(/\x1bV\[(\d+)\]/gi)) {
			text = text.replace(/\x1bV\[(\d+)\]/gi, (_: any, p1: any) => $gameVariables.value(parseInt(p1, 10)));
		}
		text = text.replace(/\x1bN\[(\d+)\]/gi, (_: any, p1: any) => this.actorName(parseInt(p1, 10)));
		text = text.replace(/\x1bP\[(\d+)\]/gi, (_: any, p1: any) => this.partyMemberName(parseInt(p1, 10)));
		text = text.replace(/\x1bG/gi, TextManager.currencyUnit);
		return text;
	}

	actorName(n?: any, ..._args: any[]): any {
		const actor: any = n >= 1 ? $gameActors.actor(n) : null;
		return actor ? actor.name() : "";
	}

	partyMemberName(n?: any, ..._args: any[]): any {
		const actor: any = n >= 1 ? $gameParty.members()[n - 1] : null;
		return actor ? actor.name() : "";
	}

	processCharacter(textState?: any, ..._args: any[]): any {
		const c: any = textState.text[textState.index++];
		if (c.charCodeAt(0) < 0x20) {
			this.flushTextState(textState);
			this.processControlCharacter(textState, c);
		} else {
			textState.buffer += c;
		}
	}

	processControlCharacter(textState?: any, c?: any, ..._args: any[]): any {
		if (c === "\n") {
			this.processNewLine(textState);
		}
		if (c === "\x1b") {
			const code: any = this.obtainEscapeCode(textState);
			this.processEscapeCharacter(code, textState);
		}
	}

	processNewLine(textState?: any, ..._args: any[]): any {
		textState.x = textState.startX;
		textState.y += textState.height;
		textState.height = this.calcTextHeight(textState);
	}

	obtainEscapeCode(textState?: any, ..._args: any[]): any {
		const regExp: any = /^[$.|^!><{}\\]|^[A-Z]+/i;
		const arr: any = regExp.exec(textState.text.slice(textState.index));
		if (arr) {
			textState.index += arr[0].length;
			return arr[0].toUpperCase();
		} else {
			return "";
		}
	}

	obtainEscapeParam(textState?: any, ..._args: any[]): any {
		const regExp: any = /^\[\d+\]/;
		const arr: any = regExp.exec(textState.text.slice(textState.index));
		if (arr) {
			textState.index += arr[0].length;
			return parseInt(arr[0].slice(1), 10);
		} else {
			return "";
		}
	}

	processEscapeCharacter(code?: any, textState?: any, ..._args: any[]): any {
		switch (code) {
			case "C":
				this.processColorChange(this.obtainEscapeParam(textState));
				break;
			case "I":
				this.processDrawIcon(this.obtainEscapeParam(textState), textState);
				break;
			case "PX":
				textState.x = this.obtainEscapeParam(textState);
				break;
			case "PY":
				textState.y = this.obtainEscapeParam(textState);
				break;
			case "FS":
				this.contents.fontSize = this.obtainEscapeParam(textState);
				break;
			case "{":
				this.makeFontBigger();
				break;
			case "}":
				this.makeFontSmaller();
				break;
		}
	}

	processColorChange(colorIndex?: any, ..._args: any[]): any {
		this.changeTextColor(ColorManager.textColor(colorIndex));
	}

	processDrawIcon(iconIndex?: any, textState?: any, ..._args: any[]): any {
		const deltaX: any = ImageManager.standardIconWidth - ImageManager.iconWidth;
		const deltaY: any = ImageManager.standardIconHeight - ImageManager.iconHeight;
		if (textState.drawing) {
			const x: any = textState.x + deltaX / 2 + 2;
			const y: any = textState.y + deltaY / 2 + 2;
			this.drawIcon(iconIndex, x, y);
		}
		textState.x += ImageManager.standardIconWidth + 4;
	}

	makeFontBigger(..._args: any[]): any {
		if (this.contents.fontSize <= 96) {
			this.contents.fontSize += 12;
		}
	}

	makeFontSmaller(..._args: any[]): any {
		if (this.contents.fontSize >= 24) {
			this.contents.fontSize -= 12;
		}
	}

	calcTextHeight(textState?: any, _all?: boolean, ..._args: any[]): any {
		const fontSize: any = this.contents.fontSize;
		const lines: any = textState.text.slice(textState.index).split("\n");
		const height: any = this.maxFontSizeInLine(lines[0]) + this.lineHeight() - $gameSystem.mainFontSize();
		this.contents.fontSize = fontSize;
		return height;
	}

	maxFontSizeInLine(line?: any, ..._args: any[]): any {
		let maxFontSize: any = this.contents.fontSize;
		const regExp: any = /\x1b({|}|FS)(\[(\d+)])?/gi;
		for (;;) {
			const array: any = regExp.exec(line);
			if (!array) {
				break;
			}
			const code: any = String(array[1]).toUpperCase();
			if (code === "{") {
				this.makeFontBigger();
			} else if (code === "}") {
				this.makeFontSmaller();
			} else if (code === "FS") {
				this.contents.fontSize = parseInt(array[3], 10);
			}
			if (this.contents.fontSize > maxFontSize) {
				maxFontSize = this.contents.fontSize;
			}
		}
		return maxFontSize;
	}

	drawIcon(iconIndex?: any, x?: any, y?: any, ..._args: any[]): any {
		const bitmap: any = ImageManager.loadSystem("IconSet");
		const pw: any = ImageManager.iconWidth;
		const ph: any = ImageManager.iconHeight;
		const sx: any = (iconIndex % 16) * pw;
		const sy: any = Math.floor(iconIndex / 16) * ph;
		this.contents.blt(bitmap, sx, sy, pw, ph, x, y);
	}

	drawFace(faceName?: any, faceIndex?: any, x?: any, y?: any, width?: any, height?: any, ..._args: any[]): any {
		width = width || ImageManager.standardFaceWidth;
		height = height || ImageManager.standardFaceHeight;
		const bitmap: any = ImageManager.loadFace(faceName);
		const pw: any = ImageManager.faceWidth;
		const ph: any = ImageManager.faceHeight;
		const sw: any = Math.min(width, pw);
		const sh: any = Math.min(height, ph);
		const dx: any = Math.floor(x + Math.max(width - pw, 0) / 2);
		const dy: any = Math.floor(y + Math.max(height - ph, 0) / 2);
		const sx: any = Math.floor((faceIndex % 4) * pw + (pw - sw) / 2);
		const sy: any = Math.floor(Math.floor(faceIndex / 4) * ph + (ph - sh) / 2);
		this.contents.blt(bitmap, sx, sy, sw, sh, dx, dy);
	}

	drawCharacter(characterName?: any, characterIndex?: any, x?: any, y?: any, ..._args: any[]): any {
		const bitmap: any = ImageManager.loadCharacter(characterName);
		const big: any = ImageManager.isBigCharacter(characterName);
		const pw: any = bitmap.width / (big ? 3 : 12);
		const ph: any = bitmap.height / (big ? 4 : 8);
		const n: any = big ? 0 : characterIndex;
		const sx: any = ((n % 4) * 3 + 1) * pw;
		const sy: any = Math.floor(n / 4) * 4 * ph;
		this.contents.blt(bitmap, sx, sy, pw, ph, x - pw / 2, y - ph);
	}

	drawItemName(item?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		if (item) {
			const iconY: any = y + (this.lineHeight() - ImageManager.iconHeight) / 2;
			const delta: any = ImageManager.standardIconWidth - ImageManager.iconWidth;
			const textMargin: any = ImageManager.standardIconWidth + 4;
			const itemWidth: any = Math.max(0, width - textMargin);
			this.resetTextColor();
			this.drawIcon(item.iconIndex, x + delta / 2, iconY);
			this.drawText(item.name, x + textMargin, y, itemWidth);
		}
	}

	drawCurrencyValue(value?: any, unit?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		const unitWidth: any = Math.min(80, this.textWidth(unit));
		this.resetTextColor();
		this.drawText(value, x, y, width - unitWidth - 6, "right");
		this.changeTextColor(ColorManager.systemColor());
		this.drawText(unit, x + width - unitWidth, y, unitWidth, "right");
	}

	setBackgroundType(type?: any, ..._args: any[]): any {
		if (type === 0) {
			this.opacity = 255;
		} else {
			this.opacity = 0;
		}
		if (type === 1) {
			this.showBackgroundDimmer();
		} else {
			this.hideBackgroundDimmer();
		}
	}

	showBackgroundDimmer(..._args: any[]): any {
		if (!this._dimmerSprite) {
			this.createDimmerSprite();
		}
		const bitmap: any = this._dimmerSprite.bitmap;
		if (bitmap.width !== this.width || bitmap.height !== this.height) {
			this.refreshDimmerBitmap();
		}
		this._dimmerSprite.visible = true;
		this.updateBackgroundDimmer();
	}

	createDimmerSprite(..._args: any[]): any {
		this._dimmerSprite = new Sprite();
		this._dimmerSprite.bitmap = new Bitmap(0, 0);
		this._dimmerSprite.x = -4;
		this.addChildToBack(this._dimmerSprite);
	}

	hideBackgroundDimmer(..._args: any[]): any {
		if (this._dimmerSprite) {
			this._dimmerSprite.visible = false;
		}
	}

	updateBackgroundDimmer(..._args: any[]): any {
		if (this._dimmerSprite) {
			this._dimmerSprite.opacity = this.openness;
		}
	}

	refreshDimmerBitmap(..._args: any[]): any {
		if (this._dimmerSprite) {
			const bitmap: any = this._dimmerSprite.bitmap;
			const w: any = this.width > 0 ? this.width + 8 : 0;
			const h: any = this.height;
			const m: any = this.padding;
			const c1: any = ColorManager.dimColor1();
			const c2: any = ColorManager.dimColor2();
			bitmap.resize(w, h);
			bitmap.gradientFillRect(0, 0, w, m, c2, c1, true);
			bitmap.fillRect(0, m, w, h - m * 2, c1);
			bitmap.gradientFillRect(0, h - m, w, m, c1, c2, true);
			this._dimmerSprite.setFrame(0, 0, w, h);
		}
	}

	playCursorSound(..._args: any[]): any {
		SoundManager.playCursor();
	}

	playOkSound(..._args: any[]): any {
		SoundManager.playOk();
	}

	playBuzzerSound(..._args: any[]): any {
		SoundManager.playBuzzer();
	}
}
