// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { TextManager } from "../managers/TextManager";
import { Window_HorzCommand } from "./WindowHorzCommand";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_EquipCommand extends Window_HorzCommand {
	[key: string]: any;

	_windowWidth: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_HorzCommand.prototype.initialize.call(this, rect);
	}

	maxCols(..._args: any[]): any {
		return 3;
	}

	makeCommandList(..._args: any[]): any {
		this.addCommand(TextManager.equip2, "equip");
		this.addCommand(TextManager.optimize, "optimize");
		this.addCommand(TextManager.clear, "clear");
	}
}
