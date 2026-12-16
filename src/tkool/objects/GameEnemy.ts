// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import {
	$gameTroop,
	$gameParty,
	$dataEnemies,
	$dataItems,
	$dataWeapons,
	$dataArmors,
	$dataSkills,
	$gameSwitches
} from "../managers/globals";
import { SoundManager } from "../managers/SoundManager";
import { Game_Battler } from "./GameBattler";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Enemy extends Game_Battler {
	[key: string]: any;

	_enemyId: number;

	_letter: string;

	_plural: boolean;

	_screenX: number;

	_screenY: number;

	constructor(enemyId: number, x: number, y: number, ..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Game_Enemy.prototype) {
			this.initialize(enemyId, x, y);
		}
	}

	initialize(enemyId?: any, x?: any, y?: any, ..._args: any[]): any {
		Game_Battler.prototype.initialize.call(this);
		this.setup(enemyId, x, y);
	}

	initMembers(..._args: any[]): any {
		Game_Battler.prototype.initMembers.call(this);
		this._enemyId = 0;
		this._letter = "";
		this._plural = false;
		this._screenX = 0;
		this._screenY = 0;
	}

	setup(enemyId?: any, x?: any, y?: any, ..._args: any[]): any {
		this._enemyId = enemyId;
		this._screenX = x;
		this._screenY = y;
		this.recoverAll();
	}

	isEnemy(..._args: any[]): any {
		return true;
	}

	friendsUnit(..._args: any[]): any {
		return $gameTroop;
	}

	opponentsUnit(..._args: any[]): any {
		return $gameParty;
	}

	index(..._args: any[]): any {
		return $gameTroop.members().indexOf(this);
	}

	isBattleMember(..._args: any[]): any {
		return this.index() >= 0;
	}

	enemyId(..._args: any[]): any {
		return this._enemyId;
	}

	enemy(..._args: any[]): any {
		return $dataEnemies[this._enemyId];
	}

	traitObjects(..._args: any[]): any {
		return Game_Battler.prototype.traitObjects.call(this).concat(this.enemy());
	}

	paramBase(paramId?: any, ..._args: any[]): any {
		return this.enemy().params[paramId];
	}

	exp(..._args: any[]): any {
		return this.enemy().exp;
	}

	gold(..._args: any[]): any {
		return this.enemy().gold;
	}

	makeDropItems(..._args: any[]): any {
		const rate: any = this.dropItemRate();
		return this.enemy().dropItems.reduce((r: any, di: any) => {
			if (di.kind > 0 && g.game.vars.random.generate() * di.denominator < rate) {
				return r.concat(this.itemObject(di.kind, di.dataId));
			} else {
				return r;
			}
		}, []);
	}

	dropItemRate(..._args: any[]): any {
		return $gameParty.hasDropItemDouble() ? 2 : 1;
	}

	itemObject(kind?: any, dataId?: any, ..._args: any[]): any {
		if (kind === 1) {
			return $dataItems[dataId];
		} else if (kind === 2) {
			return $dataWeapons[dataId];
		} else if (kind === 3) {
			return $dataArmors[dataId];
		} else {
			return null;
		}
	}

	isSpriteVisible(..._args: any[]): any {
		return true;
	}

	screenX(..._args: any[]): any {
		return this._screenX;
	}

	screenY(..._args: any[]): any {
		return this._screenY;
	}

	battlerName(..._args: any[]): any {
		return this.enemy().battlerName;
	}

	battlerHue(..._args: any[]): any {
		return this.enemy().battlerHue;
	}

	originalName(..._args: any[]): any {
		return this.enemy().name;
	}

	name(..._args: any[]): any {
		return this.originalName() + (this._plural ? this._letter : "");
	}

	isLetterEmpty(..._args: any[]): any {
		return this._letter === "";
	}

	setLetter(letter?: any, ..._args: any[]): any {
		this._letter = letter;
	}

	setPlural(plural?: any, ..._args: any[]): any {
		this._plural = plural;
	}

	performActionStart(action?: any, ..._args: any[]): any {
		Game_Battler.prototype.performActionStart.call(this, action);
		this.requestEffect("whiten");
	}

	performAction(action?: any, ..._args: any[]): any {
		Game_Battler.prototype.performAction.call(this, action);
	}

	performActionEnd(..._args: any[]): any {
		Game_Battler.prototype.performActionEnd.call(this);
	}

	performDamage(..._args: any[]): any {
		Game_Battler.prototype.performDamage.call(this);
		SoundManager.playEnemyDamage();
		this.requestEffect("blink");
	}

	performCollapse(..._args: any[]): any {
		Game_Battler.prototype.performCollapse.call(this);
		switch (this.collapseType()) {
			case 0:
				this.requestEffect("collapse");
				SoundManager.playEnemyCollapse();
				break;
			case 1:
				this.requestEffect("bossCollapse");
				SoundManager.playBossCollapse1();
				break;
			case 2:
				this.requestEffect("instantCollapse");
				break;
		}
	}

	transform(enemyId?: any, ..._args: any[]): any {
		const name: any = this.originalName();
		this._enemyId = enemyId;
		if (this.originalName() !== name) {
			this._letter = "";
			this._plural = false;
		}
		this.refresh();
		if (this.numActions() > 0) {
			this.makeActions();
		}
	}

	meetsCondition(action?: any, ..._args: any[]): any {
		const param1: any = action.conditionParam1;
		const param2: any = action.conditionParam2;
		switch (action.conditionType) {
			case 1:
				return this.meetsTurnCondition(param1, param2);
			case 2:
				return this.meetsHpCondition(param1, param2);
			case 3:
				return this.meetsMpCondition(param1, param2);
			case 4:
				return this.meetsStateCondition(param1);
			case 5:
				return this.meetsPartyLevelCondition(param1);
			case 6:
				return this.meetsSwitchCondition(param1);
			default:
				return true;
		}
	}

	meetsTurnCondition(param1?: any, param2?: any, ..._args: any[]): any {
		const n: any = this.turnCount();
		if (param2 === 0) {
			return n === param1;
		} else {
			return n > 0 && n >= param1 && n % param2 === param1 % param2;
		}
	}

	meetsHpCondition(param1?: any, param2?: any, ..._args: any[]): any {
		return this.hpRate() >= param1 && this.hpRate() <= param2;
	}

	meetsMpCondition(param1?: any, param2?: any, ..._args: any[]): any {
		return this.mpRate() >= param1 && this.mpRate() <= param2;
	}

	meetsStateCondition(param?: any, ..._args: any[]): any {
		return this.isStateAffected(param);
	}

	meetsPartyLevelCondition(param?: any, ..._args: any[]): any {
		return $gameParty.highestLevel() >= param;
	}

	meetsSwitchCondition(param?: any, ..._args: any[]): any {
		return $gameSwitches.value(param);
	}

	isActionValid(action?: any, ..._args: any[]): any {
		return this.meetsCondition(action) && this.canUse($dataSkills[action.skillId]);
	}

	selectAction(actionList?: any, ratingZero?: any, ..._args: any[]): any {
		const sum: any = actionList.reduce((r: any, a: any) => r + a.rating - ratingZero, 0);
		if (sum > 0) {
			let value: any = Utils.randomInt(sum);
			for (const action of actionList) {
				value -= action.rating - ratingZero;
				if (value < 0) {
					return action;
				}
			}
		} else {
			return null;
		}
	}

	selectAllActions(actionList?: any, ..._args: any[]): any {
		const ratingMax: any = Math.max(...actionList.map((a: any) => a.rating));
		const ratingZero: any = ratingMax - 3;
		actionList = actionList.filter((a: any) => a.rating > ratingZero);
		for (let i: any = 0; i < this.numActions(); i++) {
			this.action(i).setEnemyAction(this.selectAction(actionList, ratingZero));
		}
	}

	makeActions(..._args: any[]): any {
		Game_Battler.prototype.makeActions.call(this);
		if (this.numActions() > 0) {
			const actionList: any = this.enemy().actions.filter((a: any) => this.isActionValid(a));
			if (actionList.length > 0) {
				this.selectAllActions(actionList);
			}
		}
		this.setActionState("waiting");
	}
}
