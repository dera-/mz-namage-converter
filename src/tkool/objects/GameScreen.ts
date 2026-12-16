// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { $gameParty, set$gameScreenFactory } from "../managers/globals";
import { $dataSystem } from "../managers/globals";
import { Game_Picture } from "./GamePicture";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Screen {
	[key: string]: any;

	_brightness: number;

	_fadeOutDuration: number;

	_fadeInDuration: number;

	_tone: number[];

	_toneTarget: number[];

	_toneDuration: number;

	_flashColor: number[];

	_flashDuration: number;

	_shakePower: number;

	_shakeSpeed: number;

	_shakeDuration: number;

	_shakeDirection: number;

	_shake: number;

	_zoomX: number;

	_zoomY: number;

	_zoomScale: number;

	_zoomScaleTarget: number;

	_zoomDuration: number;

	_weatherType: string;

	_weatherPower: number;

	_weatherPowerTarget: number;

	_weatherDuration: number;

	_pictures: any[];

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this.clear();
	}

	clear(..._args: any[]): any {
		this.clearFade();
		this.clearTone();
		this.clearFlash();
		this.clearShake();
		this.clearZoom();
		this.clearWeather();
		this.clearPictures();
	}

	onBattleStart(..._args: any[]): any {
		this.clearFade();
		this.clearFlash();
		this.clearShake();
		this.clearZoom();
		this.eraseBattlePictures();
	}

	brightness(..._args: any[]): any {
		return this._brightness;
	}

	tone(..._args: any[]): any {
		return this._tone;
	}

	flashColor(..._args: any[]): any {
		return this._flashColor;
	}

	shake(..._args: any[]): any {
		return this._shake;
	}

	zoomX(..._args: any[]): any {
		return this._zoomX;
	}

	zoomY(..._args: any[]): any {
		return this._zoomY;
	}

	zoomScale(..._args: any[]): any {
		return this._zoomScale;
	}

	weatherType(..._args: any[]): any {
		return this._weatherType;
	}

	weatherPower(..._args: any[]): any {
		return this._weatherPower;
	}

	picture(pictureId?: any, ..._args: any[]): any {
		const realPictureId: any = this.realPictureId(pictureId);
		return this._pictures[realPictureId];
	}

	realPictureId(pictureId?: any, ..._args: any[]): any {
		if ($gameParty.inBattle()) {
			return pictureId + this.maxPictures();
		} else {
			return pictureId;
		}
	}

	clearFade(..._args: any[]): any {
		this._brightness = 255;
		this._fadeOutDuration = 0;
		this._fadeInDuration = 0;
	}

	clearTone(..._args: any[]): any {
		this._tone = [0, 0, 0, 0];
		this._toneTarget = [0, 0, 0, 0];
		this._toneDuration = 0;
	}

	clearFlash(..._args: any[]): any {
		this._flashColor = [0, 0, 0, 0];
		this._flashDuration = 0;
	}

	clearShake(..._args: any[]): any {
		this._shakePower = 0;
		this._shakeSpeed = 0;
		this._shakeDuration = 0;
		this._shakeDirection = 1;
		this._shake = 0;
	}

	clearZoom(..._args: any[]): any {
		this._zoomX = 0;
		this._zoomY = 0;
		this._zoomScale = 1;
		this._zoomScaleTarget = 1;
		this._zoomDuration = 0;
	}

	clearWeather(..._args: any[]): any {
		this._weatherType = "none";
		this._weatherPower = 0;
		this._weatherPowerTarget = 0;
		this._weatherDuration = 0;
	}

	clearPictures(..._args: any[]): any {
		this._pictures = [];
	}

	eraseBattlePictures(..._args: any[]): any {
		this._pictures = this._pictures.slice(0, this.maxPictures() + 1);
	}

	maxPictures(..._args: any[]): any {
		if ("picturesUpperLimit" in $dataSystem.advanced) {
			return $dataSystem.advanced.picturesUpperLimit;
		} else {
			return 100;
		}
	}

	startFadeOut(duration?: any, ..._args: any[]): any {
		this._fadeOutDuration = duration;
		this._fadeInDuration = 0;
	}

	startFadeIn(duration?: any, ..._args: any[]): any {
		this._fadeInDuration = duration;
		this._fadeOutDuration = 0;
	}

	startTint(tone?: any, duration?: any, ..._args: any[]): any {
		this._toneTarget = Utils.cloneArray(tone);
		this._toneDuration = duration;
		if (this._toneDuration === 0) {
			this._tone = Utils.cloneArray(this._toneTarget);
		}
	}

	startFlash(color?: any, duration?: any, ..._args: any[]): any {
		this._flashColor = Utils.cloneArray(color);
		this._flashDuration = duration;
	}

	startShake(power?: any, speed?: any, duration?: any, ..._args: any[]): any {
		this._shakePower = power;
		this._shakeSpeed = speed;
		this._shakeDuration = duration;
	}

	startZoom(x?: any, y?: any, scale?: any, duration?: any, ..._args: any[]): any {
		this._zoomX = x;
		this._zoomY = y;
		this._zoomScaleTarget = scale;
		this._zoomDuration = duration;
	}

	setZoom(x?: any, y?: any, scale?: any, ..._args: any[]): any {
		this._zoomX = x;
		this._zoomY = y;
		this._zoomScale = scale;
	}

	changeWeather(type?: any, power?: any, duration?: any, ..._args: any[]): any {
		if (type !== "none" || duration === 0) {
			this._weatherType = type;
		}
		this._weatherPowerTarget = type === "none" ? 0 : power;
		this._weatherDuration = duration;
		if (duration === 0) {
			this._weatherPower = this._weatherPowerTarget;
		}
	}

	update(..._args: any[]): any {
		this.updateFadeOut();
		this.updateFadeIn();
		this.updateTone();
		this.updateFlash();
		this.updateShake();
		this.updateZoom();
		this.updateWeather();
		this.updatePictures();
	}

	updateFadeOut(..._args: any[]): any {
		if (this._fadeOutDuration > 0) {
			const d: any = this._fadeOutDuration;
			this._brightness = (this._brightness * (d - 1)) / d;
			this._fadeOutDuration--;
		}
	}

	updateFadeIn(..._args: any[]): any {
		if (this._fadeInDuration > 0) {
			const d: any = this._fadeInDuration;
			this._brightness = (this._brightness * (d - 1) + 255) / d;
			this._fadeInDuration--;
		}
	}

	updateTone(..._args: any[]): any {
		if (this._toneDuration > 0) {
			const d: any = this._toneDuration;
			for (let i: any = 0; i < 4; i++) {
				this._tone[i] = (this._tone[i] * (d - 1) + this._toneTarget[i]) / d;
			}
			this._toneDuration--;
		}
	}

	updateFlash(..._args: any[]): any {
		if (this._flashDuration > 0) {
			const d: any = this._flashDuration;
			this._flashColor[3] *= (d - 1) / d;
			this._flashDuration--;
		}
	}

	updateShake(..._args: any[]): any {
		if (this._shakeDuration > 0 || this._shake !== 0) {
			const delta: any = (this._shakePower * this._shakeSpeed * this._shakeDirection) / 10;
			if (this._shakeDuration <= 1 && this._shake * (this._shake + delta) < 0) {
				this._shake = 0;
			} else {
				this._shake += delta;
			}
			if (this._shake > this._shakePower * 2) {
				this._shakeDirection = -1;
			}
			if (this._shake < -this._shakePower * 2) {
				this._shakeDirection = 1;
			}
			this._shakeDuration--;
		}
	}

	updateZoom(..._args: any[]): any {
		if (this._zoomDuration > 0) {
			const d: any = this._zoomDuration;
			const t: any = this._zoomScaleTarget;
			this._zoomScale = (this._zoomScale * (d - 1) + t) / d;
			this._zoomDuration--;
		}
	}

	updateWeather(..._args: any[]): any {
		if (this._weatherDuration > 0) {
			const d: any = this._weatherDuration;
			const t: any = this._weatherPowerTarget;
			this._weatherPower = (this._weatherPower * (d - 1) + t) / d;
			this._weatherDuration--;
			if (this._weatherDuration === 0 && this._weatherPowerTarget === 0) {
				this._weatherType = "none";
			}
		}
	}

	updatePictures(..._args: any[]): any {
		for (const picture of this._pictures) {
			if (picture) {
				picture.update();
			}
		}
	}

	startFlashForDamage(..._args: any[]): any {
		this.startFlash([255, 0, 0, 128], 8);
	}

	showPicture(
		pictureId?: any,
		name?: any,
		origin?: any,
		x?: any,
		y?: any,
		scaleX?: any,
		scaleY?: any,
		opacity?: any,
		blendMode?: any,
		..._args: any[]
	): any {
		const realPictureId: any = this.realPictureId(pictureId);
		const picture: any = new Game_Picture();
		picture.show(name, origin, x, y, scaleX, scaleY, opacity, blendMode);
		this._pictures[realPictureId] = picture;
	}

	movePicture(
		pictureId?: any,
		origin?: any,
		x?: any,
		y?: any,
		scaleX?: any,
		scaleY?: any,
		opacity?: any,
		blendMode?: any,
		duration?: any,
		easingType?: any,
		..._args: any[]
	): any {
		const picture: any = this.picture(pictureId);
		if (picture) {
			// prettier-ignore
			picture.move(origin, x, y, scaleX, scaleY, opacity, blendMode, duration, easingType);
		}
	}

	rotatePicture(pictureId?: any, speed?: any, ..._args: any[]): any {
		const picture: any = this.picture(pictureId);
		if (picture) {
			picture.rotate(speed);
		}
	}

	tintPicture(pictureId?: any, tone?: any, duration?: any, ..._args: any[]): any {
		const picture: any = this.picture(pictureId);
		if (picture) {
			picture.tint(tone, duration);
		}
	}

	erasePicture(pictureId?: any, ..._args: any[]): any {
		const realPictureId: any = this.realPictureId(pictureId);
		this._pictures[realPictureId] = null;
	}
}

set$gameScreenFactory(() => {
	return new Game_Screen();
});
