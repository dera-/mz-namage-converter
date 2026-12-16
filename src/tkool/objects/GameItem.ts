// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { DataManager } from "../managers/DataManager";
import { $dataSkills, $dataItems, $dataWeapons, $dataArmors } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Item {
	[key: string]: any;

	message1: string;

	message2: string;

	name: string;

	_dataClass: string;

	_itemId: number;

	constructor(item?: any, ..._args: any[]) {
		this.initialize(item);
	}

	initialize(item?: any, ..._args: any[]): any {
		this._dataClass = "";
		this._itemId = 0;
		if (item) {
			this.setObject(item);
		}
	}

	isSkill(..._args: any[]): any {
		return this._dataClass === "skill";
	}

	isItem(..._args: any[]): any {
		return this._dataClass === "item";
	}

	isUsableItem(..._args: any[]): any {
		return this.isSkill() || this.isItem();
	}

	isWeapon(..._args: any[]): any {
		return this._dataClass === "weapon";
	}

	isArmor(..._args: any[]): any {
		return this._dataClass === "armor";
	}

	isEquipItem(..._args: any[]): any {
		return this.isWeapon() || this.isArmor();
	}

	isNull(..._args: any[]): any {
		return this._dataClass === "";
	}

	itemId(..._args: any[]): any {
		return this._itemId;
	}

	object(..._args: any[]): any {
		if (this.isSkill()) {
			return $dataSkills[this._itemId];
		} else if (this.isItem()) {
			return $dataItems[this._itemId];
		} else if (this.isWeapon()) {
			return $dataWeapons[this._itemId];
		} else if (this.isArmor()) {
			return $dataArmors[this._itemId];
		} else {
			return null;
		}
	}

	setObject(item?: any, ..._args: any[]): any {
		if (DataManager.isSkill(item)) {
			this._dataClass = "skill";
		} else if (DataManager.isItem(item)) {
			this._dataClass = "item";
		} else if (DataManager.isWeapon(item)) {
			this._dataClass = "weapon";
		} else if (DataManager.isArmor(item)) {
			this._dataClass = "armor";
		} else {
			this._dataClass = "";
		}
		this._itemId = item ? item.id : 0;
	}

	setEquip(isWeapon?: any, itemId?: any, ..._args: any[]): any {
		this._dataClass = isWeapon ? "weapon" : "armor";
		this._itemId = itemId;
	}
}
