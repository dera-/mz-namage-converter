import { BattleManager } from "../managers/BattleManager";
import {
	$dataTroops,
	$dataEnemies,
	$gameSystem,
	$gameTroop,
	$gameActors,
	$gameSwitches,
	$gameParty,
	set$gameTroopFactory
} from "../managers/globals";
import { Game_Enemy } from "./GameEnemy";
import { Game_Interpreter } from "./GameInterpreter";
import { Game_Unit } from "./GameUnit";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Troop extends Game_Unit {
	static LETTER_TABLE_HALF: string[] = [
		" A",
		" B",
		" C",
		" D",
		" E",
		" F",
		" G",
		" H",
		" I",
		" J",
		" K",
		" L",
		" M",
		" N",
		" O",
		" P",
		" Q",
		" R",
		" S",
		" T",
		" U",
		" V",
		" W",
		" X",
		" Y",
		" Z"
	];

	static LETTER_TABLE_FULL: string[] = [
		"Ａ",
		"Ｂ",
		"Ｃ",
		"Ｄ",
		"Ｅ",
		"Ｆ",
		"Ｇ",
		"Ｈ",
		"Ｉ",
		"Ｊ",
		"Ｋ",
		"Ｌ",
		"Ｍ",
		"Ｎ",
		"Ｏ",
		"Ｐ",
		"Ｑ",
		"Ｒ",
		"Ｓ",
		"Ｔ",
		"Ｕ",
		"Ｖ",
		"Ｗ",
		"Ｘ",
		"Ｙ",
		"Ｚ"
	];

	[key: string]: any;

	_interpreter: Game_Interpreter;

	_troopId: number;

	_eventFlags: any;

	_enemies: Game_Enemy[];

	_turnCount: number;

	_namesCount: any;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Game_Troop.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Game_Unit.prototype.initialize.call(this);
		this._interpreter = new Game_Interpreter();
		this.clear();
	}

	isEventRunning(..._args: any[]): any {
		return this._interpreter.isRunning();
	}

	updateInterpreter(..._args: any[]): any {
		this._interpreter.update();
	}

	turnCount(..._args: any[]): any {
		return this._turnCount;
	}

	members(..._args: any[]): any {
		return this._enemies;
	}

	clear(..._args: any[]): any {
		this._interpreter.clear();
		this._troopId = 0;
		this._eventFlags = {};
		this._enemies = [];
		this._turnCount = 0;
		this._namesCount = {};
	}

	troop(..._args: any[]): any {
		return $dataTroops[this._troopId];
	}

	setup(troopId?: any, ..._args: any[]): any {
		this.clear();
		this._troopId = troopId;
		this._enemies = [];
		for (const member of this.troop().members) {
			if ($dataEnemies[member.enemyId]) {
				const enemyId: any = member.enemyId;
				const x: any = member.x;
				const y: any = member.y;
				const enemy: any = new Game_Enemy(enemyId, x, y);
				if (member.hidden) {
					enemy.hide();
				}
				this._enemies.push(enemy);
			}
		}
		this.makeUniqueNames();
	}

	makeUniqueNames(..._args: any[]): any {
		const table: any = this.letterTable();
		for (const enemy of this.members()) {
			if (enemy.isAlive() && enemy.isLetterEmpty()) {
				const name: any = enemy.originalName();
				const n: any = this._namesCount[name] || 0;
				enemy.setLetter(table[n % table.length]);
				this._namesCount[name] = n + 1;
			}
		}
		this.updatePluralFlags();
	}

	updatePluralFlags(..._args: any[]): any {
		for (const enemy of this.members()) {
			const name: any = enemy.originalName();
			if (this._namesCount[name] >= 2) {
				enemy.setPlural(true);
			}
		}
	}

	letterTable(..._args: any[]): any {
		return $gameSystem.isCJK() ? Game_Troop.LETTER_TABLE_FULL : Game_Troop.LETTER_TABLE_HALF;
	}

	enemyNames(..._args: any[]): any {
		const names: any = [];
		for (const enemy of this.members()) {
			const name: any = enemy.originalName();
			if (enemy.isAlive() && !names.includes(name)) {
				names.push(name);
			}
		}
		return names;
	}

	meetsConditions(page?: any, ..._args: any[]): any {
		const c: any = page.conditions;
		if (!c.turnEnding && !c.turnValid && !c.enemyValid && !c.actorValid && !c.switchValid) {
			return false; // Conditions not set
		}
		if (c.turnEnding) {
			if (!BattleManager.isTurnEnd()) {
				return false;
			}
		}
		if (c.turnValid) {
			const n: any = this._turnCount;
			const a: any = c.turnA;
			const b: any = c.turnB;
			if (b === 0 && n !== a) {
				return false;
			}
			if (b > 0 && (n < 1 || n < a || n % b !== a % b)) {
				return false;
			}
		}
		if (c.enemyValid) {
			const enemy: any = $gameTroop.members()[c.enemyIndex];
			if (!enemy || enemy.hpRate() * 100 > c.enemyHp) {
				return false;
			}
		}
		if (c.actorValid) {
			const actor: any = $gameActors.actor(c.actorId);
			if (!actor || actor.hpRate() * 100 > c.actorHp) {
				return false;
			}
		}
		if (c.switchValid) {
			if (!$gameSwitches.value(c.switchId)) {
				return false;
			}
		}
		return true;
	}

	setupBattleEvent(..._args: any[]): any {
		if (!this._interpreter.isRunning()) {
			if (this._interpreter.setupReservedCommonEvent()) {
				return;
			}
			const pages: any = this.troop().pages;
			for (let i: any = 0; i < pages.length; i++) {
				const page: any = pages[i];
				if (this.meetsConditions(page) && !this._eventFlags[i]) {
					this._interpreter.setup(page.list);
					if (page.span <= 1) {
						this._eventFlags[i] = true;
					}
					break;
				}
			}
		}
	}

	increaseTurn(..._args: any[]): any {
		const pages: any = this.troop().pages;
		for (let i: any = 0; i < pages.length; i++) {
			const page: any = pages[i];
			if (page.span === 1) {
				this._eventFlags[i] = false;
			}
		}
		this._turnCount++;
	}

	expTotal(..._args: any[]): any {
		return this.deadMembers().reduce((r: any, enemy: any) => r + enemy.exp(), 0);
	}

	goldTotal(..._args: any[]): any {
		const members: any = this.deadMembers();
		return members.reduce((r: any, enemy: any) => r + enemy.gold(), 0) * this.goldRate();
	}

	goldRate(..._args: any[]): any {
		return $gameParty.hasGoldDouble() ? 2 : 1;
	}

	makeDropItems(..._args: any[]): any {
		const members: any = this.deadMembers();
		return members.reduce((r: any, enemy: any) => r.concat(enemy.makeDropItems()), []);
	}

	isTpbTurnEnd(..._args: any[]): any {
		const members: any = this.members();
		const turnMax: any = Math.max(...members.map((member: any) => member.turnCount()));
		return turnMax > this._turnCount;
	}
}

set$gameTroopFactory(() => {
	return new Game_Troop();
});
