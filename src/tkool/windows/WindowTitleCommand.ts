import { DataManager } from "../managers/DataManager";
import { TextManager } from "../managers/TextManager";
import { Window_Command } from "./WindowCommand";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_TitleCommand extends Window_Command {
	static _lastCommandSymbol: string = null;

	[key: string]: any;

	static initCommandPosition(..._args: any[]): any {
		this._lastCommandSymbol = null;
	}

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Command.prototype.initialize.call(this, rect);
		this.openness = 0;
		this.selectLast();
	}

	makeCommandList(..._args: any[]): any {
		const continueEnabled: any = this.isContinueEnabled();
		this.addCommand(TextManager.newGame, "newGame");
		this.addCommand(TextManager.continue_, "continue", continueEnabled);
		this.addCommand(TextManager.options, "options");
	}

	isContinueEnabled(..._args: any[]): any {
		return DataManager.isAnySavefileExists();
	}

	processOk(..._args: any[]): any {
		Window_TitleCommand._lastCommandSymbol = this.currentSymbol();
		Window_Command.prototype.processOk.call(this);
	}

	selectLast(..._args: any[]): any {
		if (Window_TitleCommand._lastCommandSymbol) {
			this.selectSymbol(Window_TitleCommand._lastCommandSymbol);
		} else if (this.isContinueEnabled()) {
			this.selectSymbol("continue");
		}
	}
}
