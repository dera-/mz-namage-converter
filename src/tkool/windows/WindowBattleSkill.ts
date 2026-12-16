// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Window_SkillList } from "./WindowSkillList";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_BattleSkill extends Window_SkillList {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_SkillList.prototype.initialize.call(this, rect);
		this.hide();
	}

	show(..._args: any[]): any {
		this.selectLast();
		this.showHelpWindow();
		Window_SkillList.prototype.show.call(this);
	}

	hide(..._args: any[]): any {
		this.hideHelpWindow();
		Window_SkillList.prototype.hide.call(this);
	}
}
