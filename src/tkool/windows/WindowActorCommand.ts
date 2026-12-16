import { ConfigManager } from "../managers/ConfigManager";
import { $dataSystem } from "../managers/globals";
import { TextManager } from "../managers/TextManager";
import type { Game_Actor } from "../objects/GameActor";
import { Window_Command } from "./WindowCommand";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ActorCommand extends Window_Command {
	[key: string]: any;

	_actor: Game_Actor;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Command.prototype.initialize.call(this, rect);
		this.openness = 0;
		this.deactivate();
		this._actor = null;
	}

	makeCommandList(..._args: any[]): any {
		if (this._actor) {
			this.addAttackCommand();
			this.addSkillCommands();
			this.addGuardCommand();
			this.addItemCommand();
		}
	}

	addAttackCommand(..._args: any[]): any {
		this.addCommand(TextManager.attack, "attack", this._actor.canAttack());
	}

	addSkillCommands(..._args: any[]): any {
		const skillTypes: any = this._actor.skillTypes();
		for (const stypeId of skillTypes) {
			const name: any = $dataSystem.skillTypes[stypeId];
			this.addCommand(name, "skill", true, stypeId);
		}
	}

	addGuardCommand(..._args: any[]): any {
		this.addCommand(TextManager.guard, "guard", this._actor.canGuard());
	}

	addItemCommand(..._args: any[]): any {
		this.addCommand(TextManager.item, "item");
	}

	setup(actor?: any, ..._args: any[]): any {
		this._actor = actor;
		this.refresh();
		this.selectLast();
		this.activate();
		this.open();
	}

	actor(..._args: any[]): any {
		return this._actor;
	}

	processOk(..._args: any[]): any {
		if (this._actor) {
			if (ConfigManager.commandRemember) {
				this._actor.setLastCommandSymbol(this.currentSymbol());
			} else {
				this._actor.setLastCommandSymbol("");
			}
		}
		Window_Command.prototype.processOk.call(this);
	}

	selectLast(..._args: any[]): any {
		this.forceSelect(0);
		if (this._actor && ConfigManager.commandRemember) {
			const symbol: any = this._actor.lastCommandSymbol();
			this.selectSymbol(symbol);
			if (symbol === "skill") {
				const skill: any = this._actor.lastBattleSkill();
				if (skill) {
					this.selectExt(skill.stypeId);
				}
			}
		}
	}
}
