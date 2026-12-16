// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { BattleManager } from "../managers/BattleManager";
import { DataManager } from "../managers/DataManager";
import { $dataStates, $gameParty, $dataSystem } from "../managers/globals";
import { $gameTroop } from "../managers/globals";
import { SoundManager } from "../managers/SoundManager";
import { Game_Action } from "./GameAction";
import { Game_ActionResult } from "./GameActionResult";
import { Game_BattlerBase } from "./GameBattlerBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Battler extends Game_BattlerBase {
	[key: string]: any;

	_actions: Game_Action[];

	_speed: number;

	_result: Game_ActionResult;

	_actionState: string;

	_lastTargetIndex: number;

	_animations: any[];

	_damagePopup: boolean;

	_effectType: any;

	_motionType: any;

	_weaponImageId: number;

	_motionRefresh: boolean;

	_selected: boolean;

	constructor(...args: any[]) {
		super(...args);
		if (Object.getPrototypeOf(this) === Game_Battler.prototype) {
			this.initialize(args);
		}
	}

	initialize(..._args: any[]): any {
		Game_BattlerBase.prototype.initialize.call(this);
	}

	initMembers(..._args: any[]): any {
		Game_BattlerBase.prototype.initMembers.call(this);
		this._actions = [];
		this._speed = 0;
		this._result = new Game_ActionResult();
		this._actionState = "";
		this._lastTargetIndex = 0;
		this._damagePopup = false;
		this._effectType = null;
		this._motionType = null;
		this._weaponImageId = 0;
		this._motionRefresh = false;
		this._selected = false;
		this._tpbState = "";
		this._tpbChargeTime = 0;
		this._tpbCastTime = 0;
		this._tpbIdleTime = 0;
		this._tpbTurnCount = 0;
		this._tpbTurnEnd = false;
	}

	clearDamagePopup(..._args: any[]): any {
		this._damagePopup = false;
	}

	clearWeaponAnimation(..._args: any[]): any {
		this._weaponImageId = 0;
	}

	clearEffect(..._args: any[]): any {
		this._effectType = null;
	}

	clearMotion(..._args: any[]): any {
		this._motionType = null;
		this._motionRefresh = false;
	}

	requestEffect(effectType?: any, ..._args: any[]): any {
		this._effectType = effectType;
	}

	requestMotion(motionType?: any, ..._args: any[]): any {
		this._motionType = motionType;
	}

	requestMotionRefresh(..._args: any[]): any {
		this._motionRefresh = true;
	}

	cancelMotionRefresh(..._args: any[]): any {
		this._motionRefresh = false;
	}

	select(..._args: any[]): any {
		this._selected = true;
	}

	deselect(..._args: any[]): any {
		this._selected = false;
	}

	isDamagePopupRequested(..._args: any[]): any {
		return this._damagePopup;
	}

	isEffectRequested(..._args: any[]): any {
		return !!this._effectType;
	}

	isMotionRequested(..._args: any[]): any {
		return !!this._motionType;
	}

	isWeaponAnimationRequested(..._args: any[]): any {
		return this._weaponImageId > 0;
	}

	isMotionRefreshRequested(..._args: any[]): any {
		return this._motionRefresh;
	}

	isSelected(..._args: any[]): any {
		return this._selected;
	}

	effectType(..._args: any[]): any {
		return this._effectType;
	}

	motionType(..._args: any[]): any {
		return this._motionType;
	}

	weaponImageId(..._args: any[]): any {
		return this._weaponImageId;
	}

	startDamagePopup(..._args: any[]): any {
		this._damagePopup = true;
	}

	shouldPopupDamage(..._args: any[]): any {
		const result: any = this._result;
		return result.missed || result.evaded || result.hpAffected || result.mpDamage !== 0;
	}

	startWeaponAnimation(weaponImageId?: any, ..._args: any[]): any {
		this._weaponImageId = weaponImageId;
	}

	action(index?: any, ..._args: any[]): any {
		return this._actions[index];
	}

	setAction(index?: any, action?: any, ..._args: any[]): any {
		this._actions[index] = action;
	}

	numActions(..._args: any[]): any {
		return this._actions.length;
	}

	clearActions(..._args: any[]): any {
		this._actions = [];
	}

	result(..._args: any[]): any {
		return this._result;
	}

	clearResult(..._args: any[]): any {
		this._result.clear();
	}

	clearTpbChargeTime(..._args: any[]): any {
		this._tpbState = "charging";
		this._tpbChargeTime = 0;
	}

	applyTpbPenalty(..._args: any[]): any {
		this._tpbState = "charging";
		this._tpbChargeTime -= 1;
	}

	initTpbChargeTime(advantageous?: any, ..._args: any[]): any {
		const speed: any = this.tpbRelativeSpeed();
		this._tpbState = "charging";
		this._tpbChargeTime = advantageous ? 1 : speed * g.game.vars.random.generate() * 0.5;
		if (this.isRestricted()) {
			this._tpbChargeTime = 0;
		}
	}

	tpbChargeTime(..._args: any[]): any {
		return this._tpbChargeTime;
	}

	startTpbCasting(..._args: any[]): any {
		this._tpbState = "casting";
		this._tpbCastTime = 0;
	}

	startTpbAction(..._args: any[]): any {
		this._tpbState = "acting";
	}

	isTpbCharged(..._args: any[]): any {
		return this._tpbState === "charged";
	}

	isTpbReady(..._args: any[]): any {
		return this._tpbState === "ready";
	}

	isTpbTimeout(..._args: any[]): any {
		return this._tpbIdleTime >= 1;
	}

	updateTpb(..._args: any[]): any {
		if (this.canMove()) {
			this.updateTpbChargeTime();
			this.updateTpbCastTime();
			this.updateTpbAutoBattle();
		}
		if (this.isAlive()) {
			this.updateTpbIdleTime();
		}
	}

	updateTpbChargeTime(..._args: any[]): any {
		if (this._tpbState === "charging") {
			this._tpbChargeTime += this.tpbAcceleration();
			if (this._tpbChargeTime >= 1) {
				this._tpbChargeTime = 1;
				this.onTpbCharged();
			}
		}
	}

	updateTpbCastTime(..._args: any[]): any {
		if (this._tpbState === "casting") {
			this._tpbCastTime += this.tpbAcceleration();
			if (this._tpbCastTime >= this.tpbRequiredCastTime()) {
				this._tpbCastTime = this.tpbRequiredCastTime();
				this._tpbState = "ready";
			}
		}
	}

	updateTpbAutoBattle(..._args: any[]): any {
		if (this.isTpbCharged() && !this.isTpbTurnEnd() && this.isAutoBattle()) {
			this.makeTpbActions();
		}
	}

	updateTpbIdleTime(..._args: any[]): any {
		if (!this.canMove() || this.isTpbCharged()) {
			this._tpbIdleTime += this.tpbAcceleration();
		}
	}

	tpbAcceleration(..._args: any[]): any {
		const speed: any = this.tpbRelativeSpeed();
		const referenceTime: any = $gameParty.tpbReferenceTime();
		return speed / referenceTime;
	}

	tpbRelativeSpeed(..._args: any[]): any {
		return this.tpbSpeed() / $gameParty.tpbBaseSpeed();
	}

	tpbSpeed(..._args: any[]): any {
		return Math.sqrt(this.agi) + 1;
	}

	tpbBaseSpeed(..._args: any[]): any {
		const baseAgility: any = this.paramBasePlus(6);
		return Math.sqrt(baseAgility) + 1;
	}

	tpbRequiredCastTime(..._args: any[]): any {
		const actions: any = this._actions.filter((action: any) => action.isValid());
		const items: any = actions.map((action: any) => action.item());
		const delay: any = items.reduce((r: any, item: any) => r + Math.max(0, -item.speed), 0);
		return Math.sqrt(delay) / this.tpbSpeed();
	}

	onTpbCharged(..._args: any[]): any {
		if (!this.shouldDelayTpbCharge()) {
			this.finishTpbCharge();
		}
	}

	shouldDelayTpbCharge(..._args: any[]): any {
		return !BattleManager.isActiveTpb() && $gameParty.canInput();
	}

	finishTpbCharge(..._args: any[]): any {
		this._tpbState = "charged";
		this._tpbTurnEnd = true;
		this._tpbIdleTime = 0;
	}

	isTpbTurnEnd(..._args: any[]): any {
		return this._tpbTurnEnd;
	}

	initTpbTurn(..._args: any[]): any {
		this._tpbTurnEnd = false;
		this._tpbTurnCount = 0;
		this._tpbIdleTime = 0;
	}

	startTpbTurn(..._args: any[]): any {
		this._tpbTurnEnd = false;
		this._tpbTurnCount++;
		this._tpbIdleTime = 0;
		if (this.numActions() === 0) {
			this.makeTpbActions();
		}
	}

	makeTpbActions(..._args: any[]): any {
		this.makeActions();
		if (this.canInput()) {
			this.setActionState("undecided");
		} else {
			this.startTpbCasting();
			this.setActionState("waiting");
		}
	}

	onTpbTimeout(..._args: any[]): any {
		this.onAllActionsEnd();
		this._tpbTurnEnd = true;
		this._tpbIdleTime = 0;
	}

	turnCount(..._args: any[]): any {
		if (BattleManager.isTpb()) {
			return this._tpbTurnCount;
		} else {
			return $gameTroop.turnCount() + 1;
		}
	}

	canInput(..._args: any[]): any {
		if (BattleManager.isTpb() && !this.isTpbCharged()) {
			return false;
		}
		return Game_BattlerBase.prototype.canInput.call(this);
	}

	refresh(..._args: any[]): any {
		Game_BattlerBase.prototype.refresh.call(this);
		if (this.hp === 0) {
			this.addState(this.deathStateId());
		} else {
			this.removeState(this.deathStateId());
		}
	}

	addState(stateId?: any, ..._args: any[]): any {
		if (this.isStateAddable(stateId)) {
			if (!this.isStateAffected(stateId)) {
				this.addNewState(stateId);
				this.refresh();
			}
			this.resetStateCounts(stateId);
			this._result.pushAddedState(stateId);
		}
	}

	isStateAddable(stateId?: any, ..._args: any[]): any {
		return this.isAlive() && $dataStates[stateId] && !this.isStateResist(stateId) && !this.isStateRestrict(stateId);
	}

	isStateRestrict(stateId?: any, ..._args: any[]): any {
		return $dataStates[stateId].removeByRestriction && this.isRestricted();
	}

	onRestrict(..._args: any[]): any {
		Game_BattlerBase.prototype.onRestrict.call(this);
		this.clearTpbChargeTime();
		this.clearActions();
		for (const state of this.states()) {
			if (state.removeByRestriction) {
				this.removeState(state.id);
			}
		}
	}

	removeState(stateId?: any, ..._args: any[]): any {
		if (this.isStateAffected(stateId)) {
			if (stateId === this.deathStateId()) {
				this.revive();
			}
			this.eraseState(stateId);
			this.refresh();
			this._result.pushRemovedState(stateId);
		}
	}

	escape(..._args: any[]): any {
		if ($gameParty.inBattle()) {
			this.hide();
		}
		this.clearActions();
		this.clearStates();
		SoundManager.playEscape();
	}

	addBuff(paramId?: any, turns?: any, ..._args: any[]): any {
		if (this.isAlive()) {
			this.increaseBuff(paramId);
			if (this.isBuffAffected(paramId)) {
				this.overwriteBuffTurns(paramId, turns);
			}
			this._result.pushAddedBuff(paramId);
			this.refresh();
		}
	}

	addDebuff(paramId?: any, turns?: any, ..._args: any[]): any {
		if (this.isAlive()) {
			this.decreaseBuff(paramId);
			if (this.isDebuffAffected(paramId)) {
				this.overwriteBuffTurns(paramId, turns);
			}
			this._result.pushAddedDebuff(paramId);
			this.refresh();
		}
	}

	removeBuff(paramId?: any, ..._args: any[]): any {
		if (this.isAlive() && this.isBuffOrDebuffAffected(paramId)) {
			this.eraseBuff(paramId);
			this._result.pushRemovedBuff(paramId);
			this.refresh();
		}
	}

	removeBattleStates(..._args: any[]): any {
		for (const state of this.states()) {
			if (state.removeAtBattleEnd) {
				this.removeState(state.id);
			}
		}
	}

	removeAllBuffs(..._args: any[]): any {
		for (let i: any = 0; i < this.buffLength(); i++) {
			this.removeBuff(i);
		}
	}

	removeStatesAuto(timing?: any, ..._args: any[]): any {
		for (const state of this.states()) {
			if (this.isStateExpired(state.id) && state.autoRemovalTiming === timing) {
				this.removeState(state.id);
			}
		}
	}

	removeBuffsAuto(..._args: any[]): any {
		for (let i: any = 0; i < this.buffLength(); i++) {
			if (this.isBuffExpired(i)) {
				this.removeBuff(i);
			}
		}
	}

	removeStatesByDamage(..._args: any[]): any {
		for (const state of this.states()) {
			if (state.removeByDamage && Utils.randomInt(100) < state.chanceByDamage) {
				this.removeState(state.id);
			}
		}
	}

	makeActionTimes(..._args: any[]): any {
		const actionPlusSet: any = this.actionPlusSet();
		return actionPlusSet.reduce((r: any, p: any) => (g.game.vars.random.generate() < p ? r + 1 : r), 1);
	}

	makeActions(..._args: any[]): any {
		this.clearActions();
		if (this.canMove()) {
			const actionTimes: any = this.makeActionTimes();
			this._actions = [];
			for (let i: any = 0; i < actionTimes; i++) {
				this._actions.push(new Game_Action(this));
			}
		}
	}

	speed(..._args: any[]): any {
		return this._speed;
	}

	makeSpeed(..._args: any[]): any {
		this._speed = Math.min(...this._actions.map((action: any) => action.speed())) || 0;
	}

	currentAction(..._args: any[]): any {
		return this._actions[0];
	}

	removeCurrentAction(..._args: any[]): any {
		this._actions.shift();
	}

	setLastTarget(target?: any, ..._args: any[]): any {
		this._lastTargetIndex = target ? target.index() : 0;
	}

	forceAction(skillId?: any, targetIndex?: any, ..._args: any[]): any {
		this.clearActions();
		const action: any = new Game_Action(this, true);
		action.setSkill(skillId);
		if (targetIndex === -2) {
			action.setTarget(this._lastTargetIndex);
		} else if (targetIndex === -1) {
			action.decideRandomTarget();
		} else {
			action.setTarget(targetIndex);
		}
		if (action.item()) {
			this._actions.push(action);
		}
	}

	useItem(item?: any, ..._args: any[]): any {
		if (DataManager.isSkill(item)) {
			this.paySkillCost(item);
		} else if (DataManager.isItem(item)) {
			this.consumeItem(item);
		}
	}

	consumeItem(item?: any, ..._args: any[]): any {
		$gameParty.consumeItem(item);
	}

	gainHp(value?: any, ..._args: any[]): any {
		this._result.hpDamage = -value;
		this._result.hpAffected = true;
		this.setHp(this.hp + value);
	}

	gainMp(value?: any, ..._args: any[]): any {
		this._result.mpDamage = -value;
		this.setMp(this.mp + value);
	}

	gainTp(value?: any, ..._args: any[]): any {
		this._result.tpDamage = -value;
		this.setTp(this.tp + value);
	}

	gainSilentTp(value?: any, ..._args: any[]): any {
		this.setTp(this.tp + value);
	}

	initTp(..._args: any[]): any {
		this.setTp(Utils.randomInt(25));
	}

	clearTp(..._args: any[]): any {
		this.setTp(0);
	}

	chargeTpByDamage(damageRate?: any, ..._args: any[]): any {
		const value: any = Math.floor(50 * damageRate * this.tcr);
		this.gainSilentTp(value);
	}

	regenerateHp(..._args: any[]): any {
		const minRecover: any = -this.maxSlipDamage();
		const value: any = Math.max(Math.floor(this.mhp * this.hrg), minRecover);
		if (value !== 0) {
			this.gainHp(value);
		}
	}

	maxSlipDamage(..._args: any[]): any {
		return $dataSystem.optSlipDeath ? this.hp : Math.max(this.hp - 1, 0);
	}

	regenerateMp(..._args: any[]): any {
		const value: any = Math.floor(this.mmp * this.mrg);
		if (value !== 0) {
			this.gainMp(value);
		}
	}

	regenerateTp(..._args: any[]): any {
		const value: any = Math.floor(100 * this.trg);
		this.gainSilentTp(value);
	}

	regenerateAll(..._args: any[]): any {
		if (this.isAlive()) {
			this.regenerateHp();
			this.regenerateMp();
			this.regenerateTp();
		}
	}

	onBattleStart(advantageous?: any, ..._args: any[]): any {
		this.setActionState("undecided");
		this.clearMotion();
		this.initTpbChargeTime(advantageous);
		this.initTpbTurn();
		if (!this.isPreserveTp()) {
			this.initTp();
		}
	}

	onAllActionsEnd(..._args: any[]): any {
		this.clearResult();
		this.removeStatesAuto(1);
		this.removeBuffsAuto();
	}

	onTurnEnd(..._args: any[]): any {
		this.clearResult();
		this.regenerateAll();
		this.updateStateTurns();
		this.updateBuffTurns();
		this.removeStatesAuto(2);
	}

	onBattleEnd(..._args: any[]): any {
		this.clearResult();
		this.removeBattleStates();
		this.removeAllBuffs();
		this.clearActions();
		if (!this.isPreserveTp()) {
			this.clearTp();
		}
		this.appear();
	}

	onDamage(value?: any, ..._args: any[]): any {
		this.removeStatesByDamage();
		this.chargeTpByDamage(value / this.mhp);
	}

	setActionState(actionState?: any, ..._args: any[]): any {
		this._actionState = actionState;
		this.requestMotionRefresh();
	}

	isUndecided(..._args: any[]): any {
		return this._actionState === "undecided";
	}

	isInputting(..._args: any[]): any {
		return this._actionState === "inputting";
	}

	isWaiting(..._args: any[]): any {
		return this._actionState === "waiting";
	}

	isActing(..._args: any[]): any {
		return this._actionState === "acting";
	}

	isChanting(..._args: any[]): any {
		if (this.isWaiting()) {
			return this._actions.some((action: any) => action.isMagicSkill());
		}
		return false;
	}

	isGuardWaiting(..._args: any[]): any {
		if (this.isWaiting()) {
			return this._actions.some((action: any) => action.isGuard());
		}
		return false;
	}

	performActionStart(action?: any, ..._args: any[]): any {
		if (!action.isGuard()) {
			this.setActionState("acting");
		}
	}

	performAction(..._args: any[]): any {
		//
	}

	performActionEnd(..._args: any[]): any {
		//
	}

	performDamage(..._args: any[]): any {
		//
	}

	performMiss(..._args: any[]): any {
		SoundManager.playMiss();
	}

	performRecovery(..._args: any[]): any {
		SoundManager.playRecovery();
	}

	performEvasion(..._args: any[]): any {
		SoundManager.playEvasion();
	}

	performMagicEvasion(..._args: any[]): any {
		SoundManager.playMagicEvasion();
	}

	performCounter(..._args: any[]): any {
		SoundManager.playEvasion();
	}

	performReflection(..._args: any[]): any {
		SoundManager.playReflection();
	}

	performSubstitute(..._args: any[]): any {
		//
	}

	performCollapse(..._args: any[]): any {
		//
	}
}
