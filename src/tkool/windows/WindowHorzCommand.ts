// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Window_Command } from "./WindowCommand";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_HorzCommand extends Window_Command {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Command.prototype.initialize.call(this, rect);
	}

	maxCols(..._args: any[]): any {
		return 4;
	}

	itemTextAlign(..._args: any[]): any {
		return "center";
	}
}
