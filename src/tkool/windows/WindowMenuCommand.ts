// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { DataManager } from "../managers/DataManager";
import { $gameSystem, $gameParty, $dataSystem } from "../managers/globals";
import { TextManager } from "../managers/TextManager";
import { Window_Command } from "./WindowCommand";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_MenuCommand extends Window_Command {
	static _lastCommandSymbol: any = null;

	[key: string]: any;

	static initCommandPosition(..._args: any[]): any {
		this._lastCommandSymbol = null;
	}

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Command.prototype.initialize.call(this, rect);
		this.selectLast();
		this._canRepeat = false;
	}

	makeCommandList(..._args: any[]): any {
		this.addMainCommands();
		this.addFormationCommand();
		this.addOriginalCommands();
		this.addOptionsCommand();
		this.addSaveCommand();
		this.addGameEndCommand();
	}

	addMainCommands(..._args: any[]): any {
		const enabled: any = this.areMainCommandsEnabled();
		if (this.needsCommand("item")) {
			this.addCommand(TextManager.item, "item", enabled);
		}
		if (this.needsCommand("skill")) {
			this.addCommand(TextManager.skill, "skill", enabled);
		}
		if (this.needsCommand("equip")) {
			this.addCommand(TextManager.equip, "equip", enabled);
		}
		if (this.needsCommand("status")) {
			this.addCommand(TextManager.status, "status", enabled);
		}
	}

	addFormationCommand(..._args: any[]): any {
		if (this.needsCommand("formation")) {
			const enabled: any = this.isFormationEnabled();
			this.addCommand(TextManager.formation, "formation", enabled);
		}
	}

	addOriginalCommands(..._args: any[]): any {
		//
	}

	addOptionsCommand(..._args: any[]): any {
		if (this.needsCommand("options")) {
			const enabled: any = this.isOptionsEnabled();
			this.addCommand(TextManager.options, "options", enabled);
		}
	}

	addSaveCommand(..._args: any[]): any {
		if (this.needsCommand("save")) {
			const enabled: any = this.isSaveEnabled();
			this.addCommand(TextManager.save, "save", enabled);
		}
	}

	addGameEndCommand(..._args: any[]): any {
		const enabled: any = this.isGameEndEnabled();
		this.addCommand(TextManager.gameEnd, "gameEnd", enabled);
	}

	needsCommand(name?: any, ..._args: any[]): any {
		const table: any = ["item", "skill", "equip", "status", "formation", "save"];
		const index: any = table.indexOf(name);
		if (index >= 0) {
			return $dataSystem.menuCommands[index];
		}
		return true;
	}

	areMainCommandsEnabled(..._args: any[]): any {
		return $gameParty.exists();
	}

	isFormationEnabled(..._args: any[]): any {
		return $gameParty.size() >= 2 && $gameSystem.isFormationEnabled();
	}

	isOptionsEnabled(..._args: any[]): any {
		return true;
	}

	isSaveEnabled(..._args: any[]): any {
		return !DataManager.isEventTest() && $gameSystem.isSaveEnabled();
	}

	isGameEndEnabled(..._args: any[]): any {
		return true;
	}

	processOk(..._args: any[]): any {
		Window_MenuCommand._lastCommandSymbol = this.currentSymbol();
		Window_Command.prototype.processOk.call(this);
	}

	selectLast(..._args: any[]): any {
		this.selectSymbol(Window_MenuCommand._lastCommandSymbol);
	}
}
