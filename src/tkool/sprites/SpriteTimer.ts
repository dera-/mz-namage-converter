// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Bitmap } from "../core/Bitmap";
import { Graphics } from "../core/Graphics";
import { Sprite } from "../core/Sprite";
import { Utils } from "../core/Utils";
import { ColorManager } from "../managers/ColorManager";
import { $gameTimer } from "../managers/globals";
import { $gameSystem } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Timer extends Sprite {
	[key: string]: any;

	_seconds: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this._seconds = 0;
		this.createBitmap();
		this.update();
	}

	destroy(options?: any, ..._args: any[]): any {
		this.bitmap.destroy();
		Sprite.prototype.destroy.call(this, options);
	}

	createBitmap(..._args: any[]): any {
		this.bitmap = new Bitmap(96, 48);
		this.bitmap.fontFace = this.fontFace();
		this.bitmap.fontSize = this.fontSize();
		this.bitmap.outlineColor = ColorManager.outlineColor();
	}

	fontFace(..._args: any[]): any {
		return $gameSystem.numberFontFace();
	}

	fontSize(..._args: any[]): any {
		return $gameSystem.mainFontSize() + 8;
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		this.updateBitmap();
		this.updatePosition();
		this.updateVisibility();
	}

	updateBitmap(..._args: any[]): any {
		if (this._seconds !== $gameTimer.seconds()) {
			this._seconds = $gameTimer.seconds();
			this.redraw();
		}
	}

	redraw(..._args: any[]): any {
		const text: any = this.timerText();
		const width: any = this.bitmap.width;
		const height: any = this.bitmap.height;
		this.bitmap.clear();
		this.bitmap.drawText(text, 0, 0, width, height, "center");
	}

	timerText(..._args: any[]): any {
		const min: any = Math.floor(this._seconds / 60) % 60;
		const sec: any = this._seconds % 60;
		return Utils.padZero(min, 2) + ":" + Utils.padZero(sec, 2);
	}

	updatePosition(..._args: any[]): any {
		this.x = (Graphics.width - this.bitmap.width) / 2;
		this.y = 0;
	}

	updateVisibility(..._args: any[]): any {
		this.visible = $gameTimer.isWorking();
	}
}
