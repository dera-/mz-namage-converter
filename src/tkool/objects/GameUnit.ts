// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { BattleManager } from "../managers/BattleManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Unit {
	[key: string]: any;

	_inBattle: boolean;

	constructor(..._args: any[]) {
		if (Object.getPrototypeOf(this) === Game_Unit.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		this._inBattle = false;
	}

	inBattle(..._args: any[]): any {
		return this._inBattle;
	}

	members(..._args: any[]): any {
		return [];
	}

	aliveMembers(..._args: any[]): any {
		return this.members().filter((member: any) => member.isAlive());
	}

	deadMembers(..._args: any[]): any {
		return this.members().filter((member: any) => member.isDead());
	}

	movableMembers(..._args: any[]): any {
		return this.members().filter((member: any) => member.canMove());
	}

	clearActions(..._args: any[]): any {
		for (const member of this.members()) {
			member.clearActions();
		}
	}

	agility(..._args: any[]): any {
		const members: any = this.members();
		const sum: any = members.reduce((r: any, member: any) => r + member.agi, 0);
		return Math.max(1, sum / Math.max(1, members.length));
	}

	tgrSum(..._args: any[]): any {
		return this.aliveMembers().reduce((r: any, member: any) => r + member.tgr, 0);
	}

	randomTarget(..._args: any[]): any {
		let tgrRand: any = g.game.vars.random.generate() * this.tgrSum();
		let target: any = null;
		for (const member of this.aliveMembers()) {
			tgrRand -= member.tgr;
			if (tgrRand <= 0 && !target) {
				target = member;
			}
		}
		return target;
	}

	randomDeadTarget(..._args: any[]): any {
		const members: any = this.deadMembers();
		return members.length ? members[Utils.randomInt(members.length)] : null;
	}

	smoothTarget(index?: any, ..._args: any[]): any {
		const member: any = this.members()[Math.max(0, index)];
		return member && member.isAlive() ? member : this.aliveMembers()[0];
	}

	smoothDeadTarget(index?: any, ..._args: any[]): any {
		const member: any = this.members()[Math.max(0, index)];
		return member && member.isDead() ? member : this.deadMembers()[0];
	}

	clearResults(..._args: any[]): any {
		for (const member of this.members()) {
			member.clearResult();
		}
	}

	onBattleStart(advantageous?: any, ..._args: any[]): any {
		for (const member of this.members()) {
			member.onBattleStart(advantageous);
		}
		this._inBattle = true;
	}

	onBattleEnd(..._args: any[]): any {
		this._inBattle = false;
		for (const member of this.members()) {
			member.onBattleEnd();
		}
	}

	makeActions(..._args: any[]): any {
		for (const member of this.members()) {
			member.makeActions();
		}
	}

	select(activeMember?: any, ..._args: any[]): any {
		for (const member of this.members()) {
			if (member === activeMember) {
				member.select();
			} else {
				member.deselect();
			}
		}
	}

	isAllDead(..._args: any[]): any {
		return this.aliveMembers().length === 0;
	}

	substituteBattler(target?: any, ..._args: any[]): any {
		for (const member of this.members()) {
			if (member.isSubstitute() && member !== target) {
				return member;
			}
		}
		return null;
	}

	tpbBaseSpeed(..._args: any[]): any {
		const members: any = this.members();
		return Math.max(...members.map((member: any) => member.tpbBaseSpeed()));
	}

	tpbReferenceTime(..._args: any[]): any {
		return BattleManager.isActiveTpb() ? 240 : 60;
	}

	updateTpb(..._args: any[]): any {
		for (const member of this.members()) {
			member.updateTpb();
		}
	}
}
