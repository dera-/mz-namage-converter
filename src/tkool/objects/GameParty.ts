// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { DataManager } from "../managers/DataManager";
import {
	$gameActors,
	$dataItems,
	$dataWeapons,
	$dataArmors,
	$dataSystem,
	$gamePlayer,
	$gameMap,
	set$gamePartyFactory
} from "../managers/globals";
import { $dataActors } from "../managers/globals";
import { $gameTemp } from "../managers/globals";
import { TextManager } from "../managers/TextManager";
import { Game_Item } from "./GameItem";
import { Game_Unit } from "./GameUnit";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Party extends Game_Unit {
	static ABILITY_ENCOUNTER_HALF: number = 0;

	static ABILITY_ENCOUNTER_NONE: number = 1;

	static ABILITY_CANCEL_SURPRISE: number = 2;

	static ABILITY_RAISE_PREEMPTIVE: number = 3;

	static ABILITY_GOLD_DOUBLE: number = 4;

	static ABILITY_DROP_ITEM_DOUBLE: number = 5;

	[key: string]: any;

	_gold: number;

	_steps: number;

	_lastItem: Game_Item;

	_menuActorId: number;

	_targetActorId: number;

	_actors: number[];

	_items: any;

	_weapons: any;

	_armors: any;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Game_Party.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Game_Unit.prototype.initialize.call(this);
		this._gold = 0;
		this._steps = 0;
		this._lastItem = new Game_Item();
		this._menuActorId = 0;
		this._targetActorId = 0;
		this._actors = [];
		this.initAllItems();
	}

	initAllItems(..._args: any[]): any {
		this._items = {};
		this._weapons = {};
		this._armors = {};
	}

	exists(..._args: any[]): any {
		return this._actors.length > 0;
	}

	size(..._args: any[]): any {
		return this.members().length;
	}

	isEmpty(..._args: any[]): any {
		return this.size() === 0;
	}

	members(..._args: any[]): any {
		return this.inBattle() ? this.battleMembers() : this.allMembers();
	}

	allMembers(..._args: any[]): any {
		return this._actors.map((id: any) => $gameActors.actor(id));
	}

	battleMembers(..._args: any[]): any {
		return this.allBattleMembers().filter((actor: any) => actor.isAppeared());
	}

	hiddenBattleMembers(..._args: any[]): any {
		return this.allBattleMembers().filter((actor: any) => actor.isHidden());
	}

	allBattleMembers(..._args: any[]): any {
		return this.allMembers().slice(0, this.maxBattleMembers());
	}

	maxBattleMembers(..._args: any[]): any {
		return 4;
	}

	leader(..._args: any[]): any {
		return this.battleMembers()[0];
	}

	removeInvalidMembers(..._args: any[]): any {
		for (const actorId of this._actors) {
			if (!$dataActors[actorId]) {
				Utils.remove(this._actors, actorId);
			}
		}
	}

	reviveBattleMembers(..._args: any[]): any {
		for (const actor of this.battleMembers()) {
			if (actor.isDead()) {
				actor.setHp(1);
			}
		}
	}

	items(..._args: any[]): any {
		return Object.keys(this._items).map((id: any) => $dataItems[id]);
	}

	weapons(..._args: any[]): any {
		return Object.keys(this._weapons).map((id: any) => $dataWeapons[id]);
	}

	armors(..._args: any[]): any {
		return Object.keys(this._armors).map((id: any) => $dataArmors[id]);
	}

	equipItems(..._args: any[]): any {
		return this.weapons().concat(this.armors());
	}

	allItems(..._args: any[]): any {
		return this.items().concat(this.equipItems());
	}

	itemContainer(item?: any, ..._args: any[]): any {
		if (!item) {
			return null;
		} else if (DataManager.isItem(item)) {
			return this._items;
		} else if (DataManager.isWeapon(item)) {
			return this._weapons;
		} else if (DataManager.isArmor(item)) {
			return this._armors;
		} else {
			return null;
		}
	}

	setupStartingMembers(..._args: any[]): any {
		this._actors = [];
		for (const actorId of $dataSystem.partyMembers) {
			if ($gameActors.actor(actorId)) {
				this._actors.push(actorId);
			}
		}
	}

	name(..._args: any[]): any {
		const numBattleMembers: any = this.battleMembers().length;
		if (numBattleMembers === 0) {
			return "";
		} else if (numBattleMembers === 1) {
			return this.leader().name();
		} else {
			return Utils.format(TextManager.partyName, this.leader().name());
		}
	}

	setupBattleTest(..._args: any[]): any {
		this.setupBattleTestMembers();
		this.setupBattleTestItems();
	}

	setupBattleTestMembers(..._args: any[]): any {
		for (const battler of $dataSystem.testBattlers) {
			const actor: any = $gameActors.actor(battler.actorId);
			if (actor) {
				actor.changeLevel(battler.level, false);
				actor.initEquips(battler.equips);
				actor.recoverAll();
				this.addActor(battler.actorId);
			}
		}
	}

	setupBattleTestItems(..._args: any[]): any {
		for (const item of $dataItems) {
			if (item && item.name.length > 0) {
				this.gainItem(item, this.maxItems(item));
			}
		}
	}

	highestLevel(..._args: any[]): any {
		return Math.max(...this.members().map((actor: any) => actor.level));
	}

	addActor(actorId?: any, ..._args: any[]): any {
		if (!this._actors.includes(actorId)) {
			this._actors.push(actorId);
			$gamePlayer.refresh();
			$gameMap.requestRefresh();
			$gameTemp.requestBattleRefresh();
			if (this.inBattle()) {
				const actor: any = $gameActors.actor(actorId);
				if (this.battleMembers().includes(actor)) {
					actor.onBattleStart();
				}
			}
		}
	}

	removeActor(actorId?: any, ..._args: any[]): any {
		if (this._actors.includes(actorId)) {
			const actor: any = $gameActors.actor(actorId);
			const wasBattleMember: any = this.battleMembers().includes(actor);
			Utils.remove(this._actors, actorId);
			$gamePlayer.refresh();
			$gameMap.requestRefresh();
			$gameTemp.requestBattleRefresh();
			if (this.inBattle() && wasBattleMember) {
				actor.onBattleEnd();
			}
		}
	}

	gold(..._args: any[]): any {
		return this._gold;
	}

	gainGold(amount?: any, ..._args: any[]): any {
		this._gold = Utils.clamp(this._gold + amount, 0, this.maxGold());
	}

	loseGold(amount?: any, ..._args: any[]): any {
		this.gainGold(-amount);
	}

	maxGold(..._args: any[]): any {
		return 99999999;
	}

	steps(..._args: any[]): any {
		return this._steps;
	}

	increaseSteps(..._args: any[]): any {
		this._steps++;
	}

	numItems(item?: any, ..._args: any[]): any {
		const container: any = this.itemContainer(item);
		return container ? container[item.id] || 0 : 0;
	}

	maxItems(..._args: any[]): any {
		return 99;
	}

	hasMaxItems(item?: any, ..._args: any[]): any {
		return this.numItems(item) >= this.maxItems(item);
	}

	hasItem(item?: any, includeEquip?: any, ..._args: any[]): any {
		if (this.numItems(item) > 0) {
			return true;
		} else if (includeEquip && this.isAnyMemberEquipped(item)) {
			return true;
		} else {
			return false;
		}
	}

	isAnyMemberEquipped(item?: any, ..._args: any[]): any {
		return this.members().some((actor: any) => actor.equips().includes(item));
	}

	gainItem(item?: any, amount?: any, includeEquip?: any, ..._args: any[]): any {
		const container: any = this.itemContainer(item);
		if (container) {
			const lastNumber: any = this.numItems(item);
			const newNumber: any = lastNumber + amount;
			container[item.id] = Utils.clamp(newNumber, 0, this.maxItems(item));
			if (container[item.id] === 0) {
				delete container[item.id];
			}
			if (includeEquip && newNumber < 0) {
				this.discardMembersEquip(item, -newNumber);
			}
			$gameMap.requestRefresh();
		}
	}

	discardMembersEquip(item?: any, amount?: any, ..._args: any[]): any {
		let n: any = amount;
		for (const actor of this.members()) {
			while (n > 0 && actor.isEquipped(item)) {
				actor.discardEquip(item);
				n--;
			}
		}
	}

	loseItem(item?: any, amount?: any, includeEquip?: any, ..._args: any[]): any {
		this.gainItem(item, -amount, includeEquip);
	}

	consumeItem(item?: any, ..._args: any[]): any {
		if (DataManager.isItem(item) && item.consumable) {
			this.loseItem(item, 1);
		}
	}

	canUse(item?: any, ..._args: any[]): any {
		return this.members().some((actor: any) => actor.canUse(item));
	}

	canInput(..._args: any[]): any {
		return this.members().some((actor: any) => actor.canInput());
	}

	isAllDead(..._args: any[]): any {
		if (Game_Unit.prototype.isAllDead.call(this)) {
			return this.inBattle() || !this.isEmpty();
		} else {
			return false;
		}
	}

	isEscaped(..._args: any[]): any {
		return this.isAllDead() && this.hiddenBattleMembers().length > 0;
	}

	onPlayerWalk(..._args: any[]): any {
		for (const actor of this.members()) {
			actor.onPlayerWalk();
		}
	}

	menuActor(..._args: any[]): any {
		let actor: any = $gameActors.actor(this._menuActorId);
		if (!this.members().includes(actor)) {
			actor = this.members()[0];
		}
		return actor;
	}

	setMenuActor(actor?: any, ..._args: any[]): any {
		this._menuActorId = actor.actorId();
	}

	makeMenuActorNext(..._args: any[]): any {
		let index: any = this.members().indexOf(this.menuActor());
		if (index >= 0) {
			index = (index + 1) % this.members().length;
			this.setMenuActor(this.members()[index]);
		} else {
			this.setMenuActor(this.members()[0]);
		}
	}

	makeMenuActorPrevious(..._args: any[]): any {
		let index: any = this.members().indexOf(this.menuActor());
		if (index >= 0) {
			index = (index + this.members().length - 1) % this.members().length;
			this.setMenuActor(this.members()[index]);
		} else {
			this.setMenuActor(this.members()[0]);
		}
	}

	targetActor(..._args: any[]): any {
		let actor: any = $gameActors.actor(this._targetActorId);
		if (!this.members().includes(actor)) {
			actor = this.members()[0];
		}
		return actor;
	}

	setTargetActor(actor?: any, ..._args: any[]): any {
		this._targetActorId = actor.actorId();
	}

	lastItem(..._args: any[]): any {
		return this._lastItem.object();
	}

	setLastItem(item?: any, ..._args: any[]): any {
		this._lastItem.setObject(item);
	}

	swapOrder(index1?: any, index2?: any, ..._args: any[]): any {
		const temp: any = this._actors[index1];
		this._actors[index1] = this._actors[index2];
		this._actors[index2] = temp;
		$gamePlayer.refresh();
	}

	charactersForSavefile(..._args: any[]): any {
		return this.battleMembers().map((actor: any) => [actor.characterName(), actor.characterIndex()]);
	}

	facesForSavefile(..._args: any[]): any {
		return this.battleMembers().map((actor: any) => [actor.faceName(), actor.faceIndex()]);
	}

	partyAbility(abilityId?: any, ..._args: any[]): any {
		return this.battleMembers().some((actor: any) => actor.partyAbility(abilityId));
	}

	hasEncounterHalf(..._args: any[]): any {
		return this.partyAbility(Game_Party.ABILITY_ENCOUNTER_HALF);
	}

	hasEncounterNone(..._args: any[]): any {
		return this.partyAbility(Game_Party.ABILITY_ENCOUNTER_NONE);
	}

	hasCancelSurprise(..._args: any[]): any {
		return this.partyAbility(Game_Party.ABILITY_CANCEL_SURPRISE);
	}

	hasRaisePreemptive(..._args: any[]): any {
		return this.partyAbility(Game_Party.ABILITY_RAISE_PREEMPTIVE);
	}

	hasGoldDouble(..._args: any[]): any {
		return this.partyAbility(Game_Party.ABILITY_GOLD_DOUBLE);
	}

	hasDropItemDouble(..._args: any[]): any {
		return this.partyAbility(Game_Party.ABILITY_DROP_ITEM_DOUBLE);
	}

	ratePreemptive(troopAgi?: any, ..._args: any[]): any {
		let rate: any = this.agility() >= troopAgi ? 0.05 : 0.03;
		if (this.hasRaisePreemptive()) {
			rate *= 4;
		}
		return rate;
	}

	rateSurprise(troopAgi?: any, ..._args: any[]): any {
		let rate: any = this.agility() >= troopAgi ? 0.03 : 0.05;
		if (this.hasCancelSurprise()) {
			rate = 0;
		}
		return rate;
	}

	performVictory(..._args: any[]): any {
		for (const actor of this.members()) {
			actor.performVictory();
		}
	}

	performEscape(..._args: any[]): any {
		for (const actor of this.members()) {
			actor.performEscape();
		}
	}

	removeBattleStates(..._args: any[]): any {
		for (const actor of this.members()) {
			actor.removeBattleStates();
		}
	}

	requestMotionRefresh(..._args: any[]): any {
		for (const actor of this.members()) {
			actor.requestMotionRefresh();
		}
	}

	onEscapeFailure(..._args: any[]): any {
		for (const actor of this.members()) {
			actor.onEscapeFailure();
		}
	}
}

set$gamePartyFactory(() => {
	return new Game_Party();
});
