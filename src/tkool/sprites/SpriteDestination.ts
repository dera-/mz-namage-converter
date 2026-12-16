// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Bitmap } from "../core/Bitmap";
import { Sprite } from "../core/Sprite";
import { $gameTemp, $gameMap } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Destination extends Sprite {
	[key: string]: any;

	_frameCount: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this.createBitmap();
		this._frameCount = 0;
	}

	destroy(options?: any, ..._args: any[]): any {
		if (this.bitmap) {
			this.bitmap.destroy();
		}
		Sprite.prototype.destroy.call(this, options);
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		if ($gameTemp.isDestinationValid()) {
			this.updatePosition();
			this.updateAnimation();
			this.visible = true;
		} else {
			this._frameCount = 0;
			this.visible = false;
		}
	}

	createBitmap(..._args: any[]): any {
		const tileWidth: any = $gameMap.tileWidth();
		const tileHeight: any = $gameMap.tileHeight();
		this.bitmap = new Bitmap(tileWidth, tileHeight);
		this.bitmap.fillAll("white");
		this.anchor.x = 0.5;
		this.anchor.y = 0.5;
		this.blendMode = 1;
	}

	updatePosition(..._args: any[]): any {
		const tileWidth: any = $gameMap.tileWidth();
		const tileHeight: any = $gameMap.tileHeight();
		const x: any = $gameTemp.destinationX();
		const y: any = $gameTemp.destinationY();
		this.x = ($gameMap.adjustX(x) + 0.5) * tileWidth;
		this.y = ($gameMap.adjustY(y) + 0.5) * tileHeight;
	}

	updateAnimation(..._args: any[]): any {
		this._frameCount++;
		this._frameCount %= 20;
		this.opacity = (20 - this._frameCount) * 6;
		this.scale.x = 1 + this._frameCount / 20;
		this.scale.y = this.scale.x;
	}
}
