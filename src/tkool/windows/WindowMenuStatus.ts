import { ColorManager } from "../managers/ColorManager";
import { $gameParty } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_MenuStatus extends Window_StatusBase {
	[key: string]: any;

	_formationMode: boolean;

	_pendingIndex: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_StatusBase.prototype.initialize.call(this, rect);
		this._formationMode = false;
		this._pendingIndex = -1;
		this.refresh();
	}

	maxItems(..._args: any[]): any {
		return $gameParty.size();
	}

	numVisibleRows(..._args: any[]): any {
		return 4;
	}

	itemHeight(..._args: any[]): any {
		return Math.floor(this.innerHeight / this.numVisibleRows());
	}

	actor(index?: any, ..._args: any[]): any {
		return $gameParty.members()[index];
	}

	drawItem(index?: any, ..._args: any[]): any {
		this.drawPendingItemBackground(index);
		this.drawItemImage(index);
		this.drawItemStatus(index);
	}

	drawPendingItemBackground(index?: any, ..._args: any[]): any {
		if (index === this._pendingIndex) {
			const rect: any = this.itemRect(index);
			const color: any = ColorManager.pendingColor();
			this.changePaintOpacity(false);
			this.contents.fillRect(rect.x, rect.y, rect.width, rect.height, color);
			this.changePaintOpacity(true);
		}
	}

	drawItemImage(index?: any, ..._args: any[]): any {
		const actor: any = this.actor(index);
		const rect: any = this.itemRect(index);
		const width: any = ImageManager.standardFaceWidth;
		const height: any = rect.height - 2;
		this.changePaintOpacity(actor.isBattleMember());
		this.drawActorFace(actor, rect.x + 1, rect.y + 1, width, height);
		this.changePaintOpacity(true);
	}

	drawItemStatus(index?: any, ..._args: any[]): any {
		const actor: any = this.actor(index);
		const rect: any = this.itemRect(index);
		const x: any = rect.x + 180;
		const y: any = rect.y + Math.floor(rect.height / 2 - this.lineHeight() * 1.5);
		this.drawActorSimpleStatus(actor, x, y);
	}

	processOk(..._args: any[]): any {
		Window_StatusBase.prototype.processOk.call(this);
		const actor: any = this.actor(this.index());
		$gameParty.setMenuActor(actor);
	}

	isCurrentItemEnabled(..._args: any[]): any {
		if (this._formationMode) {
			const actor: any = this.actor(this.index());
			return actor && actor.isFormationChangeOk();
		} else {
			return true;
		}
	}

	selectLast(..._args: any[]): any {
		this.smoothSelect($gameParty.menuActor().index() || 0);
	}

	formationMode(..._args: any[]): any {
		return this._formationMode;
	}

	setFormationMode(formationMode?: any, ..._args: any[]): any {
		this._formationMode = formationMode;
	}

	pendingIndex(..._args: any[]): any {
		return this._pendingIndex;
	}

	setPendingIndex(index?: any, ..._args: any[]): any {
		const lastPendingIndex: any = this._pendingIndex;
		this._pendingIndex = index;
		this.redrawItem(this._pendingIndex);
		this.redrawItem(lastPendingIndex);
	}
}
