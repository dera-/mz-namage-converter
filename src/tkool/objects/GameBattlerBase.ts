// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { DataManager } from "../managers/DataManager";
import { $dataStates, $gameParty, $dataSkills } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_BattlerBase {
	static TRAIT_ELEMENT_RATE: number = 11;

	static TRAIT_DEBUFF_RATE: number = 12;

	static TRAIT_STATE_RATE: number = 13;

	static TRAIT_STATE_RESIST: number = 14;

	static TRAIT_PARAM: number = 21;

	static TRAIT_XPARAM: number = 22;

	static TRAIT_SPARAM: number = 23;

	static TRAIT_ATTACK_ELEMENT: number = 31;

	static TRAIT_ATTACK_STATE: number = 32;

	static TRAIT_ATTACK_SPEED: number = 33;

	static TRAIT_ATTACK_TIMES: number = 34;

	static TRAIT_STYPE_ADD: number = 41;

	static TRAIT_STYPE_SEAL: number = 42;

	static TRAIT_SKILL_ADD: number = 43;

	static TRAIT_SKILL_SEAL: number = 44;

	static TRAIT_EQUIP_WTYPE: number = 51;

	static TRAIT_EQUIP_ATYPE: number = 52;

	static TRAIT_EQUIP_LOCK: number = 53;

	static TRAIT_EQUIP_SEAL: number = 54;

	static TRAIT_SLOT_TYPE: number = 55;

	static TRAIT_ACTION_PLUS: number = 61;

	static TRAIT_SPECIAL_FLAG: number = 62;

	static TRAIT_COLLAPSE_TYPE: number = 63;

	static TRAIT_PARTY_ABILITY: number = 64;

	static FLAG_ID_AUTO_BATTLE: number = 0;

	static FLAG_ID_GUARD: number = 1;

	static FLAG_ID_SUBSTITUTE: number = 2;

	static FLAG_ID_PRESERVE_TP: number = 3;

	static ICON_BUFF_START: number = 32;

	static ICON_DEBUFF_START: number = 48;

	static TRAIT_ATTACK_SKILL: any;

	[key: string]: any;

	_hp: number;

	_mp: number;

	_tp: number;

	_hidden: boolean;

	_paramPlus: number[];

	_states: any[];

	_stateTurns: any;

	_buffs: number[];

	_buffTurns: number[];

	constructor(...args: any[]) {
		if (Object.getPrototypeOf(this) === Game_BattlerBase.prototype) {
			this.initialize(args);
		}
	}

	get hp() {
		return this._hp;
	}

	get mp() {
		return this._mp;
	}

	get tp() {
		return this._tp;
	}

	get mhp() {
		return this.param(0);
	}

	get mmp() {
		return this.param(1);
	}

	get atk() {
		return this.param(2);
	}

	get def() {
		return this.param(3);
	}

	get mat() {
		return this.param(4);
	}

	get mdf() {
		return this.param(5);
	}

	get agi() {
		return this.param(6);
	}

	get luk() {
		return this.param(7);
	}

	get hit() {
		return this.xparam(0);
	}

	get eva() {
		return this.xparam(1);
	}

	get cri() {
		return this.xparam(2);
	}

	get cev() {
		return this.xparam(3);
	}

	get mev() {
		return this.xparam(4);
	}

	get mrf() {
		return this.xparam(5);
	}

	get cnt() {
		return this.xparam(6);
	}

	get hrg() {
		return this.xparam(7);
	}

	get mrg() {
		return this.xparam(8);
	}

	get trg() {
		return this.xparam(9);
	}

	get tgr() {
		return this.sparam(0);
	}

	get grd() {
		return this.sparam(1);
	}

	get rec() {
		return this.sparam(2);
	}

	get pha() {
		return this.sparam(3);
	}

	get mcr() {
		return this.sparam(4);
	}

	get tcr() {
		return this.sparam(5);
	}

	get pdr() {
		return this.sparam(6);
	}

	get mdr() {
		return this.sparam(7);
	}

	get fdr() {
		return this.sparam(8);
	}

	get exr() {
		return this.sparam(9);
	}

	initialize(..._args: any[]): any {
		this.initMembers();
	}

	initMembers(..._args: any[]): any {
		this._hp = 1;
		this._mp = 0;
		this._tp = 0;
		this._hidden = false;
		this.clearParamPlus();
		this.clearStates();
		this.clearBuffs();
	}

	clearParamPlus(..._args: any[]): any {
		this._paramPlus = [0, 0, 0, 0, 0, 0, 0, 0];
	}

	clearStates(..._args: any[]): any {
		this._states = [];
		this._stateTurns = {};
	}

	eraseState(stateId?: any, ..._args: any[]): any {
		Utils.remove(this._states, stateId);
		delete this._stateTurns[stateId];
	}

	isStateAffected(stateId?: any, ..._args: any[]): any {
		return this._states.includes(stateId);
	}

	isDeathStateAffected(..._args: any[]): any {
		return this.isStateAffected(this.deathStateId());
	}

	deathStateId(..._args: any[]): any {
		return 1;
	}

	resetStateCounts(stateId?: any, ..._args: any[]): any {
		const state: any = $dataStates[stateId];
		const variance: any = 1 + Math.max(state.maxTurns - state.minTurns, 0);
		this._stateTurns[stateId] = state.minTurns + Utils.randomInt(variance);
	}

	isStateExpired(stateId?: any, ..._args: any[]): any {
		return this._stateTurns[stateId] === 0;
	}

	updateStateTurns(..._args: any[]): any {
		for (const stateId of this._states) {
			if (this._stateTurns[stateId] > 0) {
				this._stateTurns[stateId]--;
			}
		}
	}

	clearBuffs(..._args: any[]): any {
		this._buffs = [0, 0, 0, 0, 0, 0, 0, 0];
		this._buffTurns = [0, 0, 0, 0, 0, 0, 0, 0];
	}

	eraseBuff(paramId?: any, ..._args: any[]): any {
		this._buffs[paramId] = 0;
		this._buffTurns[paramId] = 0;
	}

	buffLength(..._args: any[]): any {
		return this._buffs.length;
	}

	buff(paramId?: any, ..._args: any[]): any {
		return this._buffs[paramId];
	}

	isBuffAffected(paramId?: any, ..._args: any[]): any {
		return this._buffs[paramId] > 0;
	}

	isDebuffAffected(paramId?: any, ..._args: any[]): any {
		return this._buffs[paramId] < 0;
	}

	isBuffOrDebuffAffected(paramId?: any, ..._args: any[]): any {
		return this._buffs[paramId] !== 0;
	}

	isMaxBuffAffected(paramId?: any, ..._args: any[]): any {
		return this._buffs[paramId] === 2;
	}

	isMaxDebuffAffected(paramId?: any, ..._args: any[]): any {
		return this._buffs[paramId] === -2;
	}

	increaseBuff(paramId?: any, ..._args: any[]): any {
		if (!this.isMaxBuffAffected(paramId)) {
			this._buffs[paramId]++;
		}
	}

	decreaseBuff(paramId?: any, ..._args: any[]): any {
		if (!this.isMaxDebuffAffected(paramId)) {
			this._buffs[paramId]--;
		}
	}

	overwriteBuffTurns(paramId?: any, turns?: any, ..._args: any[]): any {
		if (this._buffTurns[paramId] < turns) {
			this._buffTurns[paramId] = turns;
		}
	}

	isBuffExpired(paramId?: any, ..._args: any[]): any {
		return this._buffTurns[paramId] === 0;
	}

	updateBuffTurns(..._args: any[]): any {
		for (let i: any = 0; i < this._buffTurns.length; i++) {
			if (this._buffTurns[i] > 0) {
				this._buffTurns[i]--;
			}
		}
	}

	die(..._args: any[]): any {
		this._hp = 0;
		this.clearStates();
		this.clearBuffs();
	}

	revive(..._args: any[]): any {
		if (this._hp === 0) {
			this._hp = 1;
		}
	}

	states(..._args: any[]): any {
		return this._states.map((id: any) => $dataStates[id]);
	}

	stateIcons(..._args: any[]): any {
		return this.states()
			.map((state: any) => state.iconIndex)
			.filter((iconIndex: any) => iconIndex > 0);
	}

	buffIcons(..._args: any[]): any {
		const icons: any = [];
		for (let i: any = 0; i < this._buffs.length; i++) {
			if (this._buffs[i] !== 0) {
				icons.push(this.buffIconIndex(this._buffs[i], i));
			}
		}
		return icons;
	}

	buffIconIndex(buffLevel?: any, paramId?: any, ..._args: any[]): any {
		if (buffLevel > 0) {
			return Game_BattlerBase.ICON_BUFF_START + (buffLevel - 1) * 8 + paramId;
		} else if (buffLevel < 0) {
			return Game_BattlerBase.ICON_DEBUFF_START + (-buffLevel - 1) * 8 + paramId;
		} else {
			return 0;
		}
	}

	allIcons(..._args: any[]): any {
		return this.stateIcons().concat(this.buffIcons());
	}

	traitObjects(..._args: any[]): any {
		// Returns an array of the all objects having traits. States only here.
		return this.states();
	}

	allTraits(..._args: any[]): any {
		return this.traitObjects().reduce((r: any, obj: any) => r.concat(obj.traits), []);
	}

	traits(code?: any, ..._args: any[]): any {
		return this.allTraits().filter((trait: any) => trait.code === code);
	}

	traitsWithId(code?: any, id?: any, ..._args: any[]): any {
		return this.allTraits().filter((trait: any) => trait.code === code && trait.dataId === id);
	}

	traitsPi(code?: any, id?: any, ..._args: any[]): any {
		return this.traitsWithId(code, id).reduce((r: any, trait: any) => r * trait.value, 1);
	}

	traitsSum(code?: any, id?: any, ..._args: any[]): any {
		return this.traitsWithId(code, id).reduce((r: any, trait: any) => r + trait.value, 0);
	}

	traitsSumAll(code?: any, ..._args: any[]): any {
		return this.traits(code).reduce((r: any, trait: any) => r + trait.value, 0);
	}

	traitsSet(code?: any, ..._args: any[]): any {
		return this.traits(code).reduce((r: any, trait: any) => r.concat(trait.dataId), []);
	}

	paramBase(..._args: any[]): any {
		return 0;
	}

	paramPlus(paramId?: any, ..._args: any[]): any {
		return this._paramPlus[paramId];
	}

	paramBasePlus(paramId?: any, ..._args: any[]): any {
		return Math.max(0, this.paramBase(paramId) + this.paramPlus(paramId));
	}

	paramMin(paramId?: any, ..._args: any[]): any {
		if (paramId === 0) {
			return 1; // MHP
		} else {
			return 0;
		}
	}

	paramMax(..._args: any[]): any {
		return Infinity;
	}

	paramRate(paramId?: any, ..._args: any[]): any {
		return this.traitsPi(Game_BattlerBase.TRAIT_PARAM, paramId);
	}

	paramBuffRate(paramId?: any, ..._args: any[]): any {
		return this._buffs[paramId] * 0.25 + 1.0;
	}

	param(paramId?: any, ..._args: any[]): any {
		const value: any = this.paramBasePlus(paramId) * this.paramRate(paramId) * this.paramBuffRate(paramId);
		const maxValue: any = this.paramMax(paramId);
		const minValue: any = this.paramMin(paramId);
		return Math.round(Utils.clamp(value, minValue, maxValue));
	}

	xparam(xparamId?: any, ..._args: any[]): any {
		return this.traitsSum(Game_BattlerBase.TRAIT_XPARAM, xparamId);
	}

	sparam(sparamId?: any, ..._args: any[]): any {
		return this.traitsPi(Game_BattlerBase.TRAIT_SPARAM, sparamId);
	}

	elementRate(elementId?: any, ..._args: any[]): any {
		return this.traitsPi(Game_BattlerBase.TRAIT_ELEMENT_RATE, elementId);
	}

	debuffRate(paramId?: any, ..._args: any[]): any {
		return this.traitsPi(Game_BattlerBase.TRAIT_DEBUFF_RATE, paramId);
	}

	stateRate(stateId?: any, ..._args: any[]): any {
		return this.traitsPi(Game_BattlerBase.TRAIT_STATE_RATE, stateId);
	}

	stateResistSet(..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_STATE_RESIST);
	}

	isStateResist(stateId?: any, ..._args: any[]): any {
		return this.stateResistSet().includes(stateId);
	}

	attackElements(..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_ATTACK_ELEMENT);
	}

	attackStates(..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_ATTACK_STATE);
	}

	attackStatesRate(stateId?: any, ..._args: any[]): any {
		return this.traitsSum(Game_BattlerBase.TRAIT_ATTACK_STATE, stateId);
	}

	attackSpeed(..._args: any[]): any {
		return this.traitsSumAll(Game_BattlerBase.TRAIT_ATTACK_SPEED);
	}

	attackTimesAdd(..._args: any[]): any {
		return Math.max(this.traitsSumAll(Game_BattlerBase.TRAIT_ATTACK_TIMES), 0);
	}

	attackSkillId(..._args: any[]): any {
		const set: any = this.traitsSet(Game_BattlerBase.TRAIT_ATTACK_SKILL);
		return set.length > 0 ? Math.max(...set) : 1;
	}

	addedSkillTypes(..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_STYPE_ADD);
	}

	isSkillTypeSealed(stypeId?: any, ..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_STYPE_SEAL).includes(stypeId);
	}

	addedSkills(..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_SKILL_ADD);
	}

	isSkillSealed(skillId?: any, ..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_SKILL_SEAL).includes(skillId);
	}

	isEquipWtypeOk(wtypeId?: any, ..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_EQUIP_WTYPE).includes(wtypeId);
	}

	isEquipAtypeOk(atypeId?: any, ..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_EQUIP_ATYPE).includes(atypeId);
	}

	isEquipTypeLocked(etypeId?: any, ..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_EQUIP_LOCK).includes(etypeId);
	}

	isEquipTypeSealed(etypeId?: any, ..._args: any[]): any {
		return this.traitsSet(Game_BattlerBase.TRAIT_EQUIP_SEAL).includes(etypeId);
	}

	slotType(..._args: any[]): any {
		const set: any = this.traitsSet(Game_BattlerBase.TRAIT_SLOT_TYPE);
		return set.length > 0 ? Math.max(...set) : 0;
	}

	isDualWield(..._args: any[]): any {
		return this.slotType() === 1;
	}

	actionPlusSet(..._args: any[]): any {
		return this.traits(Game_BattlerBase.TRAIT_ACTION_PLUS).map((trait: any) => trait.value);
	}

	specialFlag(flagId?: any, ..._args: any[]): any {
		return this.traits(Game_BattlerBase.TRAIT_SPECIAL_FLAG).some((trait: any) => trait.dataId === flagId);
	}

	collapseType(..._args: any[]): any {
		const set: any = this.traitsSet(Game_BattlerBase.TRAIT_COLLAPSE_TYPE);
		return set.length > 0 ? Math.max(...set) : 0;
	}

	partyAbility(abilityId?: any, ..._args: any[]): any {
		return this.traits(Game_BattlerBase.TRAIT_PARTY_ABILITY).some((trait: any) => trait.dataId === abilityId);
	}

	isAutoBattle(..._args: any[]): any {
		return this.specialFlag(Game_BattlerBase.FLAG_ID_AUTO_BATTLE);
	}

	isGuard(..._args: any[]): any {
		return this.specialFlag(Game_BattlerBase.FLAG_ID_GUARD) && this.canMove();
	}

	isSubstitute(..._args: any[]): any {
		return this.specialFlag(Game_BattlerBase.FLAG_ID_SUBSTITUTE) && this.canMove();
	}

	isPreserveTp(..._args: any[]): any {
		return this.specialFlag(Game_BattlerBase.FLAG_ID_PRESERVE_TP);
	}

	addParam(paramId?: any, value?: any, ..._args: any[]): any {
		this._paramPlus[paramId] += value;
		this.refresh();
	}

	setHp(hp?: any, ..._args: any[]): any {
		this._hp = hp;
		this.refresh();
	}

	setMp(mp?: any, ..._args: any[]): any {
		this._mp = mp;
		this.refresh();
	}

	setTp(tp?: any, ..._args: any[]): any {
		this._tp = tp;
		this.refresh();
	}

	maxTp(..._args: any[]): any {
		return 100;
	}

	refresh(..._args: any[]): any {
		for (const stateId of this.stateResistSet()) {
			this.eraseState(stateId);
		}
		this._hp = Utils.clamp(this._hp, 0, this.mhp);
		this._mp = Utils.clamp(this._mp, 0, this.mmp);
		this._tp = Utils.clamp(this._tp, 0, this.maxTp());
	}

	recoverAll(..._args: any[]): any {
		this.clearStates();
		this._hp = this.mhp;
		this._mp = this.mmp;
	}

	hpRate(..._args: any[]): any {
		return this.hp / this.mhp;
	}

	mpRate(..._args: any[]): any {
		return this.mmp > 0 ? this.mp / this.mmp : 0;
	}

	tpRate(..._args: any[]): any {
		return this.tp / this.maxTp();
	}

	hide(..._args: any[]): any {
		this._hidden = true;
	}

	appear(..._args: any[]): any {
		this._hidden = false;
	}

	isHidden(..._args: any[]): any {
		return this._hidden;
	}

	isAppeared(..._args: any[]): any {
		return !this.isHidden();
	}

	isDead(..._args: any[]): any {
		return this.isAppeared() && this.isDeathStateAffected();
	}

	isAlive(..._args: any[]): any {
		return this.isAppeared() && !this.isDeathStateAffected();
	}

	isDying(..._args: any[]): any {
		return this.isAlive() && this._hp < this.mhp / 4;
	}

	isRestricted(..._args: any[]): any {
		return this.isAppeared() && this.restriction() > 0;
	}

	canInput(..._args: any[]): any {
		// prettier-ignore
		return this.isAppeared() && this.isActor() &&
        !this.isRestricted() && !this.isAutoBattle();
	}

	canMove(..._args: any[]): any {
		return this.isAppeared() && this.restriction() < 4;
	}

	isConfused(..._args: any[]): any {
		return this.isAppeared() && this.restriction() >= 1 && this.restriction() <= 3;
	}

	confusionLevel(..._args: any[]): any {
		return this.isConfused() ? this.restriction() : 0;
	}

	isActor(..._args: any[]): any {
		return false;
	}

	isEnemy(..._args: any[]): any {
		return false;
	}

	sortStates(..._args: any[]): any {
		this._states.sort((a: any, b: any) => {
			const p1: any = $dataStates[a].priority;
			const p2: any = $dataStates[b].priority;
			if (p1 !== p2) {
				return p2 - p1;
			}
			return a - b;
		});
	}

	restriction(..._args: any[]): any {
		const restrictions: any = this.states().map((state: any) => state.restriction);
		return Math.max(0, ...restrictions);
	}

	addNewState(stateId?: any, ..._args: any[]): any {
		if (stateId === this.deathStateId()) {
			this.die();
		}
		const restricted: any = this.isRestricted();
		this._states.push(stateId);
		this.sortStates();
		if (!restricted && this.isRestricted()) {
			this.onRestrict();
		}
	}

	onRestrict(..._args: any[]): any {
		//
	}

	mostImportantStateText(..._args: any[]): any {
		for (const state of this.states()) {
			if (state.message3) {
				return state.message3;
			}
		}
		return "";
	}

	stateMotionIndex(..._args: any[]): any {
		const states: any = this.states();
		if (states.length > 0) {
			return states[0].motion;
		} else {
			return 0;
		}
	}

	stateOverlayIndex(..._args: any[]): any {
		const states: any = this.states();
		if (states.length > 0) {
			return states[0].overlay;
		} else {
			return 0;
		}
	}

	isSkillWtypeOk(..._args: any[]): any {
		return true;
	}

	skillMpCost(skill?: any, ..._args: any[]): any {
		return Math.floor(skill.mpCost * this.mcr);
	}

	skillTpCost(skill?: any, ..._args: any[]): any {
		return skill.tpCost;
	}

	canPaySkillCost(skill?: any, ..._args: any[]): any {
		return this._tp >= this.skillTpCost(skill) && this._mp >= this.skillMpCost(skill);
	}

	paySkillCost(skill?: any, ..._args: any[]): any {
		this._mp -= this.skillMpCost(skill);
		this._tp -= this.skillTpCost(skill);
	}

	isOccasionOk(item?: any, ..._args: any[]): any {
		if ($gameParty.inBattle()) {
			return item.occasion === 0 || item.occasion === 1;
		} else {
			return item.occasion === 0 || item.occasion === 2;
		}
	}

	meetsUsableItemConditions(item?: any, ..._args: any[]): any {
		return this.canMove() && this.isOccasionOk(item);
	}

	meetsSkillConditions(skill?: any, ..._args: any[]): any {
		return (
			this.meetsUsableItemConditions(skill) &&
			this.isSkillWtypeOk(skill) &&
			this.canPaySkillCost(skill) &&
			!this.isSkillSealed(skill.id) &&
			!this.isSkillTypeSealed(skill.stypeId)
		);
	}

	meetsItemConditions(item?: any, ..._args: any[]): any {
		return this.meetsUsableItemConditions(item) && $gameParty.hasItem(item);
	}

	canUse(item?: any, ..._args: any[]): any {
		if (!item) {
			return false;
		} else if (DataManager.isSkill(item)) {
			return this.meetsSkillConditions(item);
		} else if (DataManager.isItem(item)) {
			return this.meetsItemConditions(item);
		} else {
			return false;
		}
	}

	canEquip(item?: any, ..._args: any[]): any {
		if (!item) {
			return false;
		} else if (DataManager.isWeapon(item)) {
			return this.canEquipWeapon(item);
		} else if (DataManager.isArmor(item)) {
			return this.canEquipArmor(item);
		} else {
			return false;
		}
	}

	canEquipWeapon(item?: any, ..._args: any[]): any {
		return this.isEquipWtypeOk(item.wtypeId) && !this.isEquipTypeSealed(item.etypeId);
	}

	canEquipArmor(item?: any, ..._args: any[]): any {
		return this.isEquipAtypeOk(item.atypeId) && !this.isEquipTypeSealed(item.etypeId);
	}

	guardSkillId(..._args: any[]): any {
		return 2;
	}

	canAttack(..._args: any[]): any {
		return this.canUse($dataSkills[this.attackSkillId()]);
	}

	canGuard(..._args: any[]): any {
		return this.canUse($dataSkills[this.guardSkillId()]);
	}
}

