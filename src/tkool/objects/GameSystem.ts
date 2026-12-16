// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Utils } from "../core/Utils";
import { AudioManager } from "../managers/AudioManager";
import { $dataMap, $dataSystem, set$gameSystemFactory } from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_System {
	[key: string]: any;

	_saveEnabled: boolean;

	_menuEnabled: boolean;

	_encounterEnabled: boolean;

	_formationEnabled: boolean;

	_battleCount: number;

	_winCount: number;

	_escapeCount: number;

	_saveCount: number;

	_versionId: number;

	_framesOnSave: number;

	_bgmOnSave: any;

	_bgsOnSave: any;

	_windowTone: any;

	_battleBgm: any;

	_victoryMe: any;

	_defeatMe: any;

	_savedBgm: any;

	_walkingBgm: any;

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this._saveEnabled = true;
		this._menuEnabled = true;
		this._encounterEnabled = true;
		this._formationEnabled = true;
		this._battleCount = 0;
		this._winCount = 0;
		this._escapeCount = 0;
		this._saveCount = 0;
		this._versionId = 0;
		this._savefileId = 0;
		this._framesOnSave = 0;
		this._bgmOnSave = null;
		this._bgsOnSave = null;
		this._windowTone = null;
		this._battleBgm = null;
		this._victoryMe = null;
		this._defeatMe = null;
		this._savedBgm = null;
		this._walkingBgm = null;
	}

	isJapanese(..._args: any[]): any {
		return $dataSystem.locale.match(/^ja/);
	}

	isChinese(..._args: any[]): any {
		return $dataSystem.locale.match(/^zh/);
	}

	isKorean(..._args: any[]): any {
		return $dataSystem.locale.match(/^ko/);
	}

	isCJK(..._args: any[]): any {
		return $dataSystem.locale.match(/^(ja|zh|ko)/);
	}

	isRussian(..._args: any[]): any {
		return $dataSystem.locale.match(/^ru/);
	}

	isSideView(..._args: any[]): any {
		return $dataSystem.optSideView;
	}

	isAutosaveEnabled(..._args: any[]): any {
		return $dataSystem.optAutosave;
	}

	isMessageSkipEnabled(..._args: any[]): any {
		return $dataSystem.optMessageSkip;
	}

	isSaveEnabled(..._args: any[]): any {
		return this._saveEnabled;
	}

	disableSave(..._args: any[]): any {
		this._saveEnabled = false;
	}

	enableSave(..._args: any[]): any {
		this._saveEnabled = true;
	}

	isMenuEnabled(..._args: any[]): any {
		return this._menuEnabled;
	}

	disableMenu(..._args: any[]): any {
		this._menuEnabled = false;
	}

	enableMenu(..._args: any[]): any {
		this._menuEnabled = true;
	}

	isEncounterEnabled(..._args: any[]): any {
		return this._encounterEnabled;
	}

	disableEncounter(..._args: any[]): any {
		this._encounterEnabled = false;
	}

	enableEncounter(..._args: any[]): any {
		this._encounterEnabled = true;
	}

	isFormationEnabled(..._args: any[]): any {
		return this._formationEnabled;
	}

	disableFormation(..._args: any[]): any {
		this._formationEnabled = false;
	}

	enableFormation(..._args: any[]): any {
		this._formationEnabled = true;
	}

	battleCount(..._args: any[]): any {
		return this._battleCount;
	}

	winCount(..._args: any[]): any {
		return this._winCount;
	}

	escapeCount(..._args: any[]): any {
		return this._escapeCount;
	}

	saveCount(..._args: any[]): any {
		return this._saveCount;
	}

	versionId(..._args: any[]): any {
		return this._versionId;
	}

	savefileId(..._args: any[]): any {
		return this._savefileId || 0;
	}

	setSavefileId(savefileId?: any, ..._args: any[]): any {
		this._savefileId = savefileId;
	}

	windowTone(..._args: any[]): any {
		return this._windowTone || $dataSystem.windowTone;
	}

	setWindowTone(value?: any, ..._args: any[]): any {
		this._windowTone = value;
	}

	battleBgm(..._args: any[]): any {
		return this._battleBgm || $dataSystem.battleBgm;
	}

	setBattleBgm(value?: any, ..._args: any[]): any {
		this._battleBgm = value;
	}

	victoryMe(..._args: any[]): any {
		return this._victoryMe || $dataSystem.victoryMe;
	}

	setVictoryMe(value?: any, ..._args: any[]): any {
		this._victoryMe = value;
	}

	defeatMe(..._args: any[]): any {
		return this._defeatMe || $dataSystem.defeatMe;
	}

	setDefeatMe(value?: any, ..._args: any[]): any {
		this._defeatMe = value;
	}

	onBattleStart(..._args: any[]): any {
		this._battleCount++;
	}

	onBattleWin(..._args: any[]): any {
		this._winCount++;
	}

	onBattleEscape(..._args: any[]): any {
		this._escapeCount++;
	}

	onBeforeSave(..._args: any[]): any {
		this._saveCount++;
		this._versionId = $dataSystem.versionId;
		this._framesOnSave = Graphics.frameCount;
		this._bgmOnSave = AudioManager.saveBgm();
		this._bgsOnSave = AudioManager.saveBgs();
	}

	onAfterLoad(..._args: any[]): any {
		Graphics.frameCount = this._framesOnSave;
		AudioManager.playBgm(this._bgmOnSave);
		AudioManager.playBgs(this._bgsOnSave);
	}

	playtime(..._args: any[]): any {
		return Math.floor(Graphics.frameCount / 60);
	}

	playtimeText(..._args: any[]): any {
		const hour: any = Math.floor(this.playtime() / 60 / 60);
		const min: any = Math.floor(this.playtime() / 60) % 60;
		const sec: any = this.playtime() % 60;
		return Utils.padZero(hour, 2) + ":" + Utils.padZero(min, 2) + ":" + Utils.padZero(sec, 2);
	}

	saveBgm(..._args: any[]): any {
		this._savedBgm = AudioManager.saveBgm();
	}

	replayBgm(..._args: any[]): any {
		if (this._savedBgm) {
			AudioManager.replayBgm(this._savedBgm);
		}
	}

	saveWalkingBgm(..._args: any[]): any {
		this._walkingBgm = AudioManager.saveBgm();
	}

	replayWalkingBgm(..._args: any[]): any {
		if (this._walkingBgm) {
			AudioManager.playBgm(this._walkingBgm);
		}
	}

	saveWalkingBgm2(..._args: any[]): any {
		this._walkingBgm = $dataMap.bgm;
	}

	mainFontFace(..._args: any[]): any {
		return "rmmz-mainfont, " + $dataSystem.advanced.fallbackFonts;
	}

	numberFontFace(..._args: any[]): any {
		return "rmmz-numberfont, " + this.mainFontFace();
	}

	mainFontSize(..._args: any[]): any {
		return $dataSystem.advanced.fontSize;
	}

	windowPadding(..._args: any[]): any {
		return 12;
	}

	windowOpacity(..._args: any[]): any {
		return $dataSystem.advanced.windowOpacity;
	}
}

set$gameSystemFactory(() => {
	return new Game_System();
});
