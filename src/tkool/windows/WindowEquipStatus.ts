// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { ColorManager } from "../managers/ColorManager";
import { ImageManager } from "../managers/ImageManager";
import { TextManager } from "../managers/TextManager";
import type { Game_Actor } from "../objects/GameActor";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_EquipStatus extends Window_StatusBase {
	[key: string]: any;

	_actor: Game_Actor;

	_tempActor: Game_Actor;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_StatusBase.prototype.initialize.call(this, rect);
		this._actor = null;
		this._tempActor = null;
		this.refresh();
	}

	setActor(actor?: any, ..._args: any[]): any {
		if (this._actor !== actor) {
			this._actor = actor;
			this.refresh();
		}
	}

	colSpacing(..._args: any[]): any {
		return 0;
	}

	refresh(..._args: any[]): any {
		this.contents.clear();
		if (this._actor) {
			const nameRect: any = this.itemLineRect(0);
			this.drawActorName(this._actor, nameRect.x, 0, nameRect.width);
			this.drawActorFace(this._actor, nameRect.x, nameRect.height);
			this.drawAllParams();
		}
	}

	setTempActor(tempActor?: any, ..._args: any[]): any {
		if (this._tempActor !== tempActor) {
			this._tempActor = tempActor;
			this.refresh();
		}
	}

	drawAllParams(..._args: any[]): any {
		for (let i: any = 0; i < 6; i++) {
			const x: any = this.itemPadding();
			const y: any = this.paramY(i);
			this.drawItem(x, y, 2 + i);
		}
	}

	drawItem(x?: any, y?: any, paramId?: any, ..._args: any[]): any {
		const paramX: any = this.paramX();
		const paramWidth: any = this.paramWidth();
		const rightArrowWidth: any = this.rightArrowWidth();
		this.drawParamName(x, y, paramId);
		if (this._actor) {
			this.drawCurrentParam(paramX, y, paramId);
		}
		this.drawRightArrow(paramX + paramWidth, y);
		if (this._tempActor) {
			this.drawNewParam(paramX + paramWidth + rightArrowWidth, y, paramId);
		}
	}

	drawParamName(x?: any, y?: any, paramId?: any, ..._args: any[]): any {
		const width: any = this.paramX() - this.itemPadding() * 2;
		this.changeTextColor(ColorManager.systemColor());
		this.drawText(TextManager.param(paramId), x, y, width);
	}

	drawCurrentParam(x?: any, y?: any, paramId?: any, ..._args: any[]): any {
		const paramWidth: any = this.paramWidth();
		this.resetTextColor();
		this.drawText(this._actor.param(paramId), x, y, paramWidth, "right");
	}

	drawRightArrow(x?: any, y?: any, ..._args: any[]): any {
		const rightArrowWidth: any = this.rightArrowWidth();
		this.changeTextColor(ColorManager.systemColor());
		this.drawText("\u2192", x, y, rightArrowWidth, "center");
	}

	drawNewParam(x?: any, y?: any, paramId?: any, ..._args: any[]): any {
		const paramWidth: any = this.paramWidth();
		const newValue: any = this._tempActor.param(paramId);
		const diffvalue: any = newValue - this._actor.param(paramId);
		this.changeTextColor(ColorManager.paramchangeTextColor(diffvalue));
		this.drawText(newValue, x, y, paramWidth, "right");
	}

	rightArrowWidth(..._args: any[]): any {
		return 32;
	}

	paramWidth(..._args: any[]): any {
		return 48;
	}

	paramX(..._args: any[]): any {
		const itemPadding: any = this.itemPadding();
		const rightArrowWidth: any = this.rightArrowWidth();
		const paramWidth: any = this.paramWidth();
		return this.innerWidth - itemPadding - paramWidth * 2 - rightArrowWidth;
	}

	paramY(index?: any, ..._args: any[]): any {
		const faceHeight: any = ImageManager.standardFaceHeight;
		return faceHeight + Math.floor(this.lineHeight() * (index + 1.5));
	}
}
