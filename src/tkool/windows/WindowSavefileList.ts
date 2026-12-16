import { DataManager } from "../managers/DataManager";
import { TextManager } from "../managers/TextManager";
import { Window_Selectable } from "./WindowSelectable";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_SavefileList extends Window_Selectable {
	[key: string]: any;

	_mode: string;

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this.activate();
		this._mode = null;
		this._autosave = false;
	}

	setMode(mode?: any, autosave?: any, ..._args: any[]): any {
		this._mode = mode;
		this._autosave = autosave;
		this.refresh();
	}

	maxItems(..._args: any[]): any {
		return DataManager.maxSavefiles() - (this._autosave ? 0 : 1);
	}

	numVisibleRows(..._args: any[]): any {
		return 5;
	}

	itemHeight(..._args: any[]): any {
		return Math.floor(this.innerHeight / this.numVisibleRows());
	}

	drawItem(index?: any, ..._args: any[]): any {
		const savefileId: any = this.indexToSavefileId(index);
		const info: any = DataManager.savefileInfo(savefileId);
		const rect: any = this.itemRectWithPadding(index);
		this.resetTextColor();
		this.changePaintOpacity(this.isEnabled(savefileId));
		this.drawTitle(savefileId, rect.x, rect.y + 4);
		if (info) {
			this.drawContents(info, rect);
		}
	}

	indexToSavefileId(index?: any, ..._args: any[]): any {
		return index + (this._autosave ? 0 : 1);
	}

	savefileIdToIndex(savefileId?: any, ..._args: any[]): any {
		return savefileId - (this._autosave ? 0 : 1);
	}

	isEnabled(savefileId?: any, ..._args: any[]): any {
		if (this._mode === "save") {
			return savefileId > 0;
		} else {
			return !!DataManager.savefileInfo(savefileId);
		}
	}

	savefileId(..._args: any[]): any {
		return this.indexToSavefileId(this.index());
	}

	selectSavefile(savefileId?: any, ..._args: any[]): any {
		const index: any = Math.max(0, this.savefileIdToIndex(savefileId));
		this.select(index);
		this.setTopRow(index - 2);
	}

	drawTitle(savefileId?: any, x?: any, y?: any, ..._args: any[]): any {
		if (savefileId === 0) {
			this.drawText(TextManager.autosave, x, y, 180);
		} else {
			this.drawText(TextManager.file + " " + savefileId, x, y, 180);
		}
	}

	drawContents(info?: any, rect?: any, ..._args: any[]): any {
		const bottom: any = rect.y + rect.height;
		if (rect.width >= 420) {
			this.drawPartyCharacters(info, rect.x + 220, bottom - 8);
		}
		const lineHeight: any = this.lineHeight();
		const y2: any = bottom - lineHeight - 4;
		if (y2 >= lineHeight) {
			this.drawPlaytime(info, rect.x, y2, rect.width);
		}
	}

	drawPartyCharacters(info?: any, x?: any, y?: any, ..._args: any[]): any {
		if (info.characters) {
			let characterX: any = x;
			for (const data of info.characters) {
				this.drawCharacter(data[0], data[1], characterX, y);
				characterX += 48;
			}
		}
	}

	drawPlaytime(info?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		if (info.playtime) {
			this.drawText(info.playtime, x, y, width, "right");
		}
	}

	playOkSound(..._args: any[]): any {
		//
	}
}
