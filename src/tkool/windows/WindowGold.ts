// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $gameParty } from "../managers/globals";
import { TextManager } from "../managers/TextManager";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_Gold extends Window_Selectable {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this.refresh();
	}

	colSpacing(..._args: any[]): any {
		return 0;
	}

	refresh(..._args: any[]): any {
		const rect: any = this.itemLineRect(0);
		const x: any = rect.x;
		const y: any = rect.y;
		const width: any = rect.width;
		this.contents.clear();
		this.drawCurrencyValue(this.value(), this.currencyUnit(), x, y, width);
	}

	value(..._args: any[]): any {
		return $gameParty.gold();
	}

	currencyUnit(..._args: any[]): any {
		return TextManager.currencyUnit;
	}

	open(..._args: any[]): any {
		this.refresh();
		Window_Selectable.prototype.open.call(this);
	}
}
