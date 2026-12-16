// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { ColorManager } from "../managers/ColorManager";
import { TextManager } from "../managers/TextManager";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_StatusParams extends Window_StatusBase {
	[key: string]: any;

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

	maxItems(..._args: any[]): any {
		return 6;
	}

	itemHeight(..._args: any[]): any {
		return this.lineHeight();
	}

	drawItem(index?: any, ..._args: any[]): any {
		const rect: any = this.itemLineRect(index);
		const paramId: any = index + 2;
		const name: any = TextManager.param(paramId);
		const value: any = this._actor.param(paramId);
		this.changeTextColor(ColorManager.systemColor());
		this.drawText(name, rect.x, rect.y, 160);
		this.resetTextColor();
		this.drawText(value, rect.x + 160, rect.y, 60, "right");
	}

	drawItemBackground(..._args: any[]): any {
		//
	}
}
