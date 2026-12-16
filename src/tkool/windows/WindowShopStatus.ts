// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Input } from "../core/Input";
import { TouchInput } from "../core/TouchInput";
import { ColorManager } from "../managers/ColorManager";
import { DataManager } from "../managers/DataManager";
import { $gameParty } from "../managers/globals";
import { TextManager } from "../managers/TextManager";
import { Window_StatusBase } from "./WindowStatusBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_ShopStatus extends Window_StatusBase {
	[key: string]: any;

	_item: any;

	_pageIndex: number;

	initialize(rect?: any, ..._args: any[]): any {
		Window_StatusBase.prototype.initialize.call(this, rect);
		this._item = null;
		this._pageIndex = 0;
		this.refresh();
	}

	refresh(..._args: any[]): any {
		this.contents.clear();
		if (this._item) {
			const x: any = this.itemPadding();
			this.drawPossession(x, 0);
			if (this.isEquipItem()) {
				const y: any = Math.floor(this.lineHeight() * 1.5);
				this.drawEquipInfo(x, y);
			}
		}
	}

	setItem(item?: any, ..._args: any[]): any {
		this._item = item;
		this.refresh();
	}

	isEquipItem(..._args: any[]): any {
		return DataManager.isWeapon(this._item) || DataManager.isArmor(this._item);
	}

	drawPossession(x?: any, y?: any, ..._args: any[]): any {
		const width: any = this.innerWidth - this.itemPadding() - x;
		const possessionWidth: any = this.textWidth("0000");
		this.changeTextColor(ColorManager.systemColor());
		this.drawText(TextManager.possession, x, y, width - possessionWidth);
		this.resetTextColor();
		this.drawText($gameParty.numItems(this._item), x, y, width, "right");
	}

	drawEquipInfo(x?: any, y?: any, ..._args: any[]): any {
		const members: any = this.statusMembers();
		for (let i: any = 0; i < members.length; i++) {
			const actorY: any = y + Math.floor(this.lineHeight() * i * 2.2);
			this.drawActorEquipInfo(x, actorY, members[i]);
		}
	}

	statusMembers(..._args: any[]): any {
		const start: any = this._pageIndex * this.pageSize();
		const end: any = start + this.pageSize();
		return $gameParty.members().slice(start, end);
	}

	pageSize(..._args: any[]): any {
		return 4;
	}

	maxPages(..._args: any[]): any {
		return Math.floor(($gameParty.size() + this.pageSize() - 1) / this.pageSize());
	}

	drawActorEquipInfo(x?: any, y?: any, actor?: any, ..._args: any[]): any {
		const item1: any = this.currentEquippedItem(actor, this._item.etypeId);
		const width: any = this.innerWidth - x - this.itemPadding();
		const enabled: any = actor.canEquip(this._item);
		this.changePaintOpacity(enabled);
		this.resetTextColor();
		this.drawText(actor.name(), x, y, width);
		if (enabled) {
			this.drawActorParamChange(x, y, actor, item1);
		}
		this.drawItemName(item1, x, y + this.lineHeight(), width);
		this.changePaintOpacity(true);
	}

	drawActorParamChange(x?: any, y?: any, _actor?: any, item1?: any, ..._args: any[]): any {
		const width: any = this.innerWidth - this.itemPadding() - x;
		const paramId: any = this.paramId();
		const change: any = this._item.params[paramId] - (item1 ? item1.params[paramId] : 0);
		this.changeTextColor(ColorManager.paramchangeTextColor(change));
		this.drawText((change > 0 ? "+" : "") + change, x, y, width, "right");
	}

	paramId(..._args: any[]): any {
		return DataManager.isWeapon(this._item) ? 2 : 3;
	}

	currentEquippedItem(actor?: any, etypeId?: any, ..._args: any[]): any {
		const list: any = [];
		const equips: any = actor.equips();
		const slots: any = actor.equipSlots();
		for (let i: any = 0; i < slots.length; i++) {
			if (slots[i] === etypeId) {
				list.push(equips[i]);
			}
		}
		const paramId: any = this.paramId();
		let worstParam: any = Number.MAX_VALUE;
		let worstItem: any = null;
		for (const item of list) {
			if (item && item.params[paramId] < worstParam) {
				worstParam = item.params[paramId];
				worstItem = item;
			}
		}
		return worstItem;
	}

	update(..._args: any[]): any {
		Window_StatusBase.prototype.update.call(this);
		this.updatePage();
	}

	updatePage(..._args: any[]): any {
		if (this.isPageChangeEnabled() && this.isPageChangeRequested()) {
			this.changePage();
		}
	}

	isPageChangeEnabled(..._args: any[]): any {
		return this.visible && this.maxPages() >= 2;
	}

	isPageChangeRequested(..._args: any[]): any {
		if (Input.isTriggered("shift")) {
			return true;
		}
		if (TouchInput.isTriggered() && this.isTouchedInsideFrame()) {
			return true;
		}
		return false;
	}

	changePage(..._args: any[]): any {
		this._pageIndex = (this._pageIndex + 1) % this.maxPages();
		this.refresh();
		this.playCursorSound();
	}
}
