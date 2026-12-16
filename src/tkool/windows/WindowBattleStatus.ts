import { $gameParty, $dataSystem } from "../managers/globals";
import { $gameTemp } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_BattleStatus extends Window_StatusBase {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_StatusBase.prototype.initialize.call(this, rect);
		this.frameVisible = false;
		this.openness = 0;
		this._bitmapsReady = 0;
		this.preparePartyRefresh();
	}

	extraHeight(..._args: any[]): any {
		return 10;
	}

	maxCols(..._args: any[]): any {
		return 4;
	}

	itemHeight(..._args: any[]): any {
		return this.innerHeight;
	}

	maxItems(..._args: any[]): any {
		return $gameParty.battleMembers().length;
	}

	rowSpacing(..._args: any[]): any {
		return 0;
	}

	updatePadding(..._args: any[]): any {
		this.padding = 8;
	}

	actor(index?: any, ..._args: any[]): any {
		return $gameParty.battleMembers()[index];
	}

	selectActor(actor?: any, ..._args: any[]): any {
		const members: any = $gameParty.battleMembers();
		this.select(members.indexOf(actor));
	}

	update(..._args: any[]): any {
		Window_StatusBase.prototype.update.call(this);
		if ($gameTemp.isBattleRefreshRequested()) {
			this.preparePartyRefresh();
		}
	}

	preparePartyRefresh(..._args: any[]): any {
		$gameTemp.clearBattleRefreshRequest();
		this._bitmapsReady = 0;
		for (const actor of $gameParty.members()) {
			const bitmap: any = ImageManager.loadFace(actor.faceName());
			bitmap.addLoadListener(this.performPartyRefresh.bind(this));
		}
	}

	performPartyRefresh(..._args: any[]): any {
		this._bitmapsReady++;
		if (this._bitmapsReady >= $gameParty.members().length) {
			this.refresh();
		}
	}

	drawItem(index?: any, ..._args: any[]): any {
		this.drawItemImage(index);
		this.drawItemStatus(index);
	}

	drawItemImage(index?: any, ..._args: any[]): any {
		const actor: any = this.actor(index);
		const rect: any = this.faceRect(index);
		this.drawActorFace(actor, rect.x, rect.y, rect.width, rect.height);
	}

	drawItemStatus(index?: any, ..._args: any[]): any {
		const actor: any = this.actor(index);
		const rect: any = this.itemRectWithPadding(index);
		const nameX: any = this.nameX(rect);
		const nameY: any = this.nameY(rect);
		const stateIconX: any = this.stateIconX(rect);
		const stateIconY: any = this.stateIconY(rect);
		const basicGaugesX: any = this.basicGaugesX(rect);
		const basicGaugesY: any = this.basicGaugesY(rect);
		this.placeTimeGauge(actor, nameX, nameY);
		this.placeActorName(actor, nameX, nameY);
		this.placeStateIcon(actor, stateIconX, stateIconY);
		this.placeBasicGauges(actor, basicGaugesX, basicGaugesY);
	}

	faceRect(index?: any, ..._args: any[]): any {
		const rect: any = this.itemRect(index);
		rect.pad(-1);
		rect.height = this.nameY(rect) + this.gaugeLineHeight() / 2 - rect.y;
		return rect;
	}

	nameX(rect?: any, ..._args: any[]): any {
		return rect.x;
	}

	nameY(rect?: any, ..._args: any[]): any {
		return this.basicGaugesY(rect) - this.gaugeLineHeight();
	}

	stateIconX(rect?: any, ..._args: any[]): any {
		return rect.x + rect.width - ImageManager.standardIconWidth / 2 + 4;
	}

	stateIconY(rect?: any, ..._args: any[]): any {
		return rect.y + ImageManager.standardIconHeight / 2 + 4;
	}

	basicGaugesX(rect?: any, ..._args: any[]): any {
		return rect.x;
	}

	basicGaugesY(rect?: any, ..._args: any[]): any {
		const bottom: any = rect.y + rect.height - this.extraHeight();
		const numGauges: any = $dataSystem.optDisplayTp ? 3 : 2;
		return bottom - this.gaugeLineHeight() * numGauges;
	}
}