Object.defineProperties(Game_BattlerBase.prototype, {
	// Hit Points
	hp: {
		get: function () {
			return this._hp;
		},
		configurable: true
	},
	// Magic Points
	mp: {
		get: function () {
			return this._mp;
		},
		configurable: true
	},
	// Tactical Points
	tp: {
		get: function () {
			return this._tp;
		},
		configurable: true
	},
	// Maximum Hit Points
	mhp: {
		get: function () {
			return this.param(0);
		},
		configurable: true
	},
	// Maximum Magic Points
	mmp: {
		get: function () {
			return this.param(1);
		},
		configurable: true
	},
	// ATtacK power
	atk: {
		get: function () {
			return this.param(2);
		},
		configurable: true
	},
	// DEFense power
	def: {
		get: function () {
			return this.param(3);
		},
		configurable: true
	},
	// Magic ATtack power
	mat: {
		get: function () {
			return this.param(4);
		},
		configurable: true
	},
	// Magic DeFense power
	mdf: {
		get: function () {
			return this.param(5);
		},
		configurable: true
	},
	// AGIlity
	agi: {
		get: function () {
			return this.param(6);
		},
		configurable: true
	},
	// LUcK
	luk: {
		get: function () {
			return this.param(7);
		},
		configurable: true
	},
	// HIT rate
	hit: {
		get: function () {
			return this.xparam(0);
		},
		configurable: true
	},
	// EVAsion rate
	eva: {
		get: function () {
			return this.xparam(1);
		},
		configurable: true
	},
	// CRItical rate
	cri: {
		get: function () {
			return this.xparam(2);
		},
		configurable: true
	},
	// Critical EVasion rate
	cev: {
		get: function () {
			return this.xparam(3);
		},
		configurable: true
	},
	// Magic EVasion rate
	mev: {
		get: function () {
			return this.xparam(4);
		},
		configurable: true
	},
	// Magic ReFlection rate
	mrf: {
		get: function () {
			return this.xparam(5);
		},
		configurable: true
	},
	// CouNTer attack rate
	cnt: {
		get: function () {
			return this.xparam(6);
		},
		configurable: true
	},
	// Hp ReGeneration rate
	hrg: {
		get: function () {
			return this.xparam(7);
		},
		configurable: true
	},
	// Mp ReGeneration rate
	mrg: {
		get: function () {
			return this.xparam(8);
		},
		configurable: true
	},
	// Tp ReGeneration rate
	trg: {
		get: function () {
			return this.xparam(9);
		},
		configurable: true
	},
	// TarGet Rate
	tgr: {
		get: function () {
			return this.sparam(0);
		},
		configurable: true
	},
	// GuaRD effect rate
	grd: {
		get: function () {
			return this.sparam(1);
		},
		configurable: true
	},
	// RECovery effect rate
	rec: {
		get: function () {
			return this.sparam(2);
		},
		configurable: true
	},
	// PHArmacology
	pha: {
		get: function () {
			return this.sparam(3);
		},
		configurable: true
	},
	// Mp Cost Rate
	mcr: {
		get: function () {
			return this.sparam(4);
		},
		configurable: true
	},
	// Tp Charge Rate
	tcr: {
		get: function () {
			return this.sparam(5);
		},
		configurable: true
	},
	// Physical Damage Rate
	pdr: {
		get: function () {
			return this.sparam(6);
		},
		configurable: true
	},
	// Magic Damage Rate
	mdr: {
		get: function () {
			return this.sparam(7);
		},
		configurable: true
	},
	// Floor Damage Rate
	fdr: {
		get: function () {
			return this.sparam(8);
		},
		configurable: true
	},
	// EXperience Rate
	exr: {
		get: function () {
			return this.sparam(9);
		},
		configurable: true
	}
});

Game_BattlerBase.TRAIT_ATTACK_SKILL = 35;
