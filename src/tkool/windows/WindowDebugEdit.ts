// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Input } from "../core/Input";
import { Utils } from "../core/Utils";
import { $dataSystem } from "../managers/globals";
import { $gameSwitches } from "../managers/globals";
import { $gameVariables } from "../managers/globals";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_DebugEdit extends Window_Selectable {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this._mode = "switch";
		this._topId = 1;
		this.refresh();
	}

	maxItems(..._args: any[]): any {
		return 10;
	}

	drawItem(index?: any, ..._args: any[]): any {
		const dataId: any = this._topId + index;
		const idText: any = Utils.padZero(dataId, 4) + ":";
		const idWidth: any = this.textWidth(idText);
		const statusWidth: any = this.textWidth("-00000000");
		const name: any = this.itemName(dataId);
		const status: any = this.itemStatus(dataId);
		const rect: any = this.itemLineRect(index);
		this.resetTextColor();
		this.drawText(idText, rect.x, rect.y, rect.width);
		rect.x += idWidth;
		rect.width -= idWidth + statusWidth;
		this.drawText(name, rect.x, rect.y, rect.width);
		this.drawText(status, rect.x + rect.width, rect.y, statusWidth, "right");
	}

	itemName(dataId?: any, ..._args: any[]): any {
		if (this._mode === "switch") {
			return $dataSystem.switches[dataId];
		} else {
			return $dataSystem.variables[dataId];
		}
	}

	itemStatus(dataId?: any, ..._args: any[]): any {
		if (this._mode === "switch") {
			return $gameSwitches.value(dataId) ? "[ON]" : "[OFF]";
		} else {
			return String($gameVariables.value(dataId));
		}
	}

	setMode(mode?: any, ..._args: any[]): any {
		if (this._mode !== mode) {
			this._mode = mode;
			this.refresh();
		}
	}

	setTopId(id?: any, ..._args: any[]): any {
		if (this._topId !== id) {
			this._topId = id;
			this.refresh();
		}
	}

	currentId(..._args: any[]): any {
		return this._topId + this.index();
	}

	update(..._args: any[]): any {
		Window_Selectable.prototype.update.call(this);
		if (this.active) {
			if (this._mode === "switch") {
				this.updateSwitch();
			} else {
				this.updateVariable();
			}
		}
	}

	updateSwitch(..._args: any[]): any {
		if (Input.isRepeated("ok")) {
			const switchId: any = this.currentId();
			this.playCursorSound();
			$gameSwitches.setValue(switchId, !$gameSwitches.value(switchId));
			this.redrawCurrentItem();
		}
	}

	updateVariable(..._args: any[]): any {
		const variableId: any = this.currentId();
		const value: any = $gameVariables.value(variableId);
		if (typeof value === "number") {
			const newValue: any = value + this.deltaForVariable();
			if (value !== newValue) {
				$gameVariables.setValue(variableId, newValue);
				this.playCursorSound();
				this.redrawCurrentItem();
			}
		}
	}

	deltaForVariable(..._args: any[]): any {
		if (Input.isRepeated("right")) {
			return 1;
		} else if (Input.isRepeated("left")) {
			return -1;
		} else if (Input.isRepeated("pagedown")) {
			return 10;
		} else if (Input.isRepeated("pageup")) {
			return -10;
		}
		return 0;
	}
}
