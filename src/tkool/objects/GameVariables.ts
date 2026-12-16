// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $dataSystem, $gameMap, set$gameVariablesFactory } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Variables {
	[key: string]: any;

	_data: number[];

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this.clear();
	}

	clear(..._args: any[]): any {
		this._data = [];
	}

	value(variableId?: any, ..._args: any[]): any {
		return this._data[variableId] || 0;
	}

	setValue(variableId?: any, value?: any, ..._args: any[]): any {
		if (variableId > 0 && variableId < $dataSystem.variables.length) {
			if (typeof value === "number") {
				value = Math.floor(value);
			}
			this._data[variableId] = value;
			this.onChange();
		}
	}

	onChange(..._args: any[]): any {
		$gameMap.requestRefresh();
	}
}

set$gameVariablesFactory(() => {
	return new Game_Variables();
});
