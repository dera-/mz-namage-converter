// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $dataActors, set$gameActorsFactory } from "../managers/globals";
import { Game_Actor } from "./GameActor";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Actors {
	[key: string]: any;

	_data: Game_Actor[];

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this._data = [];
	}

	actor(actorId?: any, ..._args: any[]): any {
		if ($dataActors[actorId]) {
			if (!this._data[actorId]) {
				this._data[actorId] = new Game_Actor(actorId);
			}
			return this._data[actorId];
		}
		return null;
	}
}

set$gameActorsFactory(() => {
	return new Game_Actors();
});
