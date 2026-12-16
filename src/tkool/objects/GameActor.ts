// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { BattleManager } from "../managers/BattleManager";
import { DataManager } from "../managers/DataManager";
import {
	$dataActors,
	$gameParty,
	$dataStates,
	$gamePlayer,
	$dataSystem,
	$dataWeapons,
	$dataArmors,
	$gameTroop,
	$dataSkills,
	$dataClasses,
	$gameMessage,
	$gameSystem,
	$gameScreen
} from "../managers/globals";
import { $gameTemp } from "../managers/globals";
import { SoundManager } from "../managers/SoundManager";
import { TextManager } from "../managers/TextManager";
import { Game_Action } from "./GameAction";
import { Game_Battler } from "./GameBattler";
import { Game_BattlerBase } from "./GameBattlerBase";
import { Game_Item } from "./GameItem";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Actor extends Game_Battler {
	[key: string]: any;

	_actorId: number;

	_name: string;

	_nickname: string;

	_classId: number;

	_level: number;

	_characterName: string;

	_characterIndex: number;

	_faceName: string;

	_faceIndex: number;

	_battlerName: string;

	_exp: any;

	_skills: any[];

	_equips: any[];

	_actionInputIndex: number;

	_lastMenuSkill: Game_Item;

	_lastBattleSkill: Game_Item;

	_lastCommandSymbol: string;

	_profile: any;

	_stateSteps: any;

	constructor(actorId: number, ..._args: any[]) {
		super(actorId);
		if (Object.getPrototypeOf(this) === Game_Actor.prototype) {
			this.initialize(actorId);
		}
	}

	get level() {
		return this._level;
	}

	initialize(actorId?: any, ..._args: any[]): any {
		Game_Battler.prototype.initialize.call(this);
		this.setup(actorId);
	}

	initMembers(..._args: any[]): any {
		Game_Battler.prototype.initMembers.call(this);
		this._actorId = 0;
		this._name = "";
		this._nickname = "";
		this._classId = 0;
		this._level = 0;
		this._characterName = "";
		this._characterIndex = 0;
		this._faceName = "";
		this._faceIndex = 0;
		this._battlerName = "";
		this._exp = {};
		this._skills = [];
		this._equips = [];
		this._actionInputIndex = 0;
		this._lastMenuSkill = new Game_Item();
		this._lastBattleSkill = new Game_Item();
		this._lastCommandSymbol = "";
	}

	setup(actorId?: any, ..._args: any[]): any {
		const actor: any = $dataActors[actorId];
		this._actorId = actorId;
		this._name = actor.name;
		this._nickname = actor.nickname;
		this._profile = actor.profile;
		this._classId = actor.classId;
		this._level = actor.initialLevel;
		this.initImages();
		this.initExp();
		this.initSkills();
		this.initEquips(actor.equips);
		this.clearParamPlus();
		this.recoverAll();
	}

	actorId(..._args: any[]): any {
		return this._actorId;
	}

	actor(..._args: any[]): any {
		return $dataActors[this._actorId];
	}

	name(..._args: any[]): any {
		return this._name;
	}

	setName(name?: any, ..._args: any[]): any {
		this._name = name;
	}

	nickname(..._args: any[]): any {
		return this._nickname;
	}

	setNickname(nickname?: any, ..._args: any[]): any {
		this._nickname = nickname;
	}

	profile(..._args: any[]): any {
		return this._profile;
	}

	setProfile(profile?: any, ..._args: any[]): any {
		this._profile = profile;
	}

	characterName(..._args: any[]): any {
		return this._characterName;
	}

	characterIndex(..._args: any[]): any {
		return this._characterIndex;
	}

	faceName(..._args: any[]): any {
		return this._faceName;
	}

	faceIndex(..._args: any[]): any {
		return this._faceIndex;
	}

	battlerName(..._args: any[]): any {
		return this._battlerName;
	}

	clearStates(..._args: any[]): any {
		Game_Battler.prototype.clearStates.call(this);
		this._stateSteps = {};
	}

	eraseState(stateId?: any, ..._args: any[]): any {
		Game_Battler.prototype.eraseState.call(this, stateId);
		delete this._stateSteps[stateId];
	}

	resetStateCounts(stateId?: any, ..._args: any[]): any {
		Game_Battler.prototype.resetStateCounts.call(this, stateId);
		this._stateSteps[stateId] = $dataStates[stateId].stepsToRemove;
	}

	initImages(..._args: any[]): any {
		const actor: any = this.actor();
		this._characterName = actor.characterName;
		this._characterIndex = actor.characterIndex;
		this._faceName = actor.faceName;
		this._faceIndex = actor.faceIndex;
		this._battlerName = actor.battlerName;
	}

	expForLevel(level?: any, ..._args: any[]): any {
		const c: any = this.currentClass();
		const basis: any = c.expParams[0];
		const extra: any = c.expParams[1];
		const accA: any = c.expParams[2];
		const accB: any = c.expParams[3];
		return Math.round(
			(basis * Math.pow(level - 1, 0.9 + accA / 250) * level * (level + 1)) / (6 + Math.pow(level, 2) / 50 / accB) +
				(level - 1) * extra
		);
	}

	initExp(..._args: any[]): any {
		this._exp[this._classId] = this.currentLevelExp();
	}

	currentExp(..._args: any[]): any {
		return this._exp[this._classId];
	}

	currentLevelExp(..._args: any[]): any {
		return this.expForLevel(this._level);
	}

	nextLevelExp(..._args: any[]): any {
		return this.expForLevel(this._level + 1);
	}

	nextRequiredExp(..._args: any[]): any {
		return this.nextLevelExp() - this.currentExp();
	}

	maxLevel(..._args: any[]): any {
		return this.actor().maxLevel;
	}

	isMaxLevel(..._args: any[]): any {
		return this._level >= this.maxLevel();
	}

	initSkills(..._args: any[]): any {
		this._skills = [];
		for (const learning of this.currentClass().learnings) {
			if (learning.level <= this._level) {
				this.learnSkill(learning.skillId);
			}
		}
	}

	initEquips(equips?: any, ..._args: any[]): any {
		const slots: any = this.equipSlots();
		const maxSlots: any = slots.length;
		this._equips = [];
		for (let i: any = 0; i < maxSlots; i++) {
			this._equips[i] = new Game_Item();
		}
		for (let j: any = 0; j < equips.length; j++) {
			if (j < maxSlots) {
				this._equips[j].setEquip(slots[j] === 1, equips[j]);
			}
		}
		this.releaseUnequippableItems(true);
		this.refresh();
	}

	equipSlots(..._args: any[]): any {
		const slots: any = [];
		for (let i: any = 1; i < $dataSystem.equipTypes.length; i++) {
			slots.push(i);
		}
		if (slots.length >= 2 && this.isDualWield()) {
			slots[1] = 1;
		}
		return slots;
	}

	equips(..._args: any[]): any {
		return this._equips.map((item: any) => item.object());
	}

	weapons(..._args: any[]): any {
		return this.equips().filter((item: any) => item && DataManager.isWeapon(item));
	}

	armors(..._args: any[]): any {
		return this.equips().filter((item: any) => item && DataManager.isArmor(item));
	}

	hasWeapon(weapon?: any, ..._args: any[]): any {
		return this.weapons().includes(weapon);
	}

	hasArmor(armor?: any, ..._args: any[]): any {
		return this.armors().includes(armor);
	}

	isEquipChangeOk(slotId?: any, ..._args: any[]): any {
		return !this.isEquipTypeLocked(this.equipSlots()[slotId]) && !this.isEquipTypeSealed(this.equipSlots()[slotId]);
	}

	changeEquip(slotId?: any, item?: any, ..._args: any[]): any {
		if (this.tradeItemWithParty(item, this.equips()[slotId]) && (!item || this.equipSlots()[slotId] === item.etypeId)) {
			this._equips[slotId].setObject(item);
			this.refresh();
		}
	}

	forceChangeEquip(slotId?: any, item?: any, ..._args: any[]): any {
		this._equips[slotId].setObject(item);
		this.releaseUnequippableItems(true);
		this.refresh();
	}

	tradeItemWithParty(newItem?: any, oldItem?: any, ..._args: any[]): any {
		if (newItem && !$gameParty.hasItem(newItem)) {
			return false;
		} else {
			$gameParty.gainItem(oldItem, 1);
			$gameParty.loseItem(newItem, 1);
			return true;
		}
	}

	changeEquipById(etypeId?: any, itemId?: any, ..._args: any[]): any {
		const slotId: any = etypeId - 1;
		if (this.equipSlots()[slotId] === 1) {
			this.changeEquip(slotId, $dataWeapons[itemId]);
		} else {
			this.changeEquip(slotId, $dataArmors[itemId]);
		}
	}

	isEquipped(item?: any, ..._args: any[]): any {
		return this.equips().includes(item);
	}

	discardEquip(item?: any, ..._args: any[]): any {
		const slotId: any = this.equips().indexOf(item);
		if (slotId >= 0) {
			this._equips[slotId].setObject(null);
		}
	}

	releaseUnequippableItems(forcing?: any, ..._args: any[]): any {
		for (;;) {
			const slots: any = this.equipSlots();
			const equips: any = this.equips();
			let changed: any = false;
			for (let i: any = 0; i < equips.length; i++) {
				const item: any = equips[i];
				if (item && (!this.canEquip(item) || item.etypeId !== slots[i])) {
					if (!forcing) {
						this.tradeItemWithParty(null, item);
					}
					this._equips[i].setObject(null);
					changed = true;
				}
			}
			if (!changed) {
				break;
			}
		}
	}

	clearEquipments(..._args: any[]): any {
		const maxSlots: any = this.equipSlots().length;
		for (let i: any = 0; i < maxSlots; i++) {
			if (this.isEquipChangeOk(i)) {
				this.changeEquip(i, null);
			}
		}
	}

	optimizeEquipments(..._args: any[]): any {
		const maxSlots: any = this.equipSlots().length;
		this.clearEquipments();
		for (let i: any = 0; i < maxSlots; i++) {
			if (this.isEquipChangeOk(i)) {
				this.changeEquip(i, this.bestEquipItem(i));
			}
		}
	}

	bestEquipItem(slotId?: any, ..._args: any[]): any {
		const etypeId: any = this.equipSlots()[slotId];
		const items: any = $gameParty.equipItems().filter((item: any) => item.etypeId === etypeId && this.canEquip(item));
		let bestItem: any = null;
		let bestPerformance: any = -1000;
		for (let i: any = 0; i < items.length; i++) {
			const performance: any = this.calcEquipItemPerformance(items[i]);
			if (performance > bestPerformance) {
				bestPerformance = performance;
				bestItem = items[i];
			}
		}
		return bestItem;
	}

	calcEquipItemPerformance(item?: any, ..._args: any[]): any {
		return item.params.reduce((a: any, b: any) => a + b);
	}

	isSkillWtypeOk(skill?: any, ..._args: any[]): any {
		const wtypeId1: any = skill.requiredWtypeId1;
		const wtypeId2: any = skill.requiredWtypeId2;
		if (
			(wtypeId1 === 0 && wtypeId2 === 0) ||
			(wtypeId1 > 0 && this.isWtypeEquipped(wtypeId1)) ||
			(wtypeId2 > 0 && this.isWtypeEquipped(wtypeId2))
		) {
			return true;
		} else {
			return false;
		}
	}

	isWtypeEquipped(wtypeId?: any, ..._args: any[]): any {
		return this.weapons().some((weapon: any) => weapon.wtypeId === wtypeId);
	}

	refresh(..._args: any[]): any {
		this.releaseUnequippableItems(false);
		Game_Battler.prototype.refresh.call(this);
	}

	hide(..._args: any[]): any {
		Game_Battler.prototype.hide.call(this);
		$gameTemp.requestBattleRefresh();
	}

	isActor(..._args: any[]): any {
		return true;
	}

	friendsUnit(..._args: any[]): any {
		return $gameParty;
	}

	opponentsUnit(..._args: any[]): any {
		return $gameTroop;
	}

	index(..._args: any[]): any {
		return $gameParty.members().indexOf(this);
	}

	isBattleMember(..._args: any[]): any {
		return $gameParty.battleMembers().includes(this);
	}

	isFormationChangeOk(..._args: any[]): any {
		return true;
	}

	currentClass(..._args: any[]): any {
		return $dataClasses[this._classId];
	}

	isClass(gameClass?: any, ..._args: any[]): any {
		return gameClass && this._classId === gameClass.id;
	}

	skillTypes(..._args: any[]): any {
		const skillTypes: any = this.addedSkillTypes().sort((a: any, b: any) => a - b);
		return skillTypes.filter((x: any, i: any, self: any) => self.indexOf(x) === i);
	}

	skills(..._args: any[]): any {
		const list: any = [];
		for (const id of this._skills.concat(this.addedSkills())) {
			if (!list.includes($dataSkills[id])) {
				list.push($dataSkills[id]);
			}
		}
		return list;
	}

	usableSkills(..._args: any[]): any {
		return this.skills().filter((skill: any) => this.canUse(skill));
	}

	traitObjects(..._args: any[]): any {
		const objects: any = Game_Battler.prototype.traitObjects.call(this);
		objects.push(this.actor(), this.currentClass());
		for (const item of this.equips()) {
			if (item) {
				objects.push(item);
			}
		}
		return objects;
	}

	attackElements(..._args: any[]): any {
		const set: any = Game_Battler.prototype.attackElements.call(this);
		if (this.hasNoWeapons() && !set.includes(this.bareHandsElementId())) {
			set.push(this.bareHandsElementId());
		}
		return set;
	}

	hasNoWeapons(..._args: any[]): any {
		return this.weapons().length === 0;
	}

	bareHandsElementId(..._args: any[]): any {
		return 1;
	}

	paramBase(paramId?: any, ..._args: any[]): any {
		return this.currentClass().params[paramId][this._level];
	}

	paramPlus(paramId?: any, ..._args: any[]): any {
		let value: any = Game_Battler.prototype.paramPlus.call(this, paramId);
		for (const item of this.equips()) {
			if (item) {
				value += item.params[paramId];
			}
		}
		return value;
	}

	attackAnimationId1(..._args: any[]): any {
		if (this.hasNoWeapons()) {
			return this.bareHandsAnimationId();
		} else {
			const weapons: any = this.weapons();
			return weapons[0] ? weapons[0].animationId : 0;
		}
	}

	attackAnimationId2(..._args: any[]): any {
		const weapons: any = this.weapons();
		return weapons[1] ? weapons[1].animationId : 0;
	}

	bareHandsAnimationId(..._args: any[]): any {
		return 1;
	}

	changeExp(exp?: any, show?: any, ..._args: any[]): any {
		this._exp[this._classId] = Math.max(exp, 0);
		const lastLevel: any = this._level;
		const lastSkills: any = this.skills();
		while (!this.isMaxLevel() && this.currentExp() >= this.nextLevelExp()) {
			this.levelUp();
		}
		while (this.currentExp() < this.currentLevelExp()) {
			this.levelDown();
		}
		if (show && this._level > lastLevel) {
			this.displayLevelUp(this.findNewSkills(lastSkills));
		}
		this.refresh();
	}

	levelUp(..._args: any[]): any {
		this._level++;
		for (const learning of this.currentClass().learnings) {
			if (learning.level === this._level) {
				this.learnSkill(learning.skillId);
			}
		}
	}

	levelDown(..._args: any[]): any {
		this._level--;
	}

	findNewSkills(lastSkills?: any, ..._args: any[]): any {
		const newSkills: any = this.skills();
		for (const lastSkill of lastSkills) {
			Utils.remove(newSkills, lastSkill);
		}
		return newSkills;
	}

	displayLevelUp(newSkills?: any, ..._args: any[]): any {
		const text: any = Utils.format(TextManager.levelUp, this._name, TextManager.level, this._level);
		$gameMessage.newPage();
		$gameMessage.add(text);
		for (const skill of newSkills) {
			$gameMessage.add(Utils.format(TextManager.obtainSkill, skill.name));
		}
	}

	gainExp(exp?: any, ..._args: any[]): any {
		const newExp: any = this.currentExp() + Math.round(exp * this.finalExpRate());
		this.changeExp(newExp, this.shouldDisplayLevelUp());
	}

	finalExpRate(..._args: any[]): any {
		return this.exr * (this.isBattleMember() ? 1 : this.benchMembersExpRate());
	}

	benchMembersExpRate(..._args: any[]): any {
		return $dataSystem.optExtraExp ? 1 : 0;
	}

	shouldDisplayLevelUp(..._args: any[]): any {
		return true;
	}

	changeLevel(level?: any, show?: any, ..._args: any[]): any {
		level = Utils.clamp(level, 1, this.maxLevel());
		this.changeExp(this.expForLevel(level), show);
	}

	learnSkill(skillId?: any, ..._args: any[]): any {
		if (!this.isLearnedSkill(skillId)) {
			this._skills.push(skillId);
			this._skills.sort((a: any, b: any) => a - b);
		}
	}

	forgetSkill(skillId?: any, ..._args: any[]): any {
		Utils.remove(this._skills, skillId);
	}

	isLearnedSkill(skillId?: any, ..._args: any[]): any {
		return this._skills.includes(skillId);
	}

	hasSkill(skillId?: any, ..._args: any[]): any {
		return this.skills().includes($dataSkills[skillId]);
	}

	changeClass(classId?: any, keepExp?: any, ..._args: any[]): any {
		if (keepExp) {
			this._exp[classId] = this.currentExp();
		}
		this._classId = classId;
		this._level = 0;
		this.changeExp(this._exp[this._classId] || 0, false);
		this.refresh();
	}

	setCharacterImage(characterName?: any, characterIndex?: any, ..._args: any[]): any {
		this._characterName = characterName;
		this._characterIndex = characterIndex;
	}

	setFaceImage(faceName?: any, faceIndex?: any, ..._args: any[]): any {
		this._faceName = faceName;
		this._faceIndex = faceIndex;
		$gameTemp.requestBattleRefresh();
	}

	setBattlerImage(battlerName?: any, ..._args: any[]): any {
		this._battlerName = battlerName;
	}

	isSpriteVisible(..._args: any[]): any {
		return $gameSystem.isSideView();
	}

	performActionStart(action?: any, ..._args: any[]): any {
		Game_Battler.prototype.performActionStart.call(this, action);
	}

	performAction(action?: any, ..._args: any[]): any {
		Game_Battler.prototype.performAction.call(this, action);
		if (action.isAttack()) {
			this.performAttack();
		} else if (action.isGuard()) {
			this.requestMotion("guard");
		} else if (action.isMagicSkill()) {
			this.requestMotion("spell");
		} else if (action.isSkill()) {
			this.requestMotion("skill");
		} else if (action.isItem()) {
			this.requestMotion("item");
		}
	}

	performActionEnd(..._args: any[]): any {
		Game_Battler.prototype.performActionEnd.call(this);
	}

	performAttack(..._args: any[]): any {
		const weapons: any = this.weapons();
		const wtypeId: any = weapons[0] ? weapons[0].wtypeId : 0;
		const attackMotion: any = $dataSystem.attackMotions[wtypeId];
		if (attackMotion) {
			if (attackMotion.type === 0) {
				this.requestMotion("thrust");
			} else if (attackMotion.type === 1) {
				this.requestMotion("swing");
			} else if (attackMotion.type === 2) {
				this.requestMotion("missile");
			}
			this.startWeaponAnimation(attackMotion.weaponImageId);
		}
	}

	performDamage(..._args: any[]): any {
		Game_Battler.prototype.performDamage.call(this);
		if (this.isSpriteVisible()) {
			this.requestMotion("damage");
		} else {
			$gameScreen.startShake(5, 5, 10);
		}
		SoundManager.playActorDamage();
	}

	performEvasion(..._args: any[]): any {
		Game_Battler.prototype.performEvasion.call(this);
		this.requestMotion("evade");
	}

	performMagicEvasion(..._args: any[]): any {
		Game_Battler.prototype.performMagicEvasion.call(this);
		this.requestMotion("evade");
	}

	performCounter(..._args: any[]): any {
		Game_Battler.prototype.performCounter.call(this);
		this.performAttack();
	}

	performCollapse(..._args: any[]): any {
		Game_Battler.prototype.performCollapse.call(this);
		if ($gameParty.inBattle()) {
			SoundManager.playActorCollapse();
		}
	}

	performVictory(..._args: any[]): any {
		this.setActionState("done");
		if (this.canMove()) {
			this.requestMotion("victory");
		}
	}

	performEscape(..._args: any[]): any {
		if (this.canMove()) {
			this.requestMotion("escape");
		}
	}

	makeActionList(..._args: any[]): any {
		const list: any = [];
		const attackAction: any = new Game_Action(this);
		attackAction.setAttack();
		list.push(attackAction);
		for (const skill of this.usableSkills()) {
			const skillAction: any = new Game_Action(this);
			skillAction.setSkill(skill.id);
			list.push(skillAction);
		}
		return list;
	}

	makeAutoBattleActions(..._args: any[]): any {
		for (let i: any = 0; i < this.numActions(); i++) {
			const list: any = this.makeActionList();
			let maxValue: any = -Number.MAX_VALUE;
			for (const action of list) {
				const value: any = action.evaluate();
				if (value > maxValue) {
					maxValue = value;
					this.setAction(i, action);
				}
			}
		}
		this.setActionState("waiting");
	}

	makeConfusionActions(..._args: any[]): any {
		for (let i: any = 0; i < this.numActions(); i++) {
			this.action(i).setConfusion();
		}
		this.setActionState("waiting");
	}

	makeActions(..._args: any[]): any {
		Game_Battler.prototype.makeActions.call(this);
		if (this.numActions() > 0) {
			this.setActionState("undecided");
		} else {
			this.setActionState("waiting");
		}
		if (this.isAutoBattle()) {
			this.makeAutoBattleActions();
		} else if (this.isConfused()) {
			this.makeConfusionActions();
		}
	}

	onPlayerWalk(..._args: any[]): any {
		this.clearResult();
		this.checkFloorEffect();
		if ($gamePlayer.isNormal()) {
			this.turnEndOnMap();
			for (const state of this.states()) {
				this.updateStateSteps(state);
			}
			this.showAddedStates();
			this.showRemovedStates();
		}
	}

	updateStateSteps(state?: any, ..._args: any[]): any {
		if (state.removeByWalking) {
			if (this._stateSteps[state.id] > 0) {
				if (--this._stateSteps[state.id] === 0) {
					this.removeState(state.id);
				}
			}
		}
	}

	showAddedStates(..._args: any[]): any {
		for (const state of this.result().addedStateObjects()) {
			if (state.message1) {
				$gameMessage.add(Utils.format(state.message1, this._name));
			}
		}
	}

	showRemovedStates(..._args: any[]): any {
		for (const state of this.result().removedStateObjects()) {
			if (state.message4) {
				$gameMessage.add(Utils.format(state.message4, this._name));
			}
		}
	}

	stepsForTurn(..._args: any[]): any {
		return 20;
	}

	turnEndOnMap(..._args: any[]): any {
		if ($gameParty.steps() % this.stepsForTurn() === 0) {
			this.onTurnEnd();
			if (this.result().hpDamage > 0) {
				this.performMapDamage();
			}
		}
	}

	checkFloorEffect(..._args: any[]): any {
		if ($gamePlayer.isOnDamageFloor()) {
			this.executeFloorDamage();
		}
	}

	executeFloorDamage(..._args: any[]): any {
		const floorDamage: any = Math.floor(this.basicFloorDamage() * this.fdr);
		const realDamage: any = Math.min(floorDamage, this.maxFloorDamage());
		this.gainHp(-realDamage);
		if (realDamage > 0) {
			this.performMapDamage();
		}
	}

	basicFloorDamage(..._args: any[]): any {
		return 10;
	}

	maxFloorDamage(..._args: any[]): any {
		return $dataSystem.optFloorDeath ? this.hp : Math.max(this.hp - 1, 0);
	}

	performMapDamage(..._args: any[]): any {
		if (!$gameParty.inBattle()) {
			$gameScreen.startFlashForDamage();
		}
	}

	clearActions(..._args: any[]): any {
		Game_Battler.prototype.clearActions.call(this);
		this._actionInputIndex = 0;
	}

	inputtingAction(..._args: any[]): any {
		return this.action(this._actionInputIndex);
	}

	selectNextCommand(..._args: any[]): any {
		if (this._actionInputIndex < this.numActions() - 1) {
			this._actionInputIndex++;
			return true;
		} else {
			return false;
		}
	}

	selectPreviousCommand(..._args: any[]): any {
		if (this._actionInputIndex > 0) {
			this._actionInputIndex--;
			return true;
		} else {
			return false;
		}
	}

	lastSkill(..._args: any[]): any {
		if ($gameParty.inBattle()) {
			return this.lastBattleSkill();
		} else {
			return this.lastMenuSkill();
		}
	}

	lastMenuSkill(..._args: any[]): any {
		return this._lastMenuSkill.object();
	}

	setLastMenuSkill(skill?: any, ..._args: any[]): any {
		this._lastMenuSkill.setObject(skill);
	}

	lastBattleSkill(..._args: any[]): any {
		return this._lastBattleSkill.object();
	}

	setLastBattleSkill(skill?: any, ..._args: any[]): any {
		this._lastBattleSkill.setObject(skill);
	}

	lastCommandSymbol(..._args: any[]): any {
		return this._lastCommandSymbol;
	}

	setLastCommandSymbol(symbol?: any, ..._args: any[]): any {
		this._lastCommandSymbol = symbol;
	}

	testEscape(item?: any, ..._args: any[]): any {
		return item.effects.some((effect: any) => effect && effect.code === Game_Action.EFFECT_SPECIAL);
	}

	meetsUsableItemConditions(item?: any, ..._args: any[]): any {
		if ($gameParty.inBattle()) {
			if (!BattleManager.canEscape() && this.testEscape(item)) {
				return false;
			}
		}
		return Game_BattlerBase.prototype.meetsUsableItemConditions.call(this, item);
	}

	onEscapeFailure(..._args: any[]): any {
		if (BattleManager.isTpb()) {
			this.applyTpbPenalty();
		}
		this.clearActions();
		this.requestMotionRefresh();
	}
}

Object.defineProperty(Game_Actor.prototype, "level", {
	get: function () {
		return this._level;
	},
	configurable: true
});
