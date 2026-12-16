import { Utils } from "../core/Utils";
import { ColorManager } from "../managers/ColorManager";
import { TextManager } from "../managers/TextManager";
import type { Game_Actor } from "../objects/GameActor";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_Status extends Window_StatusBase {
	[key: string]: any;

	_actor: Game_Actor | null;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_StatusBase.prototype.initialize.call(this, rect);
		this._actor = null;
		this.refresh();
		this.activate();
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
			this.drawBlock1();
			this.drawBlock2();
		}
	}

	drawBlock1(..._args: any[]): any {
		const y: any = this.block1Y();
		this.drawActorName(this._actor, 6, y, 168);
		this.drawActorClass(this._actor, 192, y, 168);
		this.drawActorNickname(this._actor, 432, y, 270);
	}

	block1Y(..._args: any[]): any {
		return 0;
	}

	drawBlock2(..._args: any[]): any {
		const y: any = this.block2Y();
		this.drawActorFace(this._actor, 12, y);
		this.drawBasicInfo(204, y);
		this.drawExpInfo(456, y);
	}

	block2Y(..._args: any[]): any {
		const lineHeight: any = this.lineHeight();
		const min: any = lineHeight;
		const max: any = this.innerHeight - lineHeight * 4;
		return Math.floor(Utils.clamp(lineHeight * 1.4, min, max));
	}

	drawBasicInfo(x?: any, y?: any, ..._args: any[]): any {
		const lineHeight: any = this.lineHeight();
		this.drawActorLevel(this._actor, x, y + lineHeight * 0);
		this.drawActorIcons(this._actor, x, y + lineHeight * 1);
		this.placeBasicGauges(this._actor, x, y + lineHeight * 2);
	}

	drawExpInfo(x?: any, y?: any, ..._args: any[]): any {
		const lineHeight: any = this.lineHeight();
		const expTotal: any = Utils.format(TextManager.expTotal, TextManager.exp);
		const expNext: any = Utils.format(TextManager.expNext, TextManager.level);
		this.changeTextColor(ColorManager.systemColor());
		this.drawText(expTotal, x, y + lineHeight * 0, 270);
		this.drawText(expNext, x, y + lineHeight * 2, 270);
		this.resetTextColor();
		this.drawText(this.expTotalValue(), x, y + lineHeight * 1, 270, "right");
		this.drawText(this.expNextValue(), x, y + lineHeight * 3, 270, "right");
	}

	expTotalValue(..._args: any[]): any {
		if (this._actor.isMaxLevel()) {
			return "-------";
		} else {
			return this._actor.currentExp();
		}
	}

	expNextValue(..._args: any[]): any {
		if (this._actor.isMaxLevel()) {
			return "-------";
		} else {
			return this._actor.nextRequiredExp();
		}
	}
}
