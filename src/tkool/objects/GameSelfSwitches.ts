// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $gameMap, set$gameSelfSwitchesFactory } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_SelfSwitches {
	[key: string]: any;

	_data: { [key: string]: any };

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this.clear();
	}

	clear(..._args: any[]): any {
		this._data = {};
	}

	value(key?: any, ..._args: any[]): any {
		return !!this._data[key];
	}

	setValue(key?: any, value?: any, ..._args: any[]): any {
		if (value) {
			this._data[key] = true;
		} else {
			delete this._data[key];
		}
		this.onChange();
	}

	onChange(..._args: any[]): any {
		$gameMap.requestRefresh();
	}
}

set$gameSelfSwitchesFactory(() => {
	return new Game_SelfSwitches();
});
