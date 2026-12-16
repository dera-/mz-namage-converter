// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { ImageManager } from "./ImageManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class ColorManager {
	static _windowskin: any;

	[key: string]: any;

	static loadWindowskin(..._args: any[]): any {
		this._windowskin = ImageManager.loadSystem("Window");
	}

	static textColor(n?: any, ..._args: any[]): any {
		const px: any = 96 + (n % 8) * 12 + 6;
		const py: any = 144 + Math.floor(n / 8) * 12 + 6;
		return this._windowskin.getPixel(px, py);
	}

	static normalColor(..._args: any[]): any {
		return this.textColor(0);
	}

	static systemColor(..._args: any[]): any {
		return this.textColor(16);
	}

	static crisisColor(..._args: any[]): any {
		return this.textColor(17);
	}

	static deathColor(..._args: any[]): any {
		return this.textColor(18);
	}

	static gaugeBackColor(..._args: any[]): any {
		return this.textColor(19);
	}

	static hpGaugeColor1(..._args: any[]): any {
		return this.textColor(20);
	}

	static hpGaugeColor2(..._args: any[]): any {
		return this.textColor(21);
	}

	static mpGaugeColor1(..._args: any[]): any {
		return this.textColor(22);
	}

	static mpGaugeColor2(..._args: any[]): any {
		return this.textColor(23);
	}

	static mpCostColor(..._args: any[]): any {
		return this.textColor(23);
	}

	static powerUpColor(..._args: any[]): any {
		return this.textColor(24);
	}

	static powerDownColor(..._args: any[]): any {
		return this.textColor(25);
	}

	static ctGaugeColor1(..._args: any[]): any {
		return this.textColor(26);
	}

	static ctGaugeColor2(..._args: any[]): any {
		return this.textColor(27);
	}

	static tpGaugeColor1(..._args: any[]): any {
		return this.textColor(28);
	}

	static tpGaugeColor2(..._args: any[]): any {
		return this.textColor(29);
	}

	static tpCostColor(..._args: any[]): any {
		return this.textColor(29);
	}

	static pendingColor(..._args: any[]): any {
		return this._windowskin.getPixel(120, 120);
	}

	static hpColor(actor?: any, ..._args: any[]): any {
		if (!actor) {
			return this.normalColor();
		} else if (actor.isDead()) {
			return this.deathColor();
		} else if (actor.isDying()) {
			return this.crisisColor();
		} else {
			return this.normalColor();
		}
	}

	static mpColor(..._args: any[]): any {
		return this.normalColor();
	}

	static tpColor(..._args: any[]): any {
		return this.normalColor();
	}

	static paramchangeTextColor(change?: any, ..._args: any[]): any {
		if (change > 0) {
			return this.powerUpColor();
		} else if (change < 0) {
			return this.powerDownColor();
		} else {
			return this.normalColor();
		}
	}

	static damageColor(colorType?: any, ..._args: any[]): any {
		switch (colorType) {
			case 0: // HP damage
				return "#ffffff";
			case 1: // HP recover
				return "#b9ffb5";
			case 2: // MP damage
				return "#ffff90";
			case 3: // MP recover
				return "#80b0ff";
			default:
				return "#808080";
		}
	}

	static outlineColor(..._args: any[]): any {
		return "rgba(0, 0, 0, 0.6)";
	}

	static dimColor1(..._args: any[]): any {
		return "rgba(0, 0, 0, 0.6)";
	}

	static dimColor2(..._args: any[]): any {
		return "rgba(0, 0, 0, 0)";
	}

	static itemBackColor1(..._args: any[]): any {
		return "rgba(32, 32, 32, 0.5)";
	}

	static itemBackColor2(..._args: any[]): any {
		return "rgba(0, 0, 0, 0.5)";
	}
}
