// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Picture {
	[key: string]: any;

	_name: string;

	_origin: number;

	_x: number;

	_y: number;

	_scaleX: number;

	_scaleY: number;

	_opacity: number;

	_blendMode: number;

	_targetX: number;

	_targetY: number;

	_targetScaleX: number;

	_targetScaleY: number;

	_targetOpacity: number;

	_duration: number;

	_tone: number[];

	_toneTarget: number[];

	_toneDuration: number;

	_angle: number;

	_rotationSpeed: number;

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this.initBasic();
		this.initTarget();
		this.initTone();
		this.initRotation();
	}

	name(..._args: any[]): any {
		return this._name;
	}

	origin(..._args: any[]): any {
		return this._origin;
	}

	x(..._args: any[]): any {
		return this._x;
	}

	y(..._args: any[]): any {
		return this._y;
	}

	scaleX(..._args: any[]): any {
		return this._scaleX;
	}

	scaleY(..._args: any[]): any {
		return this._scaleY;
	}

	opacity(..._args: any[]): any {
		return this._opacity;
	}

	blendMode(..._args: any[]): any {
		return this._blendMode;
	}

	tone(..._args: any[]): any {
		return this._tone;
	}

	angle(..._args: any[]): any {
		return this._angle;
	}

	initBasic(..._args: any[]): any {
		this._name = "";
		this._origin = 0;
		this._x = 0;
		this._y = 0;
		this._scaleX = 100;
		this._scaleY = 100;
		this._opacity = 255;
		this._blendMode = 0;
	}

	initTarget(..._args: any[]): any {
		this._targetX = this._x;
		this._targetY = this._y;
		this._targetScaleX = this._scaleX;
		this._targetScaleY = this._scaleY;
		this._targetOpacity = this._opacity;
		this._duration = 0;
		this._wholeDuration = 0;
		this._easingType = 0;
		this._easingExponent = 0;
	}

	initTone(..._args: any[]): any {
		this._tone = null;
		this._toneTarget = null;
		this._toneDuration = 0;
	}

	initRotation(..._args: any[]): any {
		this._angle = 0;
		this._rotationSpeed = 0;
	}

	show(name?: any, origin?: any, x?: any, y?: any, scaleX?: any, scaleY?: any, opacity?: any, blendMode?: any, ..._args: any[]): any {
		this._name = name;
		this._origin = origin;
		this._x = x;
		this._y = y;
		this._scaleX = scaleX;
		this._scaleY = scaleY;
		this._opacity = opacity;
		this._blendMode = blendMode;
		this.initTarget();
		this.initTone();
		this.initRotation();
	}

	move(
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
		this._origin = origin;
		this._targetX = x;
		this._targetY = y;
		this._targetScaleX = scaleX;
		this._targetScaleY = scaleY;
		this._targetOpacity = opacity;
		this._blendMode = blendMode;
		this._duration = duration;
		this._wholeDuration = duration;
		this._easingType = easingType;
		this._easingExponent = 2;
	}

	rotate(speed?: any, ..._args: any[]): any {
		this._rotationSpeed = speed;
	}

	tint(tone?: any, duration?: any, ..._args: any[]): any {
		if (!this._tone) {
			this._tone = [0, 0, 0, 0];
		}
		this._toneTarget = Utils.cloneArray(tone);
		this._toneDuration = duration;
		if (this._toneDuration === 0) {
			this._tone = Utils.cloneArray(this._toneTarget);
		}
	}

	update(..._args: any[]): any {
		this.updateMove();
		this.updateTone();
		this.updateRotation();
	}

	updateMove(..._args: any[]): any {
		if (this._duration > 0) {
			this._x = this.applyEasing(this._x, this._targetX);
			this._y = this.applyEasing(this._y, this._targetY);
			this._scaleX = this.applyEasing(this._scaleX, this._targetScaleX);
			this._scaleY = this.applyEasing(this._scaleY, this._targetScaleY);
			this._opacity = this.applyEasing(this._opacity, this._targetOpacity);
			this._duration--;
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

	updateRotation(..._args: any[]): any {
		if (this._rotationSpeed !== 0) {
			this._angle += this._rotationSpeed / 2;
		}
	}

	applyEasing(current?: any, target?: any, ..._args: any[]): any {
		const d: any = this._duration;
		const wd: any = this._wholeDuration;
		const lt: any = this.calcEasing((wd - d) / wd);
		const t: any = this.calcEasing((wd - d + 1) / wd);
		const start: any = (current - target * lt) / (1 - lt);
		return start + (target - start) * t;
	}

	calcEasing(t?: any, ..._args: any[]): any {
		const exponent: any = this._easingExponent;
		switch (this._easingType) {
			case 1: // Slow start
				return this.easeIn(t, exponent);
			case 2: // Slow end
				return this.easeOut(t, exponent);
			case 3: // Slow start and end
				return this.easeInOut(t, exponent);
			default:
				return t;
		}
	}

	easeIn(t?: any, exponent?: any, ..._args: any[]): any {
		return Math.pow(t, exponent);
	}

	easeOut(t?: any, exponent?: any, ..._args: any[]): any {
		return 1 - Math.pow(1 - t, exponent);
	}

	easeInOut(t?: any, exponent?: any, ..._args: any[]): any {
		if (t < 0.5) {
			return this.easeIn(t * 2, exponent) / 2;
		} else {
			return this.easeOut(t * 2 - 1, exponent) / 2 + 0.5;
		}
	}
}
