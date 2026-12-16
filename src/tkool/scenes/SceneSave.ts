// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { DataManager } from "../managers/DataManager";
import { $gameSystem } from "../managers/globals";
import { SoundManager } from "../managers/SoundManager";
import { TextManager } from "../managers/TextManager";
import { Scene_File } from "./SceneFile";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Save extends Scene_File {
	[key: string]: any;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Save.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_File.prototype.initialize.call(this);
	}

	mode(..._args: any[]): any {
		return "save";
	}

	helpWindowText(..._args: any[]): any {
		return TextManager.saveMessage;
	}

	firstSavefileId(..._args: any[]): any {
		return $gameSystem.savefileId();
	}

	onSavefileOk(..._args: any[]): any {
		Scene_File.prototype.onSavefileOk.call(this);
		const savefileId: any = this.savefileId();
		if (this.isSavefileEnabled(savefileId)) {
			this.executeSave(savefileId);
		} else {
			this.onSaveFailure();
		}
	}

	executeSave(savefileId?: any, ..._args: any[]): any {
		$gameSystem.setSavefileId(savefileId);
		$gameSystem.onBeforeSave();
		DataManager.saveGame(savefileId)
			.then(() => this.onSaveSuccess())
			.catch(() => this.onSaveFailure());
	}

	onSaveSuccess(..._args: any[]): any {
		SoundManager.playSave();
		this.popScene();
	}

	onSaveFailure(..._args: any[]): any {
		SoundManager.playBuzzer();
		this.activateListWindow();
	}
}
