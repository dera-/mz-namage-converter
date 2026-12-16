// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { TextManager } from "../managers/TextManager";
import { Window_HorzCommand } from "./WindowHorzCommand";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ShopCommand extends Window_HorzCommand {
	[key: string]: any;

	_purchaseOnly: boolean;

	_windowWidth: number;

	initialize(rect?: any, ..._args: any[]): any {
		Window_HorzCommand.prototype.initialize.call(this, rect);
	}

	setPurchaseOnly(purchaseOnly?: any, ..._args: any[]): any {
		this._purchaseOnly = purchaseOnly;
		this.refresh();
	}

	maxCols(..._args: any[]): any {
		return 3;
	}

	makeCommandList(..._args: any[]): any {
		this.addCommand(TextManager.buy, "buy");
		this.addCommand(TextManager.sell, "sell", !this._purchaseOnly);
		this.addCommand(TextManager.cancel, "cancel");
	}
}
