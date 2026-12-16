// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { DataManager } from "../managers/DataManager";
import { $dataSystem, $gameMap, $gamePlayer, $gameSystem } from "../managers/globals";
import { SceneManager } from "../managers/SceneManager";
import { SoundManager } from "../managers/SoundManager";
import { TextManager } from "../managers/TextManager";
import { Scene_File } from "./SceneFile";
import { Scene_Map } from "./SceneMap";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Load extends Scene_File {
	[key: string]: any;

	_loadSuccess: boolean;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Load.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_File.prototype.initialize.call(this);
		this._loadSuccess = false;
	}

	terminate(..._args: any[]): any {
		Scene_File.prototype.terminate.call(this);
		if (this._loadSuccess) {
			$gameSystem.onAfterLoad();
		}
	}

	mode(..._args: any[]): any {
		return "load";
	}

	helpWindowText(..._args: any[]): any {
		return TextManager.loadMessage;
	}

	firstSavefileId(..._args: any[]): any {
		return DataManager.latestSavefileId();
	}

	onSavefileOk(..._args: any[]): any {
		Scene_File.prototype.onSavefileOk.call(this);
		const savefileId: any = this.savefileId();
		if (this.isSavefileEnabled(savefileId)) {
			this.executeLoad(savefileId);
		} else {
			this.onLoadFailure();
		}
	}

	executeLoad(savefileId?: any, ..._args: any[]): any {
		DataManager.loadGame(savefileId)
			.then(() => this.onLoadSuccess())
			.catch(() => this.onLoadFailure());
	}

	onLoadSuccess(..._args: any[]): any {
		SoundManager.playLoad();
		this.fadeOutAll();
		this.reloadMapIfUpdated();
		SceneManager.goto(Scene_Map);
		this._loadSuccess = true;
	}

	onLoadFailure(..._args: any[]): any {
		SoundManager.playBuzzer();
		this.activateListWindow();
	}

	reloadMapIfUpdated(..._args: any[]): any {
		if ($gameSystem.versionId() !== $dataSystem.versionId) {
			const mapId: any = $gameMap.mapId();
			const x: any = $gamePlayer.x;
			const y: any = $gamePlayer.y;
			const d: any = $gamePlayer.direction();
			$gamePlayer.reserveTransfer(mapId, x, y, d, 0);
			$gamePlayer.requestMapReload();
		}
	}
}
