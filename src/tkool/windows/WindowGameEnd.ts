import { TextManager } from "../managers/TextManager";
import { Window_Command } from "./WindowCommand";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_GameEnd extends Window_Command {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Command.prototype.initialize.call(this, rect);
		this.openness = 0;
		this.open();
	}

	makeCommandList(..._args: any[]): any {
		this.addCommand(TextManager.toTitle, "toTitle");
		this.addCommand(TextManager.cancel, "cancel");
	}
}
