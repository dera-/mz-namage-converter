// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import type { Game_Actor } from "../objects/GameActor";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_SkillStatus extends Window_StatusBase {
	[key: string]: any;

	_actor: Game_Actor;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_StatusBase.prototype.initialize.call(this, rect);
		this._actor = null;
	}

	setActor(actor?: any, ..._args: any[]): any {
		if (this._actor !== actor) {
			this._actor = actor;
			this.refresh();
		}
	}

	refresh(..._args: any[]): any {
		Window_StatusBase.prototype.refresh.call(this);
		if (this._actor) {
			const x: any = this.colSpacing() / 2;
			const h: any = this.innerHeight;
			const y: any = h / 2 - this.lineHeight() * 1.5;
			this.drawActorFace(this._actor, x + 1, 0, 144, h);
			this.drawActorSimpleStatus(this._actor, x + 180, y);
		}
	}
}
