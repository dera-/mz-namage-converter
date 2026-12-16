import { Window_Base } from "./WindowBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_Help extends Window_Base {
	[key: string]: any;

	_text: string;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Base.prototype.initialize.call(this, rect);
		this._text = "";
	}

	setText(text?: any, ..._args: any[]): any {
		if (this._text !== text) {
			this._text = text;
			this.refresh();
		}
	}

	clear(..._args: any[]): any {
		this.setText("");
	}

	setItem(item?: any, ..._args: any[]): any {
		this.setText(item ? item.description : "");
	}

	refresh(..._args: any[]): any {
		const rect: any = this.baseTextRect();
		this.contents.clear();
		this.drawTextEx(this._text, rect.x, rect.y, rect.width);
	}
}
