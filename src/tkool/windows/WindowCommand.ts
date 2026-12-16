// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export interface Command {
	name: string;
	symbol: string;
	enabled: boolean;
	ext: any;
}

export class Window_Command extends Window_Selectable {
	[key: string]: any;

	_list: Command[];

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this.refresh();
		this.select(0);
		this.activate();
	}

	maxItems(..._args: any[]): any {
		return this._list.length;
	}

	clearCommandList(..._args: any[]): any {
		this._list = [];
	}

	makeCommandList(..._args: any[]): any {
		//
	}

	addCommand(name?: any, symbol?: any, enabled: any = true, ext: any = null, ..._args: any[]): any {
		this._list.push({ name: name, symbol: symbol, enabled: enabled, ext: ext });
	}

	commandName(index?: any, ..._args: any[]): any {
		return this._list[index].name;
	}

	commandSymbol(index?: any, ..._args: any[]): any {
		return this._list[index].symbol;
	}

	isCommandEnabled(index?: any, ..._args: any[]): any {
		return this._list[index].enabled;
	}

	currentData(..._args: any[]): any {
		return this.index() >= 0 ? this._list[this.index()] : null;
	}

	isCurrentItemEnabled(..._args: any[]): any {
		return this.currentData() ? this.currentData().enabled : false;
	}

	currentSymbol(..._args: any[]): any {
		return this.currentData() ? this.currentData().symbol : null;
	}

	currentExt(..._args: any[]): any {
		return this.currentData() ? this.currentData().ext : null;
	}

	findSymbol(symbol?: any, ..._args: any[]): any {
		return this._list.findIndex((item: any) => item.symbol === symbol);
	}

	selectSymbol(symbol?: any, ..._args: any[]): any {
		const index: any = this.findSymbol(symbol);
		if (index >= 0) {
			this.forceSelect(index);
		} else {
			this.forceSelect(0);
		}
	}

	findExt(ext?: any, ..._args: any[]): any {
		return this._list.findIndex((item: any) => item.ext === ext);
	}

	selectExt(ext?: any, ..._args: any[]): any {
		const index: any = this.findExt(ext);
		if (index >= 0) {
			this.forceSelect(index);
		} else {
			this.forceSelect(0);
		}
	}

	drawItem(index?: any, ..._args: any[]): any {
		const rect: any = this.itemLineRect(index);
		const align: any = this.itemTextAlign();
		this.resetTextColor();
		this.changePaintOpacity(this.isCommandEnabled(index));
		this.drawText(this.commandName(index), rect.x, rect.y, rect.width, align);
	}

	itemTextAlign(..._args: any[]): any {
		return "center";
	}

	isOkEnabled(..._args: any[]): any {
		return true;
	}

	callOkHandler(..._args: any[]): any {
		const symbol: any = this.currentSymbol();
		if (this.isHandled(symbol)) {
			this.callHandler(symbol);
		} else if (this.isHandled("ok")) {
			Window_Selectable.prototype.callOkHandler.call(this);
		} else {
			this.activate();
		}
	}

	refresh(..._args: any[]): any {
		this.clearCommandList();
		this.makeCommandList();
		Window_Selectable.prototype.refresh.call(this);
	}
}
