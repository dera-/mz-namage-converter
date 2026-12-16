// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { $dataSystem, $gameParty, $gamePlayer } from "../managers/globals";
import { Game_Follower } from "./GameFollower";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Followers {
	[key: string]: any;

	_visible: any;

	_gathering: boolean;

	_data: Game_Follower[];

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this._visible = $dataSystem.optFollowers;
		this._gathering = false;
		this._data = [];
		this.setup();
	}

	setup(..._args: any[]): any {
		this._data = [];
		for (let i: any = 1; i < $gameParty.maxBattleMembers(); i++) {
			this._data.push(new Game_Follower(i));
		}
	}

	isVisible(..._args: any[]): any {
		return this._visible;
	}

	show(..._args: any[]): any {
		this._visible = true;
	}

	hide(..._args: any[]): any {
		this._visible = false;
	}

	data(..._args: any[]): any {
		return Utils.cloneArray(this._data);
	}

	reverseData(..._args: any[]): any {
		return Utils.cloneArray(this._data).reverse();
	}

	follower(index?: any, ..._args: any[]): any {
		return this._data[index];
	}

	refresh(..._args: any[]): any {
		for (const follower of this._data) {
			follower.refresh();
		}
	}

	update(..._args: any[]): any {
		if (this.areGathering()) {
			if (!this.areMoving()) {
				this.updateMove();
			}
			if (this.areGathered()) {
				this._gathering = false;
			}
		}
		for (const follower of this._data) {
			follower.update();
		}
	}

	updateMove(..._args: any[]): any {
		for (let i: any = this._data.length - 1; i >= 0; i--) {
			const precedingCharacter: any = i > 0 ? this._data[i - 1] : $gamePlayer;
			this._data[i].chaseCharacter(precedingCharacter);
		}
	}

	jumpAll(..._args: any[]): any {
		if ($gamePlayer.isJumping()) {
			for (const follower of this._data) {
				const sx: any = $gamePlayer.deltaXFrom(follower.x);
				const sy: any = $gamePlayer.deltaYFrom(follower.y);
				follower.jump(sx, sy);
			}
		}
	}

	synchronize(x?: any, y?: any, d?: any, ..._args: any[]): any {
		for (const follower of this._data) {
			follower.locate(x, y);
			follower.setDirection(d);
		}
	}

	gather(..._args: any[]): any {
		this._gathering = true;
	}

	areGathering(..._args: any[]): any {
		return this._gathering;
	}

	visibleFollowers(..._args: any[]): any {
		return this._data.filter((follower: any) => follower.isVisible());
	}

	areMoving(..._args: any[]): any {
		return this.visibleFollowers().some((follower: any) => follower.isMoving());
	}

	areGathered(..._args: any[]): any {
		return this.visibleFollowers().every((follower: any) => follower.isGathered());
	}

	isSomeoneCollided(x?: any, y?: any, ..._args: any[]): any {
		return this.visibleFollowers().some((follower: any) => follower.pos(x, y));
	}
}
