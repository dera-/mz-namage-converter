// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $dataSystem, $gameMap, set$gameSwitchesFactory } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Switches {
	[key: string]: any;

	_data: { [key: number]: any };

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this.clear();
	}

	clear(..._args: any[]): any {
		this._data = [];
	}

	value(switchId?: any, ..._args: any[]): any {
		return !!this._data[switchId];
	}

	setValue(switchId?: any, value?: any, ..._args: any[]): any {
		if (switchId > 0 && switchId < $dataSystem.switches.length) {
			this._data[switchId] = value;
			this.onChange();
		}
	}

	onChange(..._args: any[]): any {
		$gameMap.requestRefresh();
	}
}

set$gameSwitchesFactory(() => {
	return new Game_Switches();
});
