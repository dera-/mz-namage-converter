// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $gameParty } from "../managers/globals";
import { $gameTemp } from "../managers/globals";
import { Window_BattleStatus } from "./WindowBattleStatus";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_BattleActor extends Window_BattleStatus {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_BattleStatus.prototype.initialize.call(this, rect);
		this.openness = 255;
		this.hide();
	}

	show(..._args: any[]): any {
		this.forceSelect(0);
		$gameTemp.clearTouchState();
		Window_BattleStatus.prototype.show.call(this);
	}

	hide(..._args: any[]): any {
		Window_BattleStatus.prototype.hide.call(this);
		$gameParty.select(null);
	}

	select(index?: any, ..._args: any[]): any {
		Window_BattleStatus.prototype.select.call(this, index);
		$gameParty.select(this.actor(index));
	}

	processTouch(..._args: any[]): any {
		Window_BattleStatus.prototype.processTouch.call(this);
		if (this.isOpenAndActive()) {
			const target: any = $gameTemp.touchTarget();
			if (target) {
				const members: any = $gameParty.battleMembers();
				if (members.includes(target)) {
					this.select(members.indexOf(target));
					if ($gameTemp.touchState() === "click") {
						this.processOk();
					}
				}
				$gameTemp.clearTouchState();
			}
		}
	}
}
