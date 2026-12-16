// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Bitmap } from "../core/Bitmap";
import { Sprite } from "../core/Sprite";
import { ColorManager } from "../managers/ColorManager";
import { $gameSystem } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Name extends Sprite {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this.initMembers();
		this.createBitmap();
	}

	initMembers(..._args: any[]): any {
		this._battler = null;
		this._name = "";
		this._textColor = "";
	}

	destroy(options?: any, ..._args: any[]): any {
		this.bitmap.destroy();
		Sprite.prototype.destroy.call(this, options);
	}

	createBitmap(..._args: any[]): any {
		const width: any = this.bitmapWidth();
		const height: any = this.bitmapHeight();
		this.bitmap = new Bitmap(width, height);
	}

	bitmapWidth(..._args: any[]): any {
		return 128;
	}

	bitmapHeight(..._args: any[]): any {
		return 24;
	}

	fontFace(..._args: any[]): any {
		return $gameSystem.mainFontFace();
	}

	fontSize(..._args: any[]): any {
		return $gameSystem.mainFontSize();
	}

	setup(battler?: any, ..._args: any[]): any {
		this._battler = battler;
		this.updateBitmap();
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		this.updateBitmap();
	}

	updateBitmap(..._args: any[]): any {
		const name: any = this.name();
		const color: any = this.textColor();
		if (name !== this._name || color !== this._textColor) {
			this._name = name;
			this._textColor = color;
			this.redraw();
		}
	}

	name(..._args: any[]): any {
		return this._battler ? this._battler.name() : "";
	}

	textColor(..._args: any[]): any {
		return ColorManager.hpColor(this._battler);
	}

	outlineColor(..._args: any[]): any {
		return ColorManager.outlineColor();
	}

	outlineWidth(..._args: any[]): any {
		return 3;
	}

	redraw(..._args: any[]): any {
		const name: any = this.name();
		const width: any = this.bitmapWidth();
		const height: any = this.bitmapHeight();
		this.setupFont();
		this.bitmap.clear();
		this.bitmap.drawText(name, 0, 0, width, height, "left");
	}

	setupFont(..._args: any[]): any {
		this.bitmap.fontFace = this.fontFace();
		this.bitmap.fontSize = this.fontSize();
		this.bitmap.textColor = this.textColor();
		this.bitmap.outlineColor = this.outlineColor();
		this.bitmap.outlineWidth = this.outlineWidth();
	}
}
