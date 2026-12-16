// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { $dataCommonEvents, set$gameTempFactory } from "../managers/globals";
import { $gameParty } from "../managers/globals";
import { $dataAnimations } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Temp {
	[key: string]: any;

	_isPlaytest: boolean;

	_commonEventId: number;

	_destinationX: number;

	_destinationY: number;

	constructor(..._args: any[]) {
		this.initialize();
	}

	clearCommonEvent(..._args: any[]): any {
		this._commonEventQueue.shift();
	}

	reservedCommonEvent(..._args: any[]): any {
		return $dataCommonEvents[this._commonEventQueue[0]];
	}

	initialize(..._args: any[]): any {
		this._isPlaytest = Utils.isOptionValid("test");
		this._destinationX = null;
		this._destinationY = null;
		this._touchTarget = null;
		this._touchState = "";
		this._needsBattleRefresh = false;
		this._commonEventQueue = [];
		this._animationQueue = [];
		this._balloonQueue = [];
		this._lastActionData = [0, 0, 0, 0, 0, 0];
	}

	isPlaytest(..._args: any[]): any {
		return this._isPlaytest;
	}

	setDestination(x?: any, y?: any, ..._args: any[]): any {
		this._destinationX = x;
		this._destinationY = y;
	}

	clearDestination(..._args: any[]): any {
		this._destinationX = null;
		this._destinationY = null;
	}

	isDestinationValid(..._args: any[]): any {
		return this._destinationX !== null;
	}

	destinationX(..._args: any[]): any {
		return this._destinationX;
	}

	destinationY(..._args: any[]): any {
		return this._destinationY;
	}

	setTouchState(target?: any, state?: any, ..._args: any[]): any {
		this._touchTarget = target;
		this._touchState = state;
	}

	clearTouchState(..._args: any[]): any {
		this._touchTarget = null;
		this._touchState = "";
	}

	touchTarget(..._args: any[]): any {
		return this._touchTarget;
	}

	touchState(..._args: any[]): any {
		return this._touchState;
	}

	requestBattleRefresh(..._args: any[]): any {
		if ($gameParty.inBattle()) {
			this._needsBattleRefresh = true;
		}
	}

	clearBattleRefreshRequest(..._args: any[]): any {
		this._needsBattleRefresh = false;
	}

	isBattleRefreshRequested(..._args: any[]): any {
		return this._needsBattleRefresh;
	}

	reserveCommonEvent(commonEventId?: any, ..._args: any[]): any {
		this._commonEventQueue.push(commonEventId);
	}

	retrieveCommonEvent(..._args: any[]): any {
		return $dataCommonEvents[this._commonEventQueue.shift()];
	}

	clearCommonEventReservation(..._args: any[]): any {
		this._commonEventQueue.length = 0;
	}

	isCommonEventReserved(..._args: any[]): any {
		return this._commonEventQueue.length > 0;
	}

	requestAnimation(targets?: any, animationId?: any, mirror?: any, ..._args: any[]): any {
		if ($dataAnimations[animationId]) {
			const request: any = {
				targets: targets,
				animationId: animationId,
				mirror: mirror
			};
			this._animationQueue.push(request);
			for (const target of targets) {
				if (target.startAnimation) {
					target.startAnimation();
				}
			}
		}
	}

	retrieveAnimation(..._args: any[]): any {
		return this._animationQueue.shift();
	}

	requestBalloon(target?: any, balloonId?: any, ..._args: any[]): any {
		const request: any = { target: target, balloonId: balloonId };
		this._balloonQueue.push(request);
		if (target.startBalloon) {
			target.startBalloon();
		}
	}

	retrieveBalloon(..._args: any[]): any {
		return this._balloonQueue.shift();
	}

	lastActionData(type?: any, ..._args: any[]): any {
		return this._lastActionData[type] || 0;
	}

	setLastActionData(type?: any, value?: any, ..._args: any[]): any {
		this._lastActionData[type] = value;
	}

	setLastUsedSkillId(skillID?: any, ..._args: any[]): any {
		this.setLastActionData(0, skillID);
	}

	setLastUsedItemId(itemID?: any, ..._args: any[]): any {
		this.setLastActionData(1, itemID);
	}

	setLastSubjectActorId(actorID?: any, ..._args: any[]): any {
		this.setLastActionData(2, actorID);
	}

	setLastSubjectEnemyIndex(enemyIndex?: any, ..._args: any[]): any {
		this.setLastActionData(3, enemyIndex);
	}

	setLastTargetActorId(actorID?: any, ..._args: any[]): any {
		this.setLastActionData(4, actorID);
	}

	setLastTargetEnemyIndex(enemyIndex?: any, ..._args: any[]): any {
		this.setLastActionData(5, enemyIndex);
	}
}

set$gameTempFactory(() => {
	return new Game_Temp();
});
