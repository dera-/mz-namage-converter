// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $dataSystem } from "../managers/globals";
import type { Game_Actor } from "../objects/GameActor";
import { Window_Command } from "./WindowCommand";
import type { Window_SkillList } from "./WindowSkillList";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_SkillType extends Window_Command {
	[key: string]: any;

	_actor: Game_Actor;

	_skillWindow: Window_SkillList;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Command.prototype.initialize.call(this, rect);
		this._actor = null;
	}

	setActor(actor?: any, ..._args: any[]): any {
		if (this._actor !== actor) {
			this._actor = actor;
			this.refresh();
			this.selectLast();
		}
	}

	makeCommandList(..._args: any[]): any {
		if (this._actor) {
			const skillTypes: any = this._actor.skillTypes();
			for (const stypeId of skillTypes) {
				const name: any = $dataSystem.skillTypes[stypeId];
				this.addCommand(name, "skill", true, stypeId);
			}
		}
	}

	update(..._args: any[]): any {
		Window_Command.prototype.update.call(this);
		if (this._skillWindow) {
			this._skillWindow.setStypeId(this.currentExt());
		}
	}

	setSkillWindow(skillWindow?: any, ..._args: any[]): any {
		this._skillWindow = skillWindow;
	}

	selectLast(..._args: any[]): any {
		const skill: any = this._actor.lastMenuSkill();
		if (skill) {
			this.selectExt(skill.stypeId);
		} else {
			this.forceSelect(0);
		}
	}
}
