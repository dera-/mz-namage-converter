// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { ColorManager } from "../managers/ColorManager";
import { $gameMap } from "../managers/globals";
import { Window_Base } from "./WindowBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_MapName extends Window_Base {
	[key: string]: any;

	_showCount: number;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Base.prototype.initialize.call(this, rect);
		this.opacity = 0;
		this.contentsOpacity = 0;
		this._showCount = 0;
		this.refresh();
	}

	update(..._args: any[]): any {
		Window_Base.prototype.update.call(this);
		if (this._showCount > 0 && $gameMap.isNameDisplayEnabled()) {
			this.updateFadeIn();
			this._showCount--;
		} else {
			this.updateFadeOut();
		}
	}

	updateFadeIn(..._args: any[]): any {
		this.contentsOpacity += 16;
	}

	updateFadeOut(..._args: any[]): any {
		this.contentsOpacity -= 16;
	}

	open(..._args: any[]): any {
		this.refresh();
		this._showCount = 150;
	}

	close(..._args: any[]): any {
		this._showCount = 0;
	}

	refresh(..._args: any[]): any {
		this.contents.clear();
		if ($gameMap.displayName()) {
			const width: any = this.innerWidth;
			this.drawBackground(0, 0, width, this.lineHeight());
			this.drawText($gameMap.displayName(), 0, 0, width, "center");
		}
	}

	drawBackground(x?: any, y?: any, width?: any, height?: any, ..._args: any[]): any {
		const color1: any = ColorManager.dimColor1();
		const color2: any = ColorManager.dimColor2();
		const half: any = width / 2;
		this.contents.gradientFillRect(x, y, half, height, color2, color1);
		this.contents.gradientFillRect(x + half, y, half, height, color1, color2);
	}
}
