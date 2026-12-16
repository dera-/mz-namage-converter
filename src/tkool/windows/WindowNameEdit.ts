// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Rectangle } from "../core/Rectangle";
import { ColorManager } from "../managers/ColorManager";
import { $gameSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_NameEdit extends Window_StatusBase {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_StatusBase.prototype.initialize.call(this, rect);
		this._actor = null;
		this._maxLength = 0;
		this._name = "";
		this._index = 0;
		this._defaultName = 0;
		this.deactivate();
	}

	setup(actor?: any, maxLength?: any, ..._args: any[]): any {
		this._actor = actor;
		this._maxLength = maxLength;
		this._name = actor.name().slice(0, this._maxLength);
		this._index = this._name.length;
		this._defaultName = this._name;
		ImageManager.loadFace(actor.faceName());
	}

	name(..._args: any[]): any {
		return this._name;
	}

	restoreDefault(..._args: any[]): any {
		this._name = this._defaultName;
		this._index = this._name.length;
		this.refresh();
		return this._name.length > 0;
	}

	add(ch?: any, ..._args: any[]): any {
		if (this._index < this._maxLength) {
			this._name += ch;
			this._index++;
			this.refresh();
			return true;
		} else {
			return false;
		}
	}

	back(..._args: any[]): any {
		if (this._index > 0) {
			this._index--;
			this._name = this._name.slice(0, this._index);
			this.refresh();
			return true;
		} else {
			return false;
		}
	}

	faceWidth(..._args: any[]): any {
		return 144;
	}

	charWidth(..._args: any[]): any {
		const text: any = $gameSystem.isJapanese() ? "\uff21" : "A";
		return this.textWidth(text);
	}

	left(..._args: any[]): any {
		const nameCenter: any = (this.innerWidth + this.faceWidth()) / 2;
		const nameWidth: any = (this._maxLength + 1) * this.charWidth();
		return Math.min(nameCenter - nameWidth / 2, this.innerWidth - nameWidth);
	}

	itemRect(index?: any, ..._args: any[]): any {
		const x: any = this.left() + index * this.charWidth();
		const y: any = 54;
		const width: any = this.charWidth();
		const height: any = this.lineHeight();
		return new Rectangle(x, y, width, height);
	}

	underlineRect(index?: any, ..._args: any[]): any {
		const rect: any = this.itemRect(index);
		rect.x++;
		rect.y += rect.height - 4;
		rect.width -= 2;
		rect.height = 2;
		return rect;
	}

	underlineColor(..._args: any[]): any {
		return ColorManager.normalColor();
	}

	drawUnderline(index?: any, ..._args: any[]): any {
		const rect: any = this.underlineRect(index);
		const color: any = this.underlineColor();
		this.contents.paintOpacity = 48;
		this.contents.fillRect(rect.x, rect.y, rect.width, rect.height, color);
		this.contents.paintOpacity = 255;
	}

	drawChar(index?: any, ..._args: any[]): any {
		const rect: any = this.itemRect(index);
		this.resetTextColor();
		this.drawText(this._name[index] || "", rect.x, rect.y);
	}

	refresh(..._args: any[]): any {
		this.contents.clear();
		this.drawActorFace(this._actor, 0, 0);
		for (let i: any = 0; i < this._maxLength; i++) {
			this.drawUnderline(i);
		}
		for (let j: any = 0; j < this._name.length; j++) {
			this.drawChar(j);
		}
		const rect: any = this.itemRect(this._index);
		this.setCursorRect(rect.x, rect.y, rect.width, rect.height);
	}
}
