// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $dataCommonEvents, $gameSwitches } from "../managers/globals";
import { Game_Interpreter } from "./GameInterpreter";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_CommonEvent {
	[key: string]: any;

	_commonEventId: number;

	_interpreter: Game_Interpreter;

	constructor(commonEventId: number, ..._args: any[]) {
		this.initialize(commonEventId);
	}

	initialize(commonEventId?: any, ..._args: any[]): any {
		this._commonEventId = commonEventId;
		this.refresh();
	}

	event(..._args: any[]): any {
		return $dataCommonEvents[this._commonEventId];
	}

	list(..._args: any[]): any {
		return this.event().list;
	}

	refresh(..._args: any[]): any {
		if (this.isActive()) {
			if (!this._interpreter) {
				this._interpreter = new Game_Interpreter();
			}
		} else {
			this._interpreter = null;
		}
	}

	isActive(..._args: any[]): any {
		const event: any = this.event();
		return event.trigger === 2 && $gameSwitches.value(event.switchId);
	}

	update(..._args: any[]): any {
		if (this._interpreter) {
			if (!this._interpreter.isRunning()) {
				this._interpreter.setup(this.list());
			}
			this._interpreter.update();
		}
	}
}
