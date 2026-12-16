import { Graphics } from "../core/Graphics";
import { Utils } from "../core/Utils";
import { restoreGameObjects } from "./globals";
import {
	$dataArmors,
	$dataItems,
	$dataMap,
	$dataSkills,
	$dataSystem,
	$dataWeapons,
	$gameActors,
	$gameMap,
	$gameParty,
	$gamePlayer,
	$gameScreen,
	$gameSelfSwitches,
	$gameSwitches,
	$gameSystem,
	$gameTimer,
	$gameVariables,
	createGlobals,
	set$dataMap
} from "./globals";
import { ImageManager } from "./ImageManager";
import { StorageManager } from "./StorageManager";

export class DataManager {
	static _globalId: string = "RPGMV";

	static _lastAccessedId: number = 1;

	static _errorUrl: string = null;

	static _onReset: g.Trigger<void> = new g.Trigger<void>();

	static _requestedDataNames: Array<{ name: string; src: string }> = [];

	static _databaseFiles: Array<{ name: string; src: string }> = [
		{ name: "$dataActors", src: "Actors.json" },
		{ name: "$dataClasses", src: "Classes.json" },
		{ name: "$dataSkills", src: "Skills.json" },
		{ name: "$dataItems", src: "Items.json" },
		{ name: "$dataWeapons", src: "Weapons.json" },
		{ name: "$dataArmors", src: "Armors.json" },
		{ name: "$dataEnemies", src: "Enemies.json" },
		{ name: "$dataTroops", src: "Troops.json" },
		{ name: "$dataStates", src: "States.json" },
		{ name: "$dataAnimations", src: "Animations.json" },
		{ name: "$dataTilesets", src: "Tilesets.json" },
		{ name: "$dataCommonEvents", src: "CommonEvents.json" },
		{ name: "$dataSystem", src: "System.json" },
		{ name: "$dataMapInfos", src: "MapInfos.json" }
	];

	static _globalInfo: any[] = [];

	static _battleManager: any;

	static loadDatabase(..._args: any[]) {
		// const test = this.isBattleTest() || this.isEventTest();
		// const prefix = test ? "Test_" : "";
		const prefix: any = "";
		for (let i: any = 0; i < this._databaseFiles.length; i++) {
			const name: any = this._databaseFiles[i].name;
			const src: any = this._databaseFiles[i].src;
			this.loadDataFile(name, prefix + src);
		}
		// if (this.isEventTest()) {
		// 	this.loadDataFile("$testEvent", prefix + "Event.json");
		// }
	}

	static loadDataFile(name: string, src: string, ..._args: any[]) {
		// var xhr = new XMLHttpRequest();
		// var url = 'data/' + src;
		// xhr.open('GET', url);
		// xhr.overrideMimeType('application/json');
		// xhr.onload = function() {
		// 	if (xhr.status < 400) {
		// 		window[name] = JSON.parse(xhr.responseText);
		// 		console.log("DataManager loaded: " + name);
		// 		DataManager.onLoad(window[name]);
		// 	}
		// };
		// xhr.onerror = this._mapLoader || function() {
		// 	DataManager._errorUrl = DataManager._errorUrl || url;
		// };
		// window[name] = null;
		// xhr.send();

		// TODO: なんとかして放り込む
		// window[name] = JSON.parse(xhr.responseText);

		this._requestedDataNames.push({ name: name, src: src });
	}

	static isDatabaseLoaded(..._args: any[]) {
		// this.checkError();
		// for (let i = 0; i < this._databaseFiles.length; i++) {
		// 	if (!window[this._databaseFiles[i].name]) {
		// 		return false;
		// 	}
		// }
		return true;
	}

	static loadMapData(mapId: number, ..._args: any[]) {
		if (mapId > 0) {
			// const filename = 'Map%1.json'.format(mapId.padZero(3));
			let padded: any = mapId + "";
			for (let i: any = padded.length; i < 3; i++) {
				padded = "0" + padded;
			}
			const filename: any = "Map" + padded + ".json";
			// this._mapLoader = ResourceHandler.createLoader('data/' + filename, this.loadDataFile.bind(this, '$dataMap', filename));
			this.loadDataFile("$dataMap", filename);
		} else {
			this.makeEmptyMap();
		}
	}

	static makeEmptyMap(..._args: any[]) {
		const dataMap: any = {};
		dataMap.data = [];
		dataMap.events = [];
		dataMap.width = 100;
		dataMap.height = 100;
		dataMap.scrollType = 3;
		set$dataMap(dataMap);
	}

	static isMapLoaded(..._args: any[]) {
		this.checkError();
		return !!$dataMap;
	}

	static onLoad(object?: any, ..._args: any[]): any {
		if (this.isMapObject(object)) {
			this.extractMetadata(object);
			this.extractArrayMetadata(object.events);
		} else {
			this.extractArrayMetadata(object);
		}
	}

