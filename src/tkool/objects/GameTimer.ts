// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { BattleManager } from "../managers/BattleManager";
import { set$gameTimerFactory } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Timer {
	[key: string]: any;

	_frames: number;

	_working: boolean;

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this._frames = 0;
		this._working = false;
	}

	update(sceneActive?: any, ..._args: any[]): any {
		if (sceneActive && this._working && this._frames > 0) {
			this._frames--;
			if (this._frames === 0) {
				this.onExpire();
			}
		}
	}

	start(count?: any, ..._args: any[]): any {
		this._frames = count;
		this._working = true;
	}

	stop(..._args: any[]): any {
		this._working = false;
	}

	isWorking(..._args: any[]): any {
		return this._working;
	}

	seconds(..._args: any[]): any {
		return Math.floor(this._frames / 60);
	}

	frames(..._args: any[]): any {
		return this._frames;
	}

	onExpire(..._args: any[]): any {
		BattleManager.abort();
	}
}

set$gameTimerFactory(() => {
	return new Game_Timer();
});
