// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Input } from "../core/Input";
import { Utils } from "../core/Utils";
import { $dataSystem } from "../managers/globals";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_DebugRange extends Window_Selectable {
	static lastTopRow: any;

	static lastIndex: any;

	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		this._maxSwitches = Math.ceil(($dataSystem.switches.length - 1) / 10);
		this._maxVariables = Math.ceil(($dataSystem.variables.length - 1) / 10);
		Window_Selectable.prototype.initialize.call(this, rect);
		this.refresh();
		this.setTopRow(Window_DebugRange.lastTopRow);
		this.select(Window_DebugRange.lastIndex);
		this.activate();
	}

	maxItems(..._args: any[]): any {
		return this._maxSwitches + this._maxVariables;
	}

	update(..._args: any[]): any {
		Window_Selectable.prototype.update.call(this);
		if (this._editWindow) {
			const index: any = this.index();
			this._editWindow.setMode(this.mode(index));
			this._editWindow.setTopId(this.topId(index));
		}
	}

	mode(index?: any, ..._args: any[]): any {
		return this.isSwitchMode(index) ? "switch" : "variable";
	}

	topId(index?: any, ..._args: any[]): any {
		if (this.isSwitchMode(index)) {
			return index * 10 + 1;
		} else {
			return (index - this._maxSwitches) * 10 + 1;
		}
	}

	isSwitchMode(index?: any, ..._args: any[]): any {
		return index < this._maxSwitches;
	}

	drawItem(index?: any, ..._args: any[]): any {
		const rect: any = this.itemLineRect(index);
		const c: any = this.isSwitchMode(index) ? "S" : "V";
		const start: any = this.topId(index);
		const end: any = start + 9;
		const text: any = c + " [" + Utils.padZero(start, 4) + "-" + Utils.padZero(end, 4) + "]";
		this.drawText(text, rect.x, rect.y, rect.width);
	}

	isCancelTriggered(..._args: any[]): any {
		return Window_Selectable.prototype.isCancelTriggered() || Input.isTriggered("debug");
	}

	processCancel(..._args: any[]): any {
		Window_Selectable.prototype.processCancel.call(this);
		Window_DebugRange.lastTopRow = this.topRow();
		Window_DebugRange.lastIndex = this.index();
	}

	setEditWindow(editWindow?: any, ..._args: any[]): any {
		this._editWindow = editWindow;
	}
}