	static extractMetadata(data?: any, ..._args: any[]): any {
		const regExp: any = /<([^<>:]+)(:?)([^>]*)>/g;
		data.meta = {};
		for (;;) {
			const match: any = regExp.exec(data.note);
			if (match) {
				if (match[2] === ":") {
					data.meta[match[1]] = match[3];
				} else {
					data.meta[match[1]] = true;
				}
			} else {
				break;
			}
		}
	}

	static checkError(..._args: any[]) {
		if (DataManager._errorUrl) {
			throw new Error("Failed to load: " + DataManager._errorUrl);
		}
	}

	static isBattleTest(..._args: any[]): any {
		return Utils.isOptionValid("btest");
	}

	static isEventTest(..._args: any[]): any {
		return Utils.isOptionValid("etest");
	}

	static isSkill(item?: any, ..._args: any[]): any {
		return item && $dataSkills.includes(item);
	}

	static isItem(item?: any, ..._args: any[]): any {
		return item && $dataItems.includes(item);
	}

	static isWeapon(item?: any, ..._args: any[]): any {
		return item && $dataWeapons.includes(item);
	}

	static isArmor(item?: any, ..._args: any[]): any {
		return item && $dataArmors.includes(item);
	}

	static createGameObjects(..._args: any[]): any {
		createGlobals();
		this._onReset.fire();
	}

	static setupNewGame(..._args: any[]): any {
		this.createGameObjects();
		this.selectSavefileForNewGame();
		$gameParty.setupStartingMembers();
		$gamePlayer.setupForNewGame();
		Graphics.frameCount = 0;
	}

	static setupBattleTest(..._args: any[]): any {
		this.createGameObjects();
		$gameParty.setupBattleTest();
		this._battleManager.setup($dataSystem.testTroopId, true, false);
		this._battleManager.setBattleTest(true);
		this._battleManager.playBattleBgm();
	}

	static setupEventTest(..._args: any[]): any {
		this.createGameObjects();
		this.selectSavefileForNewGame();
		$gameParty.setupStartingMembers();
		$gamePlayer.reserveTransfer(-1, 8, 6);
		$gamePlayer.setTransparent(false);
	}

	static loadGlobalInfo(..._args: any[]): any {
		StorageManager.loadObject("global")
			.then((globalInfo: any) => {
				this._globalInfo = globalInfo;
				this.removeInvalidGlobalInfo();
				return 0;
			})
			.catch(() => {
				this._globalInfo = [];
			});
	}

	static saveGlobalInfo(..._args: any[]): any {
		StorageManager.saveObject("global", this._globalInfo);
	}

	static isThisGameFile(savefileId: number, ..._args: any[]) {
		const globalInfo: any = this.loadGlobalInfo();
		if (globalInfo && globalInfo[savefileId]) {
			if (StorageManager.isLocalMode()) {
				return true;
			} else {
				const savefile: any = globalInfo[savefileId];
				return savefile.globalId === this._globalId && savefile.title === $dataSystem.gameTitle;
			}
		} else {
			return false;
		}
	}

	static isAnySavefileExists(..._args: any[]): any {
		return this._globalInfo.some((x: any) => x);
	}

	static latestSavefileId(..._args: any[]): any {
		const globalInfo: any = this._globalInfo;
		const validInfo: any = globalInfo.slice(1).filter((x: any) => x);
		const latest: any = Math.max(...validInfo.map((x: any) => x.timestamp));
		const index: any = globalInfo.findIndex((x: any) => x && x.timestamp === latest);
		return index > 0 ? index : 0;
	}

	static loadAllSavefileImages(..._args: any[]): any {
		for (const info of this._globalInfo.filter((x: any) => x)) {
			this.loadSavefileImages(info);
		}
	}

	static loadSavefileImages(info?: any, ..._args: any[]): any {
		if (info.characters && Symbol.iterator in info.characters) {
			for (const character of info.characters) {
				ImageManager.loadCharacter(character[0]);
			}
		}
		if (info.faces && Symbol.iterator in info.faces) {
			for (const face of info.faces) {
				ImageManager.loadFace(face[0]);
			}
		}
	}

	static maxSavefiles(..._args: any[]): any {
		return 20;
	}

	static saveGame(savefileId?: any, ..._args: any[]): any {
		const contents: any = this.makeSaveContents();
		const saveName: any = this.makeSavename(savefileId);
		return StorageManager.saveObject(saveName, contents).then(() => {
			this._globalInfo[savefileId] = this.makeSavefileInfo();
			this.saveGlobalInfo();
			return 0;
		});
	}

	static loadGame(savefileId?: any, ..._args: any[]): any {
		const saveName: any = this.makeSavename(savefileId);
		return StorageManager.loadObject(saveName).then((contents: any) => {
			this.createGameObjects();
			this.extractSaveContents(contents);
			this.correctDataErrors();
			return 0;
		});
	}

	static loadSavefileInfo(savefileId: number, ..._args: any[]) {
		const globalInfo: any = this.loadGlobalInfo();
		return globalInfo && globalInfo[savefileId] ? globalInfo[savefileId] : null;
	}

