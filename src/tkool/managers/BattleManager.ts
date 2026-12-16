// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { Game_Action } from "../objects/GameAction";
import type { Game_Battler } from "../objects/GameBattler";
import { Scene_Gameover } from "../scenes/SceneGameOver";
import type { Spriteset_Battle } from "../sprites/SpritesetBattle";
import type { Window_BattleLog } from "../windows/WindowBattleLog";
import type { Window_BattleStatus } from "../windows/WindowBattleStatus";
import { AudioManager } from "./AudioManager";
import { $gameMessage, $gameParty, $gameScreen, $gameSystem, $gameTroop } from "./globals";
import { $dataSystem } from "./globals";
import { $gameTemp } from "./globals";
import { SceneManager } from "./SceneManager";
import { SoundManager } from "./SoundManager";
import { TextManager } from "./TextManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class BattleManager {
	static _phase: string;

	static _canEscape: boolean;

	static _canLose: boolean;

	static _battleTest: boolean;

	static _eventCallback: (result: any) => void;

	static _preemptive: boolean;

	static _surprise: boolean;

	static _actorIndex: number;

	static _actionForcedBattler: Game_Battler;

	static _mapBgm: any;

	static _mapBgs: any;

	static _actionBattlers: Game_Battler[];

	static _subject: Game_Battler;

	static _action: Game_Action;

	static _targets: Game_Battler[];

	static _logWindow: Window_BattleLog;

	static _statusWindow: Window_BattleStatus;

	static _spriteset: Spriteset_Battle;

	static _escapeRatio: number;

	static _escaped: boolean;

	static _rewards: any;

	static _turnForced: boolean;

	static _inputting: any;

	static _currentActor: any;

	static _tpbNeedsPartyCommand: any;

	[key: string]: any;

	static setStatusWindow(statusWindow: any, ..._args: any[]) {
		this._statusWindow = statusWindow;
	}

	static clearActor(..._args: any[]) {
		this.changeActor(-1, "");
	}

	static changeActor(newActorIndex: number, lastActorActionState: any, ..._args: any[]) {
		const lastActor: any = this.actor();
		this._actorIndex = newActorIndex;
		const newActor: any = this.actor();
		if (lastActor) {
			lastActor.setActionState(lastActorActionState);
		}
		if (newActor) {
			newActor.setActionState("inputting");
		}
	}

	static refreshStatus(..._args: any[]) {
		this._statusWindow.refresh();
	}

	static isForcedTurn(..._args: any[]) {
		return this._turnForced;
	}

	static setup(troopId?: any, canEscape?: any, canLose?: any, ..._args: any[]): any {
		this.initMembers();
		this._canEscape = canEscape;
		this._canLose = canLose;
		$gameTroop.setup(troopId);
		$gameScreen.onBattleStart();
		this.makeEscapeRatio();
	}

	static initMembers(..._args: any[]): any {
		this._phase = "";
		this._inputting = false;
		this._canEscape = false;
		this._canLose = false;
		this._battleTest = false;
		this._eventCallback = null;
		this._preemptive = false;
		this._surprise = false;
		this._currentActor = null;
		this._actionForcedBattler = null;
		this._mapBgm = null;
		this._mapBgs = null;
		this._actionBattlers = [];
		this._subject = null;
		this._action = null;
		this._targets = [];
		this._logWindow = null;
		this._spriteset = null;
		this._escapeRatio = 0;
		this._escaped = false;
		this._rewards = {};
		this._tpbNeedsPartyCommand = true;
	}

	static isTpb(..._args: any[]): any {
		return $dataSystem.battleSystem >= 1;
	}

	static isActiveTpb(..._args: any[]): any {
		return $dataSystem.battleSystem === 1;
	}

	static isBattleTest(..._args: any[]): any {
		return this._battleTest;
	}

	static setBattleTest(battleTest?: any, ..._args: any[]): any {
		this._battleTest = battleTest;
	}

	static setEventCallback(callback?: any, ..._args: any[]): any {
		this._eventCallback = callback;
	}

	static setLogWindow(logWindow?: any, ..._args: any[]): any {
		this._logWindow = logWindow;
	}

	static setSpriteset(spriteset?: any, ..._args: any[]): any {
		this._spriteset = spriteset;
	}

	static onEncounter(..._args: any[]): any {
		this._preemptive = g.game.vars.random.generate() < this.ratePreemptive();
		this._surprise = g.game.vars.random.generate() < this.rateSurprise() && !this._preemptive;
	}

	static ratePreemptive(..._args: any[]): any {
		return $gameParty.ratePreemptive($gameTroop.agility());
	}

	static rateSurprise(..._args: any[]): any {
		return $gameParty.rateSurprise($gameTroop.agility());
	}

	static saveBgmAndBgs(..._args: any[]): any {
		this._mapBgm = AudioManager.saveBgm();
		this._mapBgs = AudioManager.saveBgs();
	}

	static playBattleBgm(..._args: any[]): any {
		AudioManager.playBgm($gameSystem.battleBgm());
		AudioManager.stopBgs();
	}

	static playVictoryMe(..._args: any[]): any {
		AudioManager.playMe($gameSystem.victoryMe());
	}

	static playDefeatMe(..._args: any[]): any {
		AudioManager.playMe($gameSystem.defeatMe());
	}

	static replayBgmAndBgs(..._args: any[]): any {
		if (this._mapBgm) {
			AudioManager.replayBgm(this._mapBgm);
		} else {
			AudioManager.stopBgm();
		}
		if (this._mapBgs) {
			AudioManager.replayBgs(this._mapBgs);
		}
	}

	static makeEscapeRatio(..._args: any[]): any {
		this._escapeRatio = (0.5 * $gameParty.agility()) / $gameTroop.agility();
	}

	static update(timeActive?: any, ..._args: any[]): any {
		if (!this.isBusy() && !this.updateEvent()) {
			this.updatePhase(timeActive);
		}
		if (this.isTpb()) {
			this.updateTpbInput();
		}
	}

	static updatePhase(timeActive?: any, ..._args: any[]): any {
		switch (this._phase) {
			case "start":
				this.updateStart();
				break;
			case "turn":
				this.updateTurn(timeActive);
				break;
			case "action":
				this.updateAction();
				break;
			case "turnEnd":
				this.updateTurnEnd();
				break;
			case "battleEnd":
				this.updateBattleEnd();
				break;
		}
	}

	static updateEvent(..._args: any[]): any {
		switch (this._phase) {
			case "start":
			case "turn":
			case "turnEnd":
				if (this.isActionForced()) {
					this.processForcedAction();
					return true;
				} else {
					return this.updateEventMain();
				}
		}
		return this.checkAbort();
	}

	static updateEventMain(..._args: any[]): any {
		$gameTroop.updateInterpreter();
		$gameParty.requestMotionRefresh();
		if ($gameTroop.isEventRunning() || this.checkBattleEnd()) {
			return true;
		}
		$gameTroop.setupBattleEvent();
		if ($gameTroop.isEventRunning() || SceneManager.isSceneChanging()) {
			return true;
		}
		return false;
	}

	static isBusy(..._args: any[]): any {
		return $gameMessage.isBusy() || this._spriteset.isBusy() || this._logWindow.isBusy();
	}

	static updateTpbInput(..._args: any[]): any {
		if (this._inputting) {
			this.checkTpbInputClose();
		} else {
			this.checkTpbInputOpen();
		}
	}

	static checkTpbInputClose(..._args: any[]): any {
		if (!this.isPartyTpbInputtable() || this.needsActorInputCancel()) {
			this.cancelActorInput();
			this._currentActor = null;
			this._inputting = false;
		}
	}

	static checkTpbInputOpen(..._args: any[]): any {
		if (this.isPartyTpbInputtable()) {
			if (this._tpbNeedsPartyCommand) {
				this._inputting = true;
				this._tpbNeedsPartyCommand = false;
			} else {
				this.selectNextCommand();
			}
		}
	}

	static isPartyTpbInputtable(..._args: any[]): any {
		return $gameParty.canInput() && this.isTpbMainPhase();
	}

	static needsActorInputCancel(..._args: any[]): any {
		return this._currentActor && !this._currentActor.canInput();
	}

	static isTpbMainPhase(..._args: any[]): any {
		return ["turn", "turnEnd", "action"].includes(this._phase);
	}

	static isInputting(..._args: any[]): any {
		return this._inputting;
	}

	static isInTurn(..._args: any[]): any {
		return this._phase === "turn";
	}

	static isTurnEnd(..._args: any[]): any {
		return this._phase === "turnEnd";
	}

	static isAborting(..._args: any[]): any {
		return this._phase === "aborting";
	}

	static isBattleEnd(..._args: any[]): any {
		return this._phase === "battleEnd";
	}

	static canEscape(..._args: any[]): any {
		return this._canEscape;
	}

	static canLose(..._args: any[]): any {
		return this._canLose;
	}

	static isEscaped(..._args: any[]): any {
		return this._escaped;
	}

	static actor(..._args: any[]): any {
		return this._currentActor;
	}

	static startBattle(..._args: any[]): any {
		this._phase = "start";
		$gameSystem.onBattleStart();
		$gameParty.onBattleStart(this._preemptive);
		$gameTroop.onBattleStart(this._surprise);
		this.displayStartMessages();
	}

	static displayStartMessages(..._args: any[]): any {
		for (const name of $gameTroop.enemyNames()) {
			$gameMessage.add(Utils.format(TextManager.emerge, name));
		}
		if (this._preemptive) {
			$gameMessage.add(Utils.format(TextManager.preemptive, $gameParty.name()));
		} else if (this._surprise) {
			$gameMessage.add(Utils.format(TextManager.surprise, $gameParty.name()));
		}
	}

	static startInput(..._args: any[]): any {
		this._phase = "input";
		this._inputting = true;
		$gameParty.makeActions();
		$gameTroop.makeActions();
		this._currentActor = null;
		if (this._surprise || !$gameParty.canInput()) {
			this.startTurn();
		}
	}

	static inputtingAction(..._args: any[]): any {
		return this._currentActor ? this._currentActor.inputtingAction() : null;
	}

	static selectNextCommand(..._args: any[]): any {
		if (this._currentActor) {
			if (this._currentActor.selectNextCommand()) {
				return;
			}
			this.finishActorInput();
		}
		this.selectNextActor();
	}

	static selectNextActor(..._args: any[]): any {
		this.changeCurrentActor(true);
		if (!this._currentActor) {
			if (this.isTpb()) {
				this.changeCurrentActor(true);
			} else {
				this.startTurn();
			}
		}
	}

	static selectPreviousCommand(..._args: any[]): any {
		if (this._currentActor) {
			if (this._currentActor.selectPreviousCommand()) {
				return;
			}
			this.cancelActorInput();
		}
		this.selectPreviousActor();
	}

	static selectPreviousActor(..._args: any[]): any {
		if (this.isTpb()) {
			this.changeCurrentActor(true);
			if (!this._currentActor) {
				this._inputting = $gameParty.canInput();
			}
		} else {
			this.changeCurrentActor(false);
		}
	}

	static changeCurrentActor(forward?: any, ..._args: any[]): any {
		const members: any = $gameParty.battleMembers();
		let actor: any = this._currentActor;
		for (;;) {
			const currentIndex: any = members.indexOf(actor);
			actor = members[currentIndex + (forward ? 1 : -1)];
			if (!actor || actor.canInput()) {
				break;
			}
		}
		this._currentActor = actor ? actor : null;
		this.startActorInput();
	}

	static startActorInput(..._args: any[]): any {
		if (this._currentActor) {
			this._currentActor.setActionState("inputting");
			this._inputting = true;
		}
	}

	static finishActorInput(..._args: any[]): any {
		if (this._currentActor) {
			if (this.isTpb()) {
				this._currentActor.startTpbCasting();
			}
			this._currentActor.setActionState("waiting");
		}
	}

	static cancelActorInput(..._args: any[]): any {
		if (this._currentActor) {
			this._currentActor.setActionState("undecided");
		}
	}

	static updateStart(..._args: any[]): any {
		if (this.isTpb()) {
			this._phase = "turn";
		} else {
			this.startInput();
		}
	}

	static startTurn(..._args: any[]): any {
		this._phase = "turn";
		$gameTroop.increaseTurn();
		$gameParty.requestMotionRefresh();
		if (!this.isTpb()) {
			this.makeActionOrders();
			this._logWindow.startTurn();
			this._inputting = false;
		}
	}

	static updateTurn(timeActive?: any, ..._args: any[]): any {
		$gameParty.requestMotionRefresh();
		if (this.isTpb() && timeActive) {
			this.updateTpb();
		}
		if (!this._subject) {
			this._subject = this.getNextSubject();
		}
		if (this._subject) {
			this.processTurn();
		} else if (!this.isTpb()) {
			this.endTurn();
		}
	}

	static updateTpb(..._args: any[]): any {
		$gameParty.updateTpb();
		$gameTroop.updateTpb();
		this.updateAllTpbBattlers();
		this.checkTpbTurnEnd();
	}

	static updateAllTpbBattlers(..._args: any[]): any {
		for (const battler of this.allBattleMembers()) {
			this.updateTpbBattler(battler);
		}
	}

	static updateTpbBattler(battler?: any, ..._args: any[]): any {
		if (battler.isTpbTurnEnd()) {
			battler.onTurnEnd();
			battler.startTpbTurn();
			this.displayBattlerStatus(battler, false);
		} else if (battler.isTpbReady()) {
			battler.startTpbAction();
			this._actionBattlers.push(battler);
		} else if (battler.isTpbTimeout()) {
			battler.onTpbTimeout();
			this.displayBattlerStatus(battler, true);
		}
	}

	static checkTpbTurnEnd(..._args: any[]): any {
		if ($gameTroop.isTpbTurnEnd()) {
			this.endTurn();
		}
	}

	static processTurn(..._args: any[]): any {
		const subject: any = this._subject;
		const action: any = subject.currentAction();
		if (action) {
			action.prepare();
			if (action.isValid()) {
				this.startAction();
			}
			subject.removeCurrentAction();
		} else {
			this.endAction();
			this._subject = null;
		}
	}

	static endBattlerActions(battler?: any, ..._args: any[]): any {
		battler.setActionState(this.isTpb() ? "undecided" : "done");
		battler.onAllActionsEnd();
		battler.clearTpbChargeTime();
		this.displayBattlerStatus(battler, true);
	}

	static endTurn(..._args: any[]): any {
		this._phase = "turnEnd";
		this._preemptive = false;
		this._surprise = false;
	}

	static updateTurnEnd(..._args: any[]): any {
		if (this.isTpb()) {
			this.startTurn();
		} else {
			this.endAllBattlersTurn();
			this._phase = "start";
		}
	}

	static endAllBattlersTurn(..._args: any[]): any {
		for (const battler of this.allBattleMembers()) {
			battler.onTurnEnd();
			this.displayBattlerStatus(battler, false);
		}
	}

	static displayBattlerStatus(battler?: any, current?: any, ..._args: any[]): any {
		this._logWindow.displayAutoAffectedStatus(battler);
		if (current) {
			this._logWindow.displayCurrentState(battler);
		}
		this._logWindow.displayRegeneration(battler);
	}

	static getNextSubject(..._args: any[]): any {
		for (;;) {
			const battler: any = this._actionBattlers.shift();
			if (!battler) {
				return null;
			}
			if (battler.isBattleMember() && battler.isAlive()) {
				return battler;
			}
		}
	}

	static allBattleMembers(..._args: any[]): any {
		return $gameParty.battleMembers().concat($gameTroop.members());
	}

	static makeActionOrders(..._args: any[]): any {
		const battlers: any = [];
		if (!this._surprise) {
			battlers.push(...$gameParty.battleMembers());
		}
		if (!this._preemptive) {
			battlers.push(...$gameTroop.members());
		}
		for (const battler of battlers) {
			battler.makeSpeed();
		}
		battlers.sort((a: any, b: any) => b.speed() - a.speed());
		this._actionBattlers = battlers;
	}

	static startAction(..._args: any[]): any {
		const subject: any = this._subject;
		const action: any = subject.currentAction();
		const targets: any = action.makeTargets();
		this._phase = "action";
		this._action = action;
		this._targets = targets;
		subject.cancelMotionRefresh();
		subject.useItem(action.item());
		this._action.applyGlobal();
		this._logWindow.startAction(subject, action, targets);
	}

	static updateAction(..._args: any[]): any {
		const target: any = this._targets.shift();
		if (target) {
			this.invokeAction(this._subject, target);
		} else {
			this.endAction();
		}
	}

	static endAction(..._args: any[]): any {
		this._logWindow.endAction(this._subject);
		this._phase = "turn";
		if (this._subject.numActions() === 0) {
			this.endBattlerActions(this._subject);
			this._subject = null;
		}
	}

	static invokeAction(subject?: any, target?: any, ..._args: any[]): any {
		this._logWindow.push("pushBaseLine");
		if (g.game.vars.random.generate() < this._action.itemCnt(target)) {
			this.invokeCounterAttack(subject, target);
		} else if (g.game.vars.random.generate() < this._action.itemMrf(target)) {
			this.invokeMagicReflection(subject, target);
		} else {
			this.invokeNormalAction(subject, target);
		}
		subject.setLastTarget(target);
		this._logWindow.push("popBaseLine");
	}

	static invokeNormalAction(subject?: any, target?: any, ..._args: any[]): any {
		const realTarget: any = this.applySubstitute(target);
		this._action.apply(realTarget);
		this._logWindow.displayActionResults(subject, realTarget);
	}

	static invokeCounterAttack(subject?: any, target?: any, ..._args: any[]): any {
		const action: any = new Game_Action(target);
		action.setAttack();
		action.apply(subject);
		this._logWindow.displayCounter(target);
		this._logWindow.displayActionResults(target, subject);
	}

	static invokeMagicReflection(subject?: any, target?: any, ..._args: any[]): any {
		this._action._reflectionTarget = target;
		this._logWindow.displayReflection(target);
		this._action.apply(subject);
		this._logWindow.displayActionResults(target, subject);
	}

	static applySubstitute(target?: any, ..._args: any[]): any {
		if (this.checkSubstitute(target)) {
			const substitute: any = target.friendsUnit().substituteBattler(target);
			if (substitute) {
				this._logWindow.displaySubstitute(substitute, target);
				return substitute;
			}
		}
		return target;
	}

	static checkSubstitute(target?: any, ..._args: any[]): any {
		return target.isDying() && !this._action.isCertainHit();
	}

	static isActionForced(..._args: any[]): any {
		return !!this._actionForcedBattler && !$gameParty.isAllDead() && !$gameTroop.isAllDead();
	}

	static forceAction(battler?: any, ..._args: any[]): any {
		if (battler.numActions() > 0) {
			this._actionForcedBattler = battler;
			Utils.remove(this._actionBattlers, battler);
		}
	}

	static processForcedAction(..._args: any[]): any {
		if (this._actionForcedBattler) {
			if (this._subject) {
				this.endBattlerActions(this._subject);
			}
			this._subject = this._actionForcedBattler;
			this._actionForcedBattler = null;
			this.startAction();
			this._subject.removeCurrentAction();
		}
	}

	static abort(..._args: any[]): any {
		this._phase = "aborting";
	}

	static checkBattleEnd(..._args: any[]): any {
		if (this._phase) {
			if ($gameParty.isEscaped()) {
				this.processPartyEscape();
				return true;
			} else if ($gameParty.isAllDead()) {
				this.processDefeat();
				return true;
			} else if ($gameTroop.isAllDead()) {
				this.processVictory();
				return true;
			}
		}
		return false;
	}

	static checkAbort(..._args: any[]): any {
		if (this.isAborting()) {
			this.processAbort();
			return true;
		}
		return false;
	}

	static processVictory(..._args: any[]): any {
		$gameParty.removeBattleStates();
		$gameParty.performVictory();
		this.playVictoryMe();
		this.replayBgmAndBgs();
		this.makeRewards();
		this.displayVictoryMessage();
		this.displayRewards();
		this.gainRewards();
		this.endBattle(0);
	}

	static processEscape(..._args: any[]): any {
		$gameParty.performEscape();
		SoundManager.playEscape();
		const success: any = this._preemptive || g.game.vars.random.generate() < this._escapeRatio;
		if (success) {
			this.onEscapeSuccess();
		} else {
			this.onEscapeFailure();
		}
		return success;
	}

	static onEscapeSuccess(..._args: any[]): any {
		this.displayEscapeSuccessMessage();
		this._escaped = true;
		this.processAbort();
	}

	static onEscapeFailure(..._args: any[]): any {
		$gameParty.onEscapeFailure();
		this.displayEscapeFailureMessage();
		this._escapeRatio += 0.1;
		if (!this.isTpb()) {
			this.startTurn();
		}
	}

	static processPartyEscape(..._args: any[]): any {
		this._escaped = true;
		this.processAbort();
	}

	static processAbort(..._args: any[]): any {
		$gameParty.removeBattleStates();
		this._logWindow.clear();
		this.replayBgmAndBgs();
		this.endBattle(1);
	}

	static processDefeat(..._args: any[]): any {
		this.displayDefeatMessage();
		this.playDefeatMe();
		if (this._canLose) {
			this.replayBgmAndBgs();
		} else {
			AudioManager.stopBgm();
		}
		this.endBattle(2);
	}

	static endBattle(result?: any, ..._args: any[]): any {
		this._phase = "battleEnd";
		this.cancelActorInput();
		this._inputting = false;
		if (this._eventCallback) {
			this._eventCallback(result);
		}
		if (result === 0) {
			$gameSystem.onBattleWin();
		} else if (this._escaped) {
			$gameSystem.onBattleEscape();
		}
		$gameTemp.clearCommonEventReservation();
	}

	static updateBattleEnd(..._args: any[]): any {
		if (this.isBattleTest()) {
			AudioManager.stopBgm();
			SceneManager.exit();
		} else if (!this._escaped && $gameParty.isAllDead()) {
			if (this._canLose) {
				$gameParty.reviveBattleMembers();
				SceneManager.pop();
			} else {
				SceneManager.goto(Scene_Gameover);
			}
		} else {
			SceneManager.pop();
		}
		this._phase = "";
	}

	static makeRewards(..._args: any[]): any {
		this._rewards = {
			gold: $gameTroop.goldTotal(),
			exp: $gameTroop.expTotal(),
			items: $gameTroop.makeDropItems()
		};
	}

	static displayVictoryMessage(..._args: any[]): any {
		$gameMessage.add(Utils.format(TextManager.victory, $gameParty.name()));
	}

	static displayDefeatMessage(..._args: any[]): any {
		$gameMessage.add(Utils.format(TextManager.defeat, $gameParty.name()));
	}

	static displayEscapeSuccessMessage(..._args: any[]): any {
		$gameMessage.add(Utils.format(TextManager.escapeStart, $gameParty.name()));
	}

	static displayEscapeFailureMessage(..._args: any[]): any {
		$gameMessage.add(Utils.format(TextManager.escapeStart, $gameParty.name()));
		$gameMessage.add("\\." + TextManager.escapeFailure);
	}

	static displayRewards(..._args: any[]): any {
		this.displayExp();
		this.displayGold();
		this.displayDropItems();
	}

	static displayExp(..._args: any[]): any {
		const exp: any = this._rewards.exp;
		if (exp > 0) {
			const text: any = Utils.format(TextManager.obtainExp, exp, TextManager.exp);
			$gameMessage.add("\\." + text);
		}
	}

	static displayGold(..._args: any[]): any {
		const gold: any = this._rewards.gold;
		if (gold > 0) {
			$gameMessage.add("\\." + Utils.format(TextManager.obtainGold, gold));
		}
	}

	static displayDropItems(..._args: any[]): any {
		const items: any = this._rewards.items;
		if (items.length > 0) {
			$gameMessage.newPage();
			for (const item of items) {
				$gameMessage.add(Utils.format(TextManager.obtainItem, item.name));
			}
		}
	}

	static gainRewards(..._args: any[]): any {
		this.gainExp();
		this.gainGold();
		this.gainDropItems();
	}

	static gainExp(..._args: any[]): any {
		const exp: any = this._rewards.exp;
		for (const actor of $gameParty.allMembers()) {
			actor.gainExp(exp);
		}
	}

	static gainGold(..._args: any[]): any {
		$gameParty.gainGold(this._rewards.gold);
	}

	static gainDropItems(..._args: any[]): any {
		const items: any = this._rewards.items;
		for (const item of items) {
			$gameParty.gainItem(item, 1);
		}
	}
}
