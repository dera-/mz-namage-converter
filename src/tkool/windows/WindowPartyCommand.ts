import { BattleManager } from "../managers/BattleManager";
import { TextManager } from "../managers/TextManager";
import { Window_Command } from "./WindowCommand";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_PartyCommand extends Window_Command {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Command.prototype.initialize.call(this, rect);
		this.openness = 0;
		this.deactivate();
	}

	makeCommandList(..._args: any[]): any {
		this.addCommand(TextManager.fight, "fight");
		this.addCommand(TextManager.escape, "escape", BattleManager.canEscape());
	}

	setup(..._args: any[]): any {
		this.refresh();
		this.forceSelect(0);
		this.activate();
		this.open();
	}
}
