import { Utils } from "../core/Utils";
import { ConfigManager } from "../managers/ConfigManager";
import { TextManager } from "../managers/TextManager";
import { Window_Command } from "./WindowCommand";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_Options extends Window_Command {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Command.prototype.initialize.call(this, rect);
	}

	makeCommandList(..._args: any[]): any {
		this.addGeneralOptions();
		this.addVolumeOptions();
	}

	addGeneralOptions(..._args: any[]): any {
		this.addCommand(TextManager.alwaysDash, "alwaysDash");
		this.addCommand(TextManager.commandRemember, "commandRemember");
		this.addCommand(TextManager.touchUI, "touchUI");
	}

	addVolumeOptions(..._args: any[]): any {
		this.addCommand(TextManager.bgmVolume, "bgmVolume");
		this.addCommand(TextManager.bgsVolume, "bgsVolume");
		this.addCommand(TextManager.meVolume, "meVolume");
		this.addCommand(TextManager.seVolume, "seVolume");
	}

	drawItem(index?: any, ..._args: any[]): any {
		const title: any = this.commandName(index);
		const status: any = this.statusText(index);
		const rect: any = this.itemLineRect(index);
		const statusWidth: any = this.statusWidth();
		const titleWidth: any = rect.width - statusWidth;
		this.resetTextColor();
		this.changePaintOpacity(this.isCommandEnabled(index));
		this.drawText(title, rect.x, rect.y, titleWidth, "left");
		this.drawText(status, rect.x + titleWidth, rect.y, statusWidth, "right");
	}

	statusWidth(..._args: any[]): any {
		return 120;
	}

	statusText(index?: any, ..._args: any[]): any {
		const symbol: any = this.commandSymbol(index);
		const value: any = this.getConfigValue(symbol);
		if (this.isVolumeSymbol(symbol)) {
			return this.volumeStatusText(value);
		} else {
			return this.booleanStatusText(value);
		}
	}

	isVolumeSymbol(symbol?: any, ..._args: any[]): any {
		return symbol.includes("Volume");
	}

	booleanStatusText(value?: any, ..._args: any[]): any {
		return value ? "ON" : "OFF";
	}

	volumeStatusText(value?: any, ..._args: any[]): any {
		return value + "%";
	}

	processOk(..._args: any[]): any {
		const index: any = this.index();
		const symbol: any = this.commandSymbol(index);
		if (this.isVolumeSymbol(symbol)) {
			this.changeVolume(symbol, true, true);
		} else {
			this.changeValue(symbol, !this.getConfigValue(symbol));
		}
	}

	cursorRight(..._args: any[]): any {
		const index: any = this.index();
		const symbol: any = this.commandSymbol(index);
		if (this.isVolumeSymbol(symbol)) {
			this.changeVolume(symbol, true, false);
		} else {
			this.changeValue(symbol, true);
		}
	}

	cursorLeft(..._args: any[]): any {
		const index: any = this.index();
		const symbol: any = this.commandSymbol(index);
		if (this.isVolumeSymbol(symbol)) {
			this.changeVolume(symbol, false, false);
		} else {
			this.changeValue(symbol, false);
		}
	}

	changeVolume(symbol?: any, forward?: any, wrap?: any, ..._args: any[]): any {
		const lastValue: any = this.getConfigValue(symbol);
		const offset: any = this.volumeOffset();
		const value: any = lastValue + (forward ? offset : -offset);
		if (value > 100 && wrap) {
			this.changeValue(symbol, 0);
		} else {
			this.changeValue(symbol, Utils.clamp(value, 0, 100));
		}
	}

	volumeOffset(..._args: any[]): any {
		return 20;
	}

	changeValue(symbol?: any, value?: any, ..._args: any[]): any {
		const lastValue: any = this.getConfigValue(symbol);
		if (lastValue !== value) {
			this.setConfigValue(symbol, value);
			this.redrawItem(this.findSymbol(symbol));
			this.playCursorSound();
		}
	}

	getConfigValue(symbol?: any, ..._args: any[]): any {
		return (ConfigManager as any)[symbol];
	}

	setConfigValue(symbol?: any, volume?: any, ..._args: any[]): any {
		(ConfigManager as any)[symbol] = volume;
	}
}
