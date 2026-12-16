import { $gameTroop } from "../managers/globals";
import { $gameTemp } from "../managers/globals";
import type { Game_Battler } from "../objects/GameBattler";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_BattleEnemy extends Window_Selectable {
	[key: string]: any;

	_enemies: Game_Battler[];

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		this._enemies = [];
		Window_Selectable.prototype.initialize.call(this, rect);
		this.refresh();
		this.hide();
	}

	maxCols(..._args: any[]): any {
		return 2;
	}

	maxItems(..._args: any[]): any {
		return this._enemies.length;
	}

	enemy(..._args: any[]): any {
		return this._enemies[this.index()];
	}

	enemyIndex(..._args: any[]): any {
		const enemy: any = this.enemy();
		return enemy ? enemy.index() : -1;
	}

	drawItem(index?: any, ..._args: any[]): any {
		this.resetTextColor();
		const name: any = this._enemies[index].name();
		const rect: any = this.itemLineRect(index);
		this.drawText(name, rect.x, rect.y, rect.width);
	}

	show(..._args: any[]): any {
		this.refresh();
		this.forceSelect(0);
		$gameTemp.clearTouchState();
		Window_Selectable.prototype.show.call(this);
	}

	hide(..._args: any[]): any {
		Window_Selectable.prototype.hide.call(this);
		$gameTroop.select(null);
	}

	refresh(..._args: any[]): any {
		this._enemies = $gameTroop.aliveMembers();
		Window_Selectable.prototype.refresh.call(this);
	}

	select(index?: any, ..._args: any[]): any {
		Window_Selectable.prototype.select.call(this, index);
		$gameTroop.select(this.enemy());
	}

	processTouch(..._args: any[]): any {
		Window_Selectable.prototype.processTouch.call(this);
		if (this.isOpenAndActive()) {
			const target: any = $gameTemp.touchTarget();
			if (target) {
				if (this._enemies.includes(target)) {
					this.select(this._enemies.indexOf(target));
					if ($gameTemp.touchState() === "click") {
						this.processOk();
					}
				}
				$gameTemp.clearTouchState();
			}
		}
	}
}
