// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Bitmap } from "../core/Bitmap";
import { Sprite } from "../core/Sprite";
import { ColorManager } from "../managers/ColorManager";
import { $gameSystem } from "../managers/globals";
import { $gameParty } from "../managers/globals";
import { TextManager } from "../managers/TextManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Gauge extends Sprite {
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
		this._statusType = "";
		this._value = NaN;
		this._maxValue = NaN;
		this._targetValue = NaN;
		this._targetMaxValue = NaN;
		this._duration = 0;
		this._flashingCount = 0;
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
		return 32;
	}

	textHeight(..._args: any[]): any {
		return 24;
	}

	gaugeHeight(..._args: any[]): any {
		return 12;
	}

	gaugeX(..._args: any[]): any {
		if (this._statusType === "time") {
			return 0;
		} else {
			return this.measureLabelWidth() + 6;
		}
	}

	labelY(..._args: any[]): any {
		return 3;
	}

	labelFontFace(..._args: any[]): any {
		return $gameSystem.mainFontFace();
	}

	labelFontSize(..._args: any[]): any {
		return $gameSystem.mainFontSize() - 2;
	}

	valueFontFace(..._args: any[]): any {
		return $gameSystem.numberFontFace();
	}

	valueFontSize(..._args: any[]): any {
		return $gameSystem.mainFontSize() - 6;
	}

	setup(battler?: any, statusType?: any, ..._args: any[]): any {
		this._battler = battler;
		this._statusType = statusType;
		this._value = this.currentValue();
		this._maxValue = this.currentMaxValue();
		this.updateBitmap();
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		this.updateBitmap();
	}

	updateBitmap(..._args: any[]): any {
		const value: any = this.currentValue();
		const maxValue: any = this.currentMaxValue();
		if (value !== this._targetValue || maxValue !== this._targetMaxValue) {
			this.updateTargetValue(value, maxValue);
		}
		this.updateGaugeAnimation();
		this.updateFlashing();
	}

	updateTargetValue(value?: any, maxValue?: any, ..._args: any[]): any {
		this._targetValue = value;
		this._targetMaxValue = maxValue;
		if (isNaN(this._value)) {
			this._value = value;
			this._maxValue = maxValue;
			this.redraw();
		} else {
			this._duration = this.smoothness();
		}
	}

	smoothness(..._args: any[]): any {
		return this._statusType === "time" ? 5 : 20;
	}

	updateGaugeAnimation(..._args: any[]): any {
		if (this._duration > 0) {
			const d: any = this._duration;
			this._value = (this._value * (d - 1) + this._targetValue) / d;
			this._maxValue = (this._maxValue * (d - 1) + this._targetMaxValue) / d;
			this._duration--;
			this.redraw();
		}
	}

	updateFlashing(..._args: any[]): any {
		if (this._statusType === "time") {
			this._flashingCount++;
			if (this._battler.isInputting()) {
				if (this._flashingCount % 30 < 15) {
					this.setBlendColor(this.flashingColor1());
				} else {
					this.setBlendColor(this.flashingColor2());
				}
			} else {
				this.setBlendColor([0, 0, 0, 0]);
			}
		}
	}

	flashingColor1(..._args: any[]): any {
		return [255, 255, 255, 64];
	}

	flashingColor2(..._args: any[]): any {
		return [0, 0, 255, 48];
	}

	isValid(..._args: any[]): any {
		if (this._battler) {
			if (this._statusType === "tp" && !this._battler.isPreserveTp()) {
				return $gameParty.inBattle();
			} else {
				return true;
			}
		}
		return false;
	}

	currentValue(..._args: any[]): any {
		if (this._battler) {
			switch (this._statusType) {
				case "hp":
					return this._battler.hp;
				case "mp":
					return this._battler.mp;
				case "tp":
					return this._battler.tp;
				case "time":
					return this._battler.tpbChargeTime();
			}
		}
		return NaN;
	}

	currentMaxValue(..._args: any[]): any {
		if (this._battler) {
			switch (this._statusType) {
				case "hp":
					return this._battler.mhp;
				case "mp":
					return this._battler.mmp;
				case "tp":
					return this._battler.maxTp();
				case "time":
					return 1;
			}
		}
		return NaN;
	}

	label(..._args: any[]): any {
		switch (this._statusType) {
			case "hp":
				return TextManager.hpA;
			case "mp":
				return TextManager.mpA;
			case "tp":
				return TextManager.tpA;
			default:
				return "";
		}
	}

	gaugeBackColor(..._args: any[]): any {
		return ColorManager.gaugeBackColor();
	}

	gaugeColor1(..._args: any[]): any {
		switch (this._statusType) {
			case "hp":
				return ColorManager.hpGaugeColor1();
			case "mp":
				return ColorManager.mpGaugeColor1();
			case "tp":
				return ColorManager.tpGaugeColor1();
			case "time":
				return ColorManager.ctGaugeColor1();
			default:
				return ColorManager.normalColor();
		}
	}

	gaugeColor2(..._args: any[]): any {
		switch (this._statusType) {
			case "hp":
				return ColorManager.hpGaugeColor2();
			case "mp":
				return ColorManager.mpGaugeColor2();
			case "tp":
				return ColorManager.tpGaugeColor2();
			case "time":
				return ColorManager.ctGaugeColor2();
			default:
				return ColorManager.normalColor();
		}
	}

	labelColor(..._args: any[]): any {
		return ColorManager.systemColor();
	}

	labelOutlineColor(..._args: any[]): any {
		return ColorManager.outlineColor();
	}

	labelOutlineWidth(..._args: any[]): any {
		return 3;
	}

	valueColor(..._args: any[]): any {
		switch (this._statusType) {
			case "hp":
				return ColorManager.hpColor(this._battler);
			case "mp":
				return ColorManager.mpColor(this._battler);
			case "tp":
				return ColorManager.tpColor(this._battler);
			default:
				return ColorManager.normalColor();
		}
	}

	valueOutlineColor(..._args: any[]): any {
		return "rgba(0, 0, 0, 1)";
	}

	valueOutlineWidth(..._args: any[]): any {
		return 2;
	}

	redraw(..._args: any[]): any {
		this.bitmap.clear();
		const currentValue: any = this.currentValue();
		if (!isNaN(currentValue)) {
			this.drawGauge();
			if (this._statusType !== "time") {
				this.drawLabel();
				if (this.isValid()) {
					this.drawValue();
				}
			}
		}
	}

	drawGauge(..._args: any[]): any {
		const gaugeX: any = this.gaugeX();
		const gaugeY: any = this.textHeight() - this.gaugeHeight();
		const gaugewidth: any = this.bitmapWidth() - gaugeX;
		const gaugeHeight: any = this.gaugeHeight();
		this.drawGaugeRect(gaugeX, gaugeY, gaugewidth, gaugeHeight);
	}

	drawGaugeRect(x?: any, y?: any, width?: any, height?: any, ..._args: any[]): any {
		const rate: any = this.gaugeRate();
		const fillW: any = Math.floor((width - 2) * rate);
		const fillH: any = height - 2;
		const color0: any = this.gaugeBackColor();
		const color1: any = this.gaugeColor1();
		const color2: any = this.gaugeColor2();
		this.bitmap.fillRect(x, y, width, height, color0);
		this.bitmap.gradientFillRect(x + 1, y + 1, fillW, fillH, color1, color2);
	}

	gaugeRate(..._args: any[]): any {
		if (this.isValid()) {
			const value: any = this._value;
			const maxValue: any = this._maxValue;
			return maxValue > 0 ? value / maxValue : 0;
		} else {
			return 0;
		}
	}

	drawLabel(..._args: any[]): any {
		const label: any = this.label();
		const x: any = this.labelOutlineWidth() / 2;
		const y: any = this.labelY();
		const width: any = this.bitmapWidth();
		const height: any = this.textHeight();
		this.setupLabelFont();
		this.bitmap.paintOpacity = this.labelOpacity();
		this.bitmap.drawText(label, x, y, width, height, "left");
		this.bitmap.paintOpacity = 255;
	}

	setupLabelFont(..._args: any[]): any {
		this.bitmap.fontFace = this.labelFontFace();
		this.bitmap.fontSize = this.labelFontSize();
		this.bitmap.textColor = this.labelColor();
		this.bitmap.outlineColor = this.labelOutlineColor();
		this.bitmap.outlineWidth = this.labelOutlineWidth();
	}

	measureLabelWidth(..._args: any[]): any {
		this.setupLabelFont();
		const labels: any = [TextManager.hpA, TextManager.mpA, TextManager.tpA];
		const widths: any = labels.map((str: any) => this.bitmap.measureTextWidth(str));
		return Math.ceil(Math.max(...widths));
	}

	labelOpacity(..._args: any[]): any {
		return this.isValid() ? 255 : 160;
	}

	drawValue(..._args: any[]): any {
		const currentValue: any = this.currentValue();
		const width: any = this.bitmapWidth();
		const height: any = this.textHeight();
		this.setupValueFont();
		this.bitmap.drawText(currentValue, 0, 0, width, height, "right");
	}

	setupValueFont(..._args: any[]): any {
		this.bitmap.fontFace = this.valueFontFace();
		this.bitmap.fontSize = this.valueFontSize();
		this.bitmap.textColor = this.valueColor();
		this.bitmap.outlineColor = this.valueOutlineColor();
		this.bitmap.outlineWidth = this.valueOutlineWidth();
	}
}
