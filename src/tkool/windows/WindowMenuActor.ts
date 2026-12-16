// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { DataManager } from "../managers/DataManager";
import { $gameParty } from "../managers/globals";
import { Game_Action } from "../objects/GameAction";
import { Window_MenuStatus } from "./WindowMenuStatus";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_MenuActor extends Window_MenuStatus {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_MenuStatus.prototype.initialize.call(this, rect);
		this.hide();
	}

	processOk(..._args: any[]): any {
		if (!this.cursorAll()) {
			$gameParty.setTargetActor($gameParty.members()[this.index()]);
		}
		this.callOkHandler();
	}

	selectLast(..._args: any[]): any {
		this.forceSelect($gameParty.targetActor().index() || 0);
	}

	selectForItem(item?: any, ..._args: any[]): any {
		const actor: any = $gameParty.menuActor();
		const action: any = new Game_Action(actor);
		action.setItemObject(item);
		this.setCursorFixed(false);
		this.setCursorAll(false);
		if (action.isForUser()) {
			if (DataManager.isSkill(item)) {
				this.setCursorFixed(true);
				this.forceSelect(actor.index());
			} else {
				this.selectLast();
			}
		} else if (action.isForAll()) {
			this.setCursorAll(true);
			this.forceSelect(0);
		} else {
			this.selectLast();
		}
	}
}
