import { $gameScreen } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { Sprite_Clickable } from "./SpriteClickable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Picture extends Sprite_Clickable {
	[key: string]: any;

	_pictureId: number;

	_pictureName: string;

	_isPicture: boolean;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(pictureId?: any, ..._args: any[]): any {
		Sprite_Clickable.prototype.initialize.call(this);
		this._pictureId = pictureId;
		this._pictureName = "";
		this.update();
	}

	picture(..._args: any[]): any {
		return $gameScreen.picture(this._pictureId);
	}

	update(..._args: any[]): any {
		Sprite_Clickable.prototype.update.call(this);
		this.updateBitmap();
		if (this.visible) {
			this.updateOrigin();
			this.updatePosition();
			this.updateScale();
			this.updateTone();
			this.updateOther();
		}
	}

	updateBitmap(..._args: any[]): any {
		const picture: any = this.picture();
		if (picture) {
			const pictureName: any = picture.name();
			if (this._pictureName !== pictureName) {
				this._pictureName = pictureName;
				this.loadBitmap();
			}
			this.visible = true;
		} else {
			this._pictureName = "";
			this.bitmap = null;
			this.visible = false;
		}
	}

	updateOrigin(..._args: any[]): any {
		const picture: any = this.picture();
		if (picture.origin() === 0) {
			this.anchor.x = 0;
			this.anchor.y = 0;
		} else {
			this.anchor.x = 0.5;
			this.anchor.y = 0.5;
		}
	}

	updatePosition(..._args: any[]): any {
		const picture: any = this.picture();
		this.x = Math.round(picture.x());
		this.y = Math.round(picture.y());
	}

	updateScale(..._args: any[]): any {
		const picture: any = this.picture();
		this.scale.x = picture.scaleX() / 100;
		this.scale.y = picture.scaleY() / 100;
	}

	updateTone(..._args: any[]): any {
		const picture: any = this.picture();
		if (picture.tone()) {
			this.setColorTone(picture.tone());
		} else {
			this.setColorTone([0, 0, 0, 0]);
		}
	}

	updateOther(..._args: any[]): any {
		const picture: any = this.picture();
		this.opacity = picture.opacity();
		this.blendMode = picture.blendMode();
		this.rotation = (picture.angle() * Math.PI) / 180;
	}

	loadBitmap(..._args: any[]): any {
		this.bitmap = ImageManager.loadPicture(this._pictureName);
	}
}
