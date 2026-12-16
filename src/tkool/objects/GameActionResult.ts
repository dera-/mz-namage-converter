// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $dataStates } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_ActionResult {
	[key: string]: any;

	used: boolean;

	missed: boolean;

	evaded: boolean;

	physical: boolean;

	drain: boolean;

	critical: boolean;

	success: boolean;

	hpAffected: boolean;

	hpDamage: number;

	mpDamage: number;

	tpDamage: number;

	addedStates: any[];

	removedStates: any[];

	addedBuffs: any[];

	addedDebuffs: any[];

	removedBuffs: any[];

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this.clear();
	}

	clear(..._args: any[]): any {
		this.used = false;
		this.missed = false;
		this.evaded = false;
		this.physical = false;
		this.drain = false;
		this.critical = false;
		this.success = false;
		this.hpAffected = false;
		this.hpDamage = 0;
		this.mpDamage = 0;
		this.tpDamage = 0;
		this.addedStates = [];
		this.removedStates = [];
		this.addedBuffs = [];
		this.addedDebuffs = [];
		this.removedBuffs = [];
	}

	addedStateObjects(..._args: any[]): any {
		return this.addedStates.map((id: any) => $dataStates[id]);
	}

	removedStateObjects(..._args: any[]): any {
		return this.removedStates.map((id: any) => $dataStates[id]);
	}

	isStatusAffected(..._args: any[]): any {
		return (
			this.addedStates.length > 0 ||
			this.removedStates.length > 0 ||
			this.addedBuffs.length > 0 ||
			this.addedDebuffs.length > 0 ||
			this.removedBuffs.length > 0
		);
	}

	isHit(..._args: any[]): any {
		return this.used && !this.missed && !this.evaded;
	}

	isStateAdded(stateId?: any, ..._args: any[]): any {
		return this.addedStates.includes(stateId);
	}

	pushAddedState(stateId?: any, ..._args: any[]): any {
		if (!this.isStateAdded(stateId)) {
			this.addedStates.push(stateId);
		}
	}

	isStateRemoved(stateId?: any, ..._args: any[]): any {
		return this.removedStates.includes(stateId);
	}

	pushRemovedState(stateId?: any, ..._args: any[]): any {
		if (!this.isStateRemoved(stateId)) {
			this.removedStates.push(stateId);
		}
	}

	isBuffAdded(paramId?: any, ..._args: any[]): any {
		return this.addedBuffs.includes(paramId);
	}

	pushAddedBuff(paramId?: any, ..._args: any[]): any {
		if (!this.isBuffAdded(paramId)) {
			this.addedBuffs.push(paramId);
		}
	}

	isDebuffAdded(paramId?: any, ..._args: any[]): any {
		return this.addedDebuffs.includes(paramId);
	}

	pushAddedDebuff(paramId?: any, ..._args: any[]): any {
		if (!this.isDebuffAdded(paramId)) {
			this.addedDebuffs.push(paramId);
		}
	}

	isBuffRemoved(paramId?: any, ..._args: any[]): any {
		return this.removedBuffs.includes(paramId);
	}

	pushRemovedBuff(paramId?: any, ..._args: any[]): any {
		if (!this.isBuffRemoved(paramId)) {
			this.removedBuffs.push(paramId);
		}
	}
}