	static lastAccessedSavefileId(..._args: any[]) {
		return this._lastAccessedId;
	}

	static saveGameWithoutRescue(_savefileId: number, ..._args: any[]) {
		// const json = JsonEx.stringify(this.makeSaveContents());
		// if (json.length >= 200000) {
		// 	console.warn("Save data too big!");
		// }
		// StorageManager.save(savefileId, json);
		// this._lastAccessedId = savefileId;
		// const globalInfo = this.loadGlobalInfo() || [];
		// globalInfo[savefileId] = this.makeSavefileInfo();
		// this.saveGlobalInfo(globalInfo);
		return false;
	}

	static loadGameWithoutRescue(_savefileId: number, ..._args: any[]) {
		// const globalInfo = this.loadGlobalInfo();
		// if (this.isThisGameFile(savefileId)) {
		// 	const json = StorageManager.load(savefileId);
		// 	this.createGameObjects();
		// 	this.extractSaveContents(JsonEx.parse(json));
		// 	this._lastAccessedId = savefileId;
		// 	return true;
		// } else {
		// 	return false;
		// }
		return false;
	}

	static selectSavefileForNewGame(..._args: any[]): any {
		const emptySavefileId: any = this.emptySavefileId();
		const earliestSavefileId: any = this.earliestSavefileId();
		if (emptySavefileId > 0) {
			$gameSystem.setSavefileId(emptySavefileId);
		} else {
			$gameSystem.setSavefileId(earliestSavefileId);
		}
	}

	static makeSavefileInfo(..._args: any[]): any {
		const info: any = {};
		info.title = $dataSystem.gameTitle;
		info.characters = $gameParty.charactersForSavefile();
		info.faces = $gameParty.facesForSavefile();
		info.playtime = $gameSystem.playtimeText();
		info.timestamp = Date.now();
		return info;
	}

	static makeSaveContents(..._args: any[]): any {
		// A save data does not contain $gameTemp, $gameMessage, and $gameTroop.
		const contents: any = {};
		contents.system = $gameSystem;
		contents.screen = $gameScreen;
		contents.timer = $gameTimer;
		contents.switches = $gameSwitches;
		contents.variables = $gameVariables;
		contents.selfSwitches = $gameSelfSwitches;
		contents.actors = $gameActors;
		contents.party = $gameParty;
		contents.map = $gameMap;
		contents.player = $gamePlayer;
		return contents;
	}

	static extractSaveContents(contents?: any, ..._args: any[]): any {
		restoreGameObjects(contents);
		this._onReset.fire();
	}

	static isMZ(..._args: any[]): boolean {
		return true;
	}

	static removeInvalidGlobalInfo(..._args: any[]): any {
		const globalInfo: any = this._globalInfo;
		for (const info of globalInfo) {
			const savefileId: any = globalInfo.indexOf(info);
			if (!this.savefileExists(savefileId)) {
				delete globalInfo[savefileId];
			}
		}
	}

	static isGlobalInfoLoaded(..._args: any[]): any {
		return !!this._globalInfo;
	}

	static isMapObject(object?: any, ..._args: any[]): any {
		return !!(object.data && object.events);
	}

	static extractArrayMetadata(array?: any, ..._args: any[]): any {
		if (Array.isArray(array)) {
			for (const data of array) {
				if (data && "note" in data) {
					this.extractMetadata(data);
				}
			}
		}
	}

	static isTitleSkip(..._args: any[]): any {
		return Utils.isOptionValid("tskip");
	}

	static earliestSavefileId(..._args: any[]): any {
		const globalInfo: any = this._globalInfo;
		const validInfo: any = globalInfo.slice(1).filter((x: any) => x);
		const earliest: any = Math.min(...validInfo.map((x: any) => x.timestamp));
		const index: any = globalInfo.findIndex((x: any) => x && x.timestamp === earliest);
		return index > 0 ? index : 0;
	}

	static emptySavefileId(..._args: any[]): any {
		const globalInfo: any = this._globalInfo;
		const maxSavefiles: any = this.maxSavefiles();
		if (globalInfo.length < maxSavefiles) {
			return Math.max(1, globalInfo.length);
		} else {
			const index: any = globalInfo.slice(1).findIndex((x: any) => !x);
			return index >= 0 ? index + 1 : -1;
		}
	}

	static savefileInfo(savefileId?: any, ..._args: any[]): any {
		const globalInfo: any = this._globalInfo;
		return globalInfo[savefileId] ? globalInfo[savefileId] : null;
	}

	static savefileExists(savefileId?: any, ..._args: any[]): any {
		const saveName: any = this.makeSavename(savefileId);
		return StorageManager.exists(saveName);
	}

	static makeSavename(savefileId?: any, ..._args: any[]): any {
		return Utils.format("file%1", savefileId);
	}

	static correctDataErrors(..._args: any[]): any {
		$gameParty.removeInvalidMembers();
	}
}
