import { Graphics as Graphics_ } from "../core/Graphics";
import { Input } from "../core/Input";
import { JsonEx as JsonEx_ } from "../core/JsonEx";
import { Tilemap as Tilemap_ } from "../core/Tilemap";
import { TouchInput as TouchInput_ } from "../core/TouchInput";
import { Utils as Utils_ } from "../core/Utils";
import { Video } from "../core/Video";
import { AudioManager as AudioManager_ } from "../managers/AudioManager";
import { BattleManager as BattleManager_ } from "../managers/BattleManager";
import { DataManager as DataManager_ } from "../managers/DataManager";
import {
	$gameSystem as $gameSystem_,
	$gameSwitches as $gameSwitches_,
	$gameMessage as $gameMessage_,
	$gamePlayer as $gamePlayer_,
	$dataCommonEvents as $dataCommonEvents_,
	$gameVariables as $gameVariables_,
	$dataTilesets as $dataTilesets_,
	$gameMap as $gameMap_,
	$gameTemp as $gameTemp_,
	$dataEnemies as $dataEnemies_,
	$gameActors as $gameActors_,
	$dataAnimations as $dataAnimations_,
	$gameParty as $gameParty_,
	$gameTroop as $gameTroop_,
	$gameTimer as $gameTimer_,
	$gameSelfSwitches as $gameSelfSwitches_,
	$dataClasses as $dataClasses_,
	$dataWeapons as $dataWeapons_,
	$dataArmors as $dataArmors_,
	$dataItems as $dataItems_,
	$gameScreen as $gameScreen_,
	$dataTroops as $dataTroops_,
	$dataActors as $dataActors_,
	$dataSkills as $dataSkills_,
	$dataStates as $dataStates_,
	$dataSystem as $dataSystem_,
	$dataMapInfos as $dataMapInfos_,
	$dataMap as $dataMap_
} from "../managers/globals";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { ImageManager as ImageManager_ } from "../managers/ImageManager";
import { PluginManager } from "../managers/PluginManager";
import { SceneManager as SceneManager_ } from "../managers/SceneManager";
import { SoundManager as SoundManager_ } from "../managers/SoundManager";
import { TextManager as TextManager_ } from "../managers/TextManager";
import { Point } from "../PIXI/Point";
import { Scene_Battle } from "../scenes/SceneBattle";
import { Scene_Gameover } from "../scenes/SceneGameOver";
import { Scene_Menu } from "../scenes/SceneMenu";
import { Scene_Name } from "../scenes/SceneName";
import { Scene_Save } from "../scenes/SceneSave";
import { Scene_Shop } from "../scenes/SceneShop";
import { Scene_Title } from "../scenes/SceneTitle";
import { Window_MenuCommand } from "../windows/WindowMenuCommand";
import { Game_Character } from "./GameCharacter";

// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

// これらの変数(GameObject)はツクールのスクリプトで利用される可能性があるため、exportせずクラスの外で変数定義
/* eslint-disable @typescript-eslint/no-unused-vars */
let $gameVariables: typeof $gameVariables_;
let $gameSystem: typeof $gameSystem_;
let $gameSwitches: typeof $gameSwitches_;
let $gameMessage: typeof $gameMessage_;
let $gamePlayer: typeof $gamePlayer_;
let $dataCommonEvents: typeof $dataCommonEvents_;
let $dataTilesets: typeof $dataTilesets_;
let $gameMap: typeof $gameMap_;
let $gameTemp: typeof $gameTemp_;
let $dataEnemies: typeof $dataEnemies_;
let $gameActors: typeof $gameActors_;
let $dataAnimations: typeof $dataAnimations_;
let $gameParty: typeof $gameParty_;
let $gameTroop: typeof $gameTroop_;
let $gameTimer: typeof $gameTimer_;
let $gameSelfSwitches: typeof $gameSelfSwitches_;
let $dataClasses: typeof $dataClasses_;
let $dataWeapons: typeof $dataWeapons_;
let $dataArmors: typeof $dataArmors_;
let $dataItems: typeof $dataItems_;
let $gameScreen: typeof $gameScreen_;
let $dataTroops: typeof $dataTroops_;
let $dataActors: typeof $dataActors_;
let $dataSkills: typeof $dataSkills_;
let $dataStates: typeof $dataStates_;
let $dataSystem: typeof $dataSystem_;
let $dataMapInfos: typeof $dataMapInfos_;
let $dataMap: typeof $dataMap_;
// これらの変数はツクールのスクリプトでグローバルなクラス名として利用される想定なので、変数の命名規則からは例外的に外すものとする
/* eslint-disable  @typescript-eslint/naming-convention */
let Graphics: typeof Graphics_;
let JsonEx: typeof JsonEx_;
let Tilemap: typeof Tilemap_;
let TouchInput: typeof TouchInput_;
let Utils: typeof Utils_;
let AudioManager: typeof AudioManager_;
let BattleManager: typeof BattleManager_;
let DataManager: typeof DataManager_;
let ImageManager: typeof ImageManager_;
let SceneManager: typeof SceneManager_;
let SoundManager: typeof SoundManager_;
let TextManager: typeof TextManager_;
/* eslint-enable @typescript-eslint/naming-convention */
/* eslint-enable @typescript-eslint/no-unused-vars */

// 未定義の全GameObjectに値を代入
function setGameObjects() {
	$gameVariables = $gameVariables_;
	$gameSystem = $gameSystem_;
	$gameSwitches = $gameSwitches_;
	$gameMessage = $gameMessage_;
	$gamePlayer = $gamePlayer_;
	$dataCommonEvents = $dataCommonEvents_;
	$dataTilesets = $dataTilesets_;
	$gameMap = $gameMap_;
	$gameTemp = $gameTemp_;
	$dataEnemies = $dataEnemies_;
	$gameActors = $gameActors_;
	$dataAnimations = $dataAnimations_;
	$gameParty = $gameParty_;
	$gameTroop = $gameTroop_;
	$gameTimer = $gameTimer_;
	$gameSelfSwitches = $gameSelfSwitches_;
	$dataClasses = $dataClasses_;
	$dataWeapons = $dataWeapons_;
	$dataArmors = $dataArmors_;
	$dataItems = $dataItems_;
	$gameScreen = $gameScreen_;
	$dataTroops = $dataTroops_;
	$dataActors = $dataActors_;
	$dataSkills = $dataSkills_;
	$dataStates = $dataStates_;
	$dataSystem = $dataSystem_;
	$dataMapInfos = $dataMapInfos_;
	$dataMap = $dataMap_;
	Graphics = Graphics_;
	JsonEx = JsonEx_;
	Tilemap = Tilemap_;
	TouchInput = TouchInput_;
	Utils = Utils_;
	AudioManager = AudioManager_;
	BattleManager = BattleManager_;
	DataManager = DataManager_;
	ImageManager = ImageManager_;
	SceneManager = SceneManager_;
	SoundManager = SoundManager_;
	TextManager = TextManager_;
}

// スクリプト(eval)で利用するグローバル変数の初期化を可能にする
if (!DataManager_._onReset.contains(setGameObjects)) {
	DataManager_._onReset.add(setGameObjects);
}

export class Game_Interpreter {
	[key: string]: any;

	_depth: number;

	_branch: any;

	_params: any[];

	_indent: number;

	_frameCount: number;

	_freezeChecker: number;

	_mapId: number;

	_eventId: number;

	_list: any[];

	_index: number;

	_waitCount: number;

	_waitMode: string;

	_comments: string | any[];

	_character: any;

	_childInterpreter: Game_Interpreter;

	_imageReservationId: number;

	static requestImages(list: any[], commonList?: any[], ..._args: any[]) {
		if (!list) return;

		list.forEach((command: any) => {
			const params: any = command.parameters;
			switch (command.code) {
				// Show Text
				case 101:
					ImageManager_.requestFace(params[0]);
					break;

				// Common Event
				case 117:
					const commonEvent: any = $dataCommonEvents_[params[0]];
					if (commonEvent) {
						if (!commonList) {
							commonList = [];
						}
						if (!Utils_.contains(commonList, params[0])) {
							commonList.push(params[0]);
							Game_Interpreter.requestImages(commonEvent.list, commonList);
						}
					}
					break;

				// Change Party Member
				case 129:
					const actor: any = $gameActors_.actor(params[0]);
					if (actor && params[1] === 0) {
						const name: any = actor.characterName();
						ImageManager_.requestCharacter(name);
					}
					break;

				// Set Movement Route
				case 205:
					if (params[1]) {
						params[1].list.forEach((command: any) => {
							const params: any = command.parameters;
							if (command.code === Game_Character.ROUTE_CHANGE_IMAGE) {
								ImageManager_.requestCharacter(params[0]);
							}
						});
					}
					break;

				// Show Animation, Show Battle Animation
				case 212:
				case 337:
					if (params[1]) {
						const animation: any = $dataAnimations_[params[1]];
						const name1: any = animation.animation1Name;
						const name2: any = animation.animation2Name;
						const hue1: any = animation.animation1Hue;
						const hue2: any = animation.animation2Hue;
						ImageManager_.requestAnimation(name1, hue1);
						ImageManager_.requestAnimation(name2, hue2);
					}
					break;

				// Change Player Followers
				case 216:
					if (params[0] === 0) {
						$gamePlayer_.followers().forEach((follower: any) => {
							const name: any = follower.characterName();
							ImageManager_.requestCharacter(name);
						});
					}
					break;

				// Show Picture
				case 231:
					ImageManager_.requestPicture(params[1]);
					break;

				// Change Tileset
				case 282:
					const tileset: any = $dataTilesets_[params[0]];
					tileset.tilesetNames.forEach((tilesetName: string) => {
						ImageManager_.requestTileset(tilesetName);
					});
					break;

				// Change Battle Back
				case 283:
					if ($gameParty_.inBattle()) {
						ImageManager_.requestBattleback1(params[0]);
						ImageManager_.requestBattleback2(params[1]);
					}
					break;

				// Change Parallax
				case 284:
					if (!$gameParty_.inBattle()) {
						ImageManager_.requestParallax(params[0]);
					}
					break;

				// Change Actor Images
				case 322:
					ImageManager_.requestCharacter(params[1]);
					ImageManager_.requestFace(params[3]);
					ImageManager_.requestSvActor(params[5]);
					break;

				// Change Vehicle Image
				case 323:
					const vehicle: any = $gameMap_.vehicle(params[0]);
					if (vehicle) {
						ImageManager_.requestCharacter(params[1]);
					}
					break;

				// Enemy Transform
				case 336:
					const enemy: any = $dataEnemies_[params[1]];
					const name: any = enemy.battlerName;
					const hue: any = enemy.battlerHue;
					if ($gameSystem_.isSideView()) {
						ImageManager_.requestSvEnemy(name, hue);
					} else {
						ImageManager_.requestEnemy(name, hue);
					}
					break;
			}
		});
	}

	constructor(depth?: number, ..._args: any[]) {
		this.initialize(depth);
	}

	initialize(depth?: any, ..._args: any[]): any {
		this._depth = depth || 0;
		this.checkOverflow();
		this.clear();
		this._branch = {};
		this._indent = 0;
		this._frameCount = 0;
		this._freezeChecker = 0;
	}

	checkOverflow(..._args: any[]): any {
		if (this._depth >= 100) {
			throw new Error("Common event calls exceeded the limit");
		}
	}

	clear(..._args: any[]): any {
		this._mapId = 0;
		this._eventId = 0;
		this._list = null;
		this._index = 0;
		this._waitCount = 0;
		this._waitMode = "";
		this._comments = "";
		this._characterId = 0;
		this._childInterpreter = null;
	}

	setup(list?: any, eventId?: any, ..._args: any[]): any {
		this.clear();
		this._mapId = $gameMap.mapId();
		this._eventId = eventId || 0;
		this._list = list;
		this.loadImages();
	}

	loadImages(..._args: any[]): any {
		// Preload face and picture images used by upcoming commands.
		const list: any = this._list.slice(0, 200);
		for (const command of list) {
			switch (command.code) {
				case 101: // Show Text
					ImageManager.loadFace(command.parameters[0]);
					break;
				case 231: // Show Picture
					ImageManager.loadPicture(command.parameters[1]);
					break;
			}
		}
	}

	eventId(..._args: any[]): any {
		return this._eventId;
	}

	isOnCurrentMap(..._args: any[]): any {
		return this._mapId === $gameMap.mapId();
	}

	setupReservedCommonEvent(..._args: any[]): any {
		if ($gameTemp.isCommonEventReserved()) {
			const commonEvent: any = $gameTemp.retrieveCommonEvent();
			if (commonEvent) {
				this.setup(commonEvent.list);
				return true;
			}
		}
		return false;
	}

	isRunning(..._args: any[]): any {
		return !!this._list;
	}

	update(..._args: any[]): any {
		while (this.isRunning()) {
			if (this.updateChild() || this.updateWait()) {
				break;
			}
			if (SceneManager.isSceneChanging()) {
				break;
			}
			if (!this.executeCommand()) {
				break;
			}
			if (this.checkFreeze()) {
				break;
			}
		}
	}

	updateChild(..._args: any[]): any {
		if (this._childInterpreter) {
			this._childInterpreter.update();
			if (this._childInterpreter.isRunning()) {
				return true;
			} else {
				this._childInterpreter = null;
			}
		}
		return false;
	}

	updateWait(..._args: any[]): any {
		return this.updateWaitCount() || this.updateWaitMode();
	}

	updateWaitCount(..._args: any[]): any {
		if (this._waitCount > 0) {
			this._waitCount--;
			return true;
		}
		return false;
	}

	updateWaitMode(..._args: any[]): any {
		let character: any = null;
		let waiting: any = false;
		switch (this._waitMode) {
			case "message":
				waiting = $gameMessage.isBusy();
				break;
			case "transfer":
				waiting = $gamePlayer.isTransferring();
				break;
			case "scroll":
				waiting = $gameMap.isScrolling();
				break;
			case "route":
				character = this.character(this._characterId);
				waiting = character && character.isMoveRouteForcing();
				break;
			case "animation":
				character = this.character(this._characterId);
				waiting = character && character.isAnimationPlaying();
				break;
			case "balloon":
				character = this.character(this._characterId);
				waiting = character && character.isBalloonPlaying();
				break;
			case "gather":
				waiting = $gamePlayer.areFollowersGathering();
				break;
			case "action":
				waiting = BattleManager.isActionForced();
				break;
			case "video":
				waiting = Video.isPlaying();
				break;
			case "image":
				waiting = !ImageManager.isReady();
				break;
		}
		if (!waiting) {
			this._waitMode = "";
		}
		return waiting;
	}

	setWaitMode(waitMode?: any, ..._args: any[]): any {
		this._waitMode = waitMode;
	}

	wait(duration?: any, ..._args: any[]): any {
		this._waitCount = duration;
	}

	fadeSpeed(..._args: any[]): any {
		return 24;
	}

	executeCommand(..._args: any[]): any {
		const command: any = this.currentCommand();
		if (command) {
			this._params = command.parameters;
			this._indent = command.indent;
			const method: any = this["command" + command.code];
			if (typeof method === "function" && !method.call(this, command.parameters)) return false;
			this._index++;
		} else {
			this.terminate();
		}
		return true;
	}

	checkFreeze(..._args: any[]): any {
		if (this._frameCount !== Graphics.frameCount) {
			this._frameCount = Graphics.frameCount;
			this._freezeChecker = 0;
		}
		if (this._freezeChecker++ >= 100000) {
			return true;
		} else {
			return false;
		}
	}

	terminate(..._args: any[]): any {
		this._list = null;
		this._comments = "";
	}

	skipBranch(..._args: any[]): any {
		while (this._list[this._index + 1].indent > this._indent) {
			this._index++;
		}
	}

	currentCommand(..._args: any[]): any {
		return this._list[this._index];
	}

	nextEventCode(..._args: any[]): any {
		const command: any = this._list[this._index + 1];
		if (command) {
			return command.code;
		} else {
			return 0;
		}
	}

	iterateActorId(param?: any, callback?: any, ..._args: any[]): any {
		if (param === 0) {
			$gameParty.members().forEach(callback);
		} else {
			const actor: any = $gameActors.actor(param);
			if (actor) {
				callback(actor);
			}
		}
	}

	iterateActorEx(param1?: any, param2?: any, callback?: any, ..._args: any[]): any {
		if (param1 === 0) {
			this.iterateActorId(param2, callback);
		} else {
			this.iterateActorId($gameVariables.value(param2), callback);
		}
	}

	iterateActorIndex(param?: any, callback?: any, ..._args: any[]): any {
		if (param < 0) {
			$gameParty.members().forEach(callback);
		} else {
			const actor: any = $gameParty.members()[param];
			if (actor) {
				callback(actor);
			}
		}
	}

	iterateEnemyIndex(param?: any, callback?: any, ..._args: any[]): any {
		if (param < 0) {
			$gameTroop.members().forEach(callback);
		} else {
			const enemy: any = $gameTroop.members()[param];
			if (enemy) {
				callback(enemy);
			}
		}
	}

	iterateBattler(param1?: any, param2?: any, callback?: any, ..._args: any[]): any {
		if ($gameParty.inBattle()) {
			if (param1 === 0) {
				this.iterateEnemyIndex(param2, callback);
			} else {
				this.iterateActorId(param2, callback);
			}
		}
	}

	character(param?: any, ..._args: any[]): any {
		if ($gameParty.inBattle()) {
			return null;
		} else if (param < 0) {
			return $gamePlayer;
		} else if (this.isOnCurrentMap()) {
			return $gameMap.event(param > 0 ? param : this._eventId);
		} else {
			return null;
		}
	}

	operateValue(operation?: any, operandType?: any, operand?: any, ..._args: any[]): any {
		const value: any = operandType === 0 ? operand : $gameVariables.value(operand);
		return operation === 0 ? value : -value;
	}

	changeHp(target?: any, value?: any, allowDeath?: any, ..._args: any[]): any {
		if (target.isAlive()) {
			if (!allowDeath && target.hp <= -value) {
				value = 1 - target.hp;
			}
			target.gainHp(value);
			if (target.isDead()) {
				target.performCollapse();
			}
		}
	}

	command101(params?: any, ..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			return false;
		}
		$gameMessage.setFaceImage(params[0], params[1]);
		$gameMessage.setBackground(params[2]);
		$gameMessage.setPositionType(params[3]);
		$gameMessage.setSpeakerName(params[4]);
		while (this.nextEventCode() === 401) {
			// Text data
			this._index++;
			$gameMessage.add(this.currentCommand().parameters[0]);
		}
		switch (this.nextEventCode()) {
			case 102: // Show Choices
				this._index++;
				this.setupChoices(this.currentCommand().parameters);
				break;
			case 103: // Input Number
				this._index++;
				this.setupNumInput(this.currentCommand().parameters);
				break;
			case 104: // Select Item
				this._index++;
				this.setupItemChoice(this.currentCommand().parameters);
				break;
		}
		this.setWaitMode("message");
		return true;
	}

	command102(params?: any, ..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			return false;
		}
		this.setupChoices(params);
		this.setWaitMode("message");
		return true;
	}

	setupChoices(params?: any, ..._args: any[]): any {
		const choices: any = Utils.cloneArray(params[0]);
		const cancelType: any = params[1] < choices.length ? params[1] : -2;
		const defaultType: any = params.length > 2 ? params[2] : 0;
		const positionType: any = params.length > 3 ? params[3] : 2;
		const background: any = params.length > 4 ? params[4] : 0;
		$gameMessage.setChoices(choices, defaultType, cancelType);
		$gameMessage.setChoiceBackground(background);
		$gameMessage.setChoicePositionType(positionType);
		$gameMessage.setChoiceCallback((n: any) => {
			this._branch[this._indent] = n;
		});
	}

	command402(params?: any, ..._args: any[]): any {
		if (this._branch[this._indent] !== params[0]) {
			this.skipBranch();
		}
		return true;
	}

	command403(..._args: any[]): any {
		if (this._branch[this._indent] >= 0) {
			this.skipBranch();
		}
		return true;
	}

	command103(params?: any, ..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			return false;
		}
		this.setupNumInput(params);
		this.setWaitMode("message");
		return true;
	}

	setupNumInput(params?: any, ..._args: any[]): any {
		$gameMessage.setNumberInput(params[0], params[1]);
	}

	command104(params?: any, ..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			return false;
		}
		this.setupItemChoice(params);
		this.setWaitMode("message");
		return true;
	}

	setupItemChoice(params?: any, ..._args: any[]): any {
		$gameMessage.setItemChoice(params[0], params[1] || 2);
	}

	command105(params?: any, ..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			return false;
		}
		$gameMessage.setScroll(params[0], params[1]);
		while (this.nextEventCode() === 405) {
			this._index++;
			$gameMessage.add(this.currentCommand().parameters[0]);
		}
		this.setWaitMode("message");
		return true;
	}

	command108(params?: any, ..._args: any[]): any {
		this._comments = [params[0]];
		while (this.nextEventCode() === 408) {
			this._index++;
			this._comments.push(this.currentCommand().parameters[0]);
		}
		return true;
	}

	command109(..._args: any[]): any {
		this.skipBranch();
		return true;
	}

	command111(params?: any, ..._args: any[]): any {
		let result: any = false;
		let value1: any, value2: any;
		let actor: any, enemy: any, character: any;
		switch (params[0]) {
			case 0: // Switch
				result = $gameSwitches.value(params[1]) === (params[2] === 0);
				break;
			case 1: // Variable
				value1 = $gameVariables.value(params[1]);
				if (params[2] === 0) {
					value2 = params[3];
				} else {
					value2 = $gameVariables.value(params[3]);
				}
				switch (params[4]) {
					case 0: // Equal to
						result = value1 === value2;
						break;
					case 1: // Greater than or Equal to
						result = value1 >= value2;
						break;
					case 2: // Less than or Equal to
						result = value1 <= value2;
						break;
					case 3: // Greater than
						result = value1 > value2;
						break;
					case 4: // Less than
						result = value1 < value2;
						break;
					case 5: // Not Equal to
						result = value1 !== value2;
						break;
				}
				break;
			case 2: // Self Switch
				if (this._eventId > 0) {
					const key: any = [this._mapId, this._eventId, params[1]];
					result = $gameSelfSwitches.value(key) === (params[2] === 0);
				}
				break;
			case 3: // Timer
				if ($gameTimer.isWorking()) {
					const sec: any = $gameTimer.frames() / 60;
					if (params[2] === 0) {
						result = sec >= params[1];
					} else {
						result = sec <= params[1];
					}
				}
				break;
			case 4: // Actor
				actor = $gameActors.actor(params[1]);
				if (actor) {
					const n: any = params[3];
					switch (params[2]) {
						case 0: // In the Party
							result = $gameParty.members().includes(actor);
							break;
						case 1: // Name
							result = actor.name() === n;
							break;
						case 2: // Class
							result = actor.isClass($dataClasses[n]);
							break;
						case 3: // Skill
							result = actor.hasSkill(n);
							break;
						case 4: // Weapon
							result = actor.hasWeapon($dataWeapons[n]);
							break;
						case 5: // Armor
							result = actor.hasArmor($dataArmors[n]);
							break;
						case 6: // State
							result = actor.isStateAffected(n);
							break;
					}
				}
				break;
			case 5: // Enemy
				enemy = $gameTroop.members()[params[1]];
				if (enemy) {
					switch (params[2]) {
						case 0: // Appeared
							result = enemy.isAlive();
							break;
						case 1: // State
							result = enemy.isStateAffected(params[3]);
							break;
					}
				}
				break;
			case 6: // Character
				character = this.character(params[1]);
				if (character) {
					result = character.direction() === params[2];
				}
				break;
			case 7: // Gold
				switch (params[2]) {
					case 0: // Greater than or equal to
						result = $gameParty.gold() >= params[1];
						break;
					case 1: // Less than or equal to
						result = $gameParty.gold() <= params[1];
						break;
					case 2: // Less than
						result = $gameParty.gold() < params[1];
						break;
				}
				break;
			case 8: // Item
				result = $gameParty.hasItem($dataItems[params[1]]);
				break;
			case 9: // Weapon
				result = $gameParty.hasItem($dataWeapons[params[1]], params[2]);
				break;
			case 10: // Armor
				result = $gameParty.hasItem($dataArmors[params[1]], params[2]);
				break;
			case 11: // Button
				switch (params[2] || 0) {
					case 0:
						result = Input.isPressed(params[1]);
						break;
					case 1:
						result = Input.isTriggered(params[1]);
						break;
					case 2:
						result = Input.isRepeated(params[1]);
						break;
				}
				break;
			case 12: // Script
				// eslint-disable-next-line no-eval
				result = !!eval(params[1]);
				break;
			case 13: // Vehicle
				result = $gamePlayer.vehicle() === $gameMap.vehicle(params[1]);
				break;
		}
		this._branch[this._indent] = result;
		if (this._branch[this._indent] === false) {
			this.skipBranch();
		}
		return true;
	}

	command411(..._args: any[]): any {
		if (this._branch[this._indent] !== false) {
			this.skipBranch();
		}
		return true;
	}

	command112(..._args: any[]): any {
		return true;
	}

	command413(..._args: any[]): any {
		do {
			this._index--;
		} while (this.currentCommand().indent !== this._indent);
		return true;
	}

	command113(..._args: any[]): any {
		let depth: any = 0;
		while (this._index < this._list.length - 1) {
			this._index++;
			const command: any = this.currentCommand();
			if (command.code === 112) {
				depth++;
			}
			if (command.code === 413) {
				if (depth > 0) {
					depth--;
				} else {
					break;
				}
			}
		}
		return true;
	}

	command115(..._args: any[]): any {
		this._index = this._list.length;
		return true;
	}

	command117(params?: any, ..._args: any[]): any {
		const commonEvent: any = $dataCommonEvents[params[0]];
		if (commonEvent) {
			const eventId: any = this.isOnCurrentMap() ? this._eventId : 0;
			this.setupChild(commonEvent.list, eventId);
		}
		return true;
	}

	setupChild(list?: any, eventId?: any, ..._args: any[]): any {
		this._childInterpreter = new Game_Interpreter(this._depth + 1);
		this._childInterpreter.setup(list, eventId);
	}

	command118(..._args: any[]): any {
		return true;
	}

	command119(params?: any, ..._args: any[]): any {
		const labelName: any = params[0];
		for (let i: any = 0; i < this._list.length; i++) {
			const command: any = this._list[i];
			if (command.code === 118 && command.parameters[0] === labelName) {
				this.jumpTo(i);
				break;
			}
		}
		return true;
	}

	jumpTo(index?: any, ..._args: any[]): any {
		const lastIndex: any = this._index;
		const startIndex: any = Math.min(index, lastIndex);
		const endIndex: any = Math.max(index, lastIndex);
		let indent: any = this._indent;
		for (let i: any = startIndex; i <= endIndex; i++) {
			const newIndent: any = this._list[i].indent;
			if (newIndent !== indent) {
				this._branch[indent] = null;
				indent = newIndent;
			}
		}
		this._index = index;
	}

	command121(params?: any, ..._args: any[]): any {
		for (let i: any = params[0]; i <= params[1]; i++) {
			$gameSwitches.setValue(i, params[2] === 0);
		}
		return true;
	}

	command122(params?: any, ..._args: any[]): any {
		const startId: any = params[0];
		const endId: any = params[1];
		const operationType: any = params[2];
		const operand: any = params[3];
		let value: any = 0;
		let randomMax: any = 1;
		switch (operand) {
			case 0: // Constant
				value = params[4];
				break;
			case 1: // Variable
				value = $gameVariables.value(params[4]);
				break;
			case 2: // Random
				value = params[4];
				randomMax = params[5] - params[4] + 1;
				randomMax = Math.max(randomMax, 1);
				break;
			case 3: // Game Data
				value = this.gameDataOperand(params[4], params[5], params[6]);
				break;
			case 4: // Script
				// eslint-disable-next-line no-eval
				value = eval(params[4]);
				break;
		}
		for (let i: any = startId; i <= endId; i++) {
			if (typeof value === "number") {
				const realValue: any = value + Utils.randomInt(randomMax);
				this.operateVariable(i, operationType, realValue);
			} else {
				this.operateVariable(i, operationType, value);
			}
		}
		return true;
	}

	gameDataOperand(type?: any, param1?: any, param2?: any, ..._args: any[]): any {
		let actor: any, enemy: any, character: any;
		switch (type) {
			case 0: // Item
				return $gameParty.numItems($dataItems[param1]);
			case 1: // Weapon
				return $gameParty.numItems($dataWeapons[param1]);
			case 2: // Armor
				return $gameParty.numItems($dataArmors[param1]);
			case 3: // Actor
				actor = $gameActors.actor(param1);
				if (actor) {
					switch (param2) {
						case 0: // Level
							return actor.level;
						case 1: // EXP
							return actor.currentExp();
						case 2: // HP
							return actor.hp;
						case 3: // MP
							return actor.mp;
						case 12: // TP
							return actor.tp;
						default:
							// Parameter
							if (param2 >= 4 && param2 <= 11) {
								return actor.param(param2 - 4);
							}
					}
				}
				break;
			case 4: // Enemy
				enemy = $gameTroop.members()[param1];
				if (enemy) {
					switch (param2) {
						case 0: // HP
							return enemy.hp;
						case 1: // MP
							return enemy.mp;
						case 10: // TP
							return enemy.tp;
						default:
							// Parameter
							if (param2 >= 2 && param2 <= 9) {
								return enemy.param(param2 - 2);
							}
					}
				}
				break;
			case 5: // Character
				character = this.character(param1);
				if (character) {
					switch (param2) {
						case 0: // Map X
							return character.x;
						case 1: // Map Y
							return character.y;
						case 2: // Direction
							return character.direction();
						case 3: // Screen X
							return character.screenX();
						case 4: // Screen Y
							return character.screenY();
					}
				}
				break;
			case 6: // Party
				actor = $gameParty.members()[param1];
				return actor ? actor.actorId() : 0;
			case 8: // Last
				return $gameTemp.lastActionData(param1);
			case 7: // Other
				switch (param1) {
					case 0: // Map ID
						return $gameMap.mapId();
					case 1: // Party Members
						return $gameParty.size();
					case 2: // Gold
						return $gameParty.gold();
					case 3: // Steps
						return $gameParty.steps();
					case 4: // Play Time
						return $gameSystem.playtime();
					case 5: // Timer
						return $gameTimer.seconds();
					case 6: // Save Count
						return $gameSystem.saveCount();
					case 7: // Battle Count
						return $gameSystem.battleCount();
					case 8: // Win Count
						return $gameSystem.winCount();
					case 9: // Escape Count
						return $gameSystem.escapeCount();
				}
				break;
		}
		return 0;
	}

	operateVariable(variableId?: any, operationType?: any, value?: any, ..._args: any[]): any {
		try {
			const oldValue: any = $gameVariables.value(variableId);
			switch (operationType) {
				case 0: // Set
					$gameVariables.setValue(variableId, value);
					break;
				case 1: // Add
					$gameVariables.setValue(variableId, oldValue + value);
					break;
				case 2: // Sub
					$gameVariables.setValue(variableId, oldValue - value);
					break;
				case 3: // Mul
					$gameVariables.setValue(variableId, oldValue * value);
					break;
				case 4: // Div
					$gameVariables.setValue(variableId, oldValue / value);
					break;
				case 5: // Mod
					$gameVariables.setValue(variableId, oldValue % value);
					break;
			}
		} catch (e: any) {
			$gameVariables.setValue(variableId, 0);
		}
	}

	command123(params?: any, ..._args: any[]): any {
		if (this._eventId > 0) {
			const key: any = [this._mapId, this._eventId, params[0]];
			$gameSelfSwitches.setValue(key, params[1] === 0);
		}
		return true;
	}

	command124(params?: any, ..._args: any[]): any {
		if (params[0] === 0) {
			// Start
			$gameTimer.start(params[1] * 60);
		} else {
			// Stop
			$gameTimer.stop();
		}
		return true;
	}

	command125(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[0], params[1], params[2]);
		$gameParty.gainGold(value);
		return true;
	}

	command126(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[1], params[2], params[3]);
		$gameParty.gainItem($dataItems[params[0]], value);
		return true;
	}

	command127(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[1], params[2], params[3]);
		$gameParty.gainItem($dataWeapons[params[0]], value, params[4]);
		return true;
	}

	command128(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[1], params[2], params[3]);
		$gameParty.gainItem($dataArmors[params[0]], value, params[4]);
		return true;
	}

	command129(params?: any, ..._args: any[]): any {
		const actor: any = $gameActors.actor(params[0]);
		if (actor) {
			if (params[1] === 0) {
				// Add
				if (params[2]) {
					// Initialize
					$gameActors.actor(params[0]).setup(params[0]);
				}
				$gameParty.addActor(params[0]);
			} else {
				// Remove
				$gameParty.removeActor(params[0]);
			}
		}
		return true;
	}

	command132(params?: any, ..._args: any[]): any {
		$gameSystem.setBattleBgm(params[0]);
		return true;
	}

	command133(params?: any, ..._args: any[]): any {
		$gameSystem.setVictoryMe(params[0]);
		return true;
	}

	command134(params?: any, ..._args: any[]): any {
		if (params[0] === 0) {
			$gameSystem.disableSave();
		} else {
			$gameSystem.enableSave();
		}
		return true;
	}

	command135(params?: any, ..._args: any[]): any {
		if (params[0] === 0) {
			$gameSystem.disableMenu();
		} else {
			$gameSystem.enableMenu();
		}
		return true;
	}

	command136(params?: any, ..._args: any[]): any {
		if (params[0] === 0) {
			$gameSystem.disableEncounter();
		} else {
			$gameSystem.enableEncounter();
		}
		$gamePlayer.makeEncounterCount();
		return true;
	}

	command137(params?: any, ..._args: any[]): any {
		if (params[0] === 0) {
			$gameSystem.disableFormation();
		} else {
			$gameSystem.enableFormation();
		}
		return true;
	}

	command138(params?: any, ..._args: any[]): any {
		$gameSystem.setWindowTone(params[0]);
		return true;
	}

	command139(params?: any, ..._args: any[]): any {
		$gameSystem.setDefeatMe(params[0]);
		return true;
	}

	command140(params?: any, ..._args: any[]): any {
		const vehicle: any = $gameMap.vehicle(params[0]);
		if (vehicle) {
			vehicle.setBgm(params[1]);
		}
		return true;
	}

	command201(params?: any, ..._args: any[]): any {
		if ($gameParty.inBattle() || $gameMessage.isBusy()) {
			return false;
		}
		let mapId: any, x: any, y: any;
		if (params[0] === 0) {
			// Direct designation
			mapId = params[1];
			x = params[2];
			y = params[3];
		} else {
			// Designation with variables
			mapId = $gameVariables.value(params[1]);
			x = $gameVariables.value(params[2]);
			y = $gameVariables.value(params[3]);
		}
		$gamePlayer.reserveTransfer(mapId, x, y, params[4], params[5]);
		this.setWaitMode("transfer");
		return true;
	}

	command202(params?: any, ..._args: any[]): any {
		let mapId: any, x: any, y: any;
		if (params[1] === 0) {
			// Direct designation
			mapId = params[2];
			x = params[3];
			y = params[4];
		} else {
			// Designation with variables
			mapId = $gameVariables.value(params[2]);
			x = $gameVariables.value(params[3]);
			y = $gameVariables.value(params[4]);
		}
		const vehicle: any = $gameMap.vehicle(params[0]);
		if (vehicle) {
			vehicle.setLocation(mapId, x, y);
		}
		return true;
	}

	command203(params?: any, ..._args: any[]): any {
		const character: any = this.character(params[0]);
		if (character) {
			if (params[1] === 0) {
				// Direct designation
				character.locate(params[2], params[3]);
			} else if (params[1] === 1) {
				// Designation with variables
				const x: any = $gameVariables.value(params[2]);
				const y: any = $gameVariables.value(params[3]);
				character.locate(x, y);
			} else {
				// Exchange with another event
				const character2: any = this.character(params[2]);
				if (character2) {
					character.swap(character2);
				}
			}
			if (params[4] > 0) {
				character.setDirection(params[4]);
			}
		}
		return true;
	}

	command204(params?: any, ..._args: any[]): any {
		if (!$gameParty.inBattle()) {
			if ($gameMap.isScrolling()) {
				this.setWaitMode("scroll");
				return false;
			}
			$gameMap.startScroll(params[0], params[1], params[2]);
			if (params[3]) {
				this.setWaitMode("scroll");
			}
		}
		return true;
	}

	command205(params?: any, ..._args: any[]): any {
		$gameMap.refreshIfNeeded();
		this._characterId = params[0];
		const character: any = this.character(this._characterId);
		if (character) {
			character.forceMoveRoute(params[1]);
			if (params[1].wait) {
				this.setWaitMode("route");
			}
		}
		return true;
	}

	command206(..._args: any[]): any {
		$gamePlayer.getOnOffVehicle();
		return true;
	}

	command211(params?: any, ..._args: any[]): any {
		$gamePlayer.setTransparent(params[0] === 0);
		return true;
	}

	command212(params?: any, ..._args: any[]): any {
		this._characterId = params[0];
		const character: any = this.character(this._characterId);
		if (character) {
			$gameTemp.requestAnimation([character], params[1]);
			if (params[2]) {
				this.setWaitMode("animation");
			}
		}
		return true;
	}

	command213(params?: any, ..._args: any[]): any {
		this._characterId = params[0];
		const character: any = this.character(this._characterId);
		if (character) {
			$gameTemp.requestBalloon(character, params[1]);
			if (params[2]) {
				this.setWaitMode("balloon");
			}
		}
		return true;
	}

	command214(..._args: any[]): any {
		if (this.isOnCurrentMap() && this._eventId > 0) {
			$gameMap.eraseEvent(this._eventId);
		}
		return true;
	}

	command216(params?: any, ..._args: any[]): any {
		if (params[0] === 0) {
			$gamePlayer.showFollowers();
		} else {
			$gamePlayer.hideFollowers();
		}
		$gamePlayer.refresh();
		return true;
	}

	command217(..._args: any[]): any {
		if (!$gameParty.inBattle()) {
			$gamePlayer.gatherFollowers();
			this.setWaitMode("gather");
		}
		return true;
	}

	command221(..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			return false;
		}
		$gameScreen.startFadeOut(this.fadeSpeed());
		this.wait(this.fadeSpeed());
		return true;
	}

	command222(..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			return false;
		}
		$gameScreen.startFadeIn(this.fadeSpeed());
		this.wait(this.fadeSpeed());
		return true;
	}

	command223(params?: any, ..._args: any[]): any {
		$gameScreen.startTint(params[0], params[1]);
		if (params[2]) {
			this.wait(params[1]);
		}
		return true;
	}

	command224(params?: any, ..._args: any[]): any {
		$gameScreen.startFlash(params[0], params[1]);
		if (params[2]) {
			this.wait(params[1]);
		}
		return true;
	}

	command225(params?: any, ..._args: any[]): any {
		$gameScreen.startShake(params[0], params[1], params[2]);
		if (params[3]) {
			this.wait(params[2]);
		}
		return true;
	}

	command230(params?: any, ..._args: any[]): any {
		this.wait(params[0]);
		return true;
	}

	command231(params?: any, ..._args: any[]): any {
		const point: any = this.picturePoint(params);
		// prettier-ignore
		$gameScreen.showPicture(params[0], params[1], params[2], point.x, point.y, params[6], params[7], params[8], params[9]);
		return true;
	}

	command232(params?: any, ..._args: any[]): any {
		const point: any = this.picturePoint(params);
		// prettier-ignore
		$gameScreen.movePicture(params[0], params[2], point.x, point.y, params[6], params[7], params[8], params[9], params[10], params[12] || 0);
		if (params[11]) {
			this.wait(params[10]);
		}
		return true;
	}

	picturePoint(params?: any, ..._args: any[]): any {
		const point: any = new Point();
		if (params[3] === 0) {
			// Direct designation
			point.x = params[4];
			point.y = params[5];
		} else {
			// Designation with variables
			point.x = $gameVariables.value(params[4]);
			point.y = $gameVariables.value(params[5]);
		}
		return point;
	}

	command233(params?: any, ..._args: any[]): any {
		$gameScreen.rotatePicture(params[0], params[1]);
		return true;
	}

	command234(params?: any, ..._args: any[]): any {
		$gameScreen.tintPicture(params[0], params[1], params[2]);
		if (params[3]) {
			this.wait(params[2]);
		}
		return true;
	}

	command235(params?: any, ..._args: any[]): any {
		$gameScreen.erasePicture(params[0]);
		return true;
	}

	command236(params?: any, ..._args: any[]): any {
		if (!$gameParty.inBattle()) {
			$gameScreen.changeWeather(params[0], params[1], params[2]);
			if (params[3]) {
				this.wait(params[2]);
			}
		}
		return true;
	}

	command241(params?: any, ..._args: any[]): any {
		AudioManager.playBgm(params[0]);
		return true;
	}

	command242(params?: any, ..._args: any[]): any {
		AudioManager.fadeOutBgm(params[0]);
		return true;
	}

	command243(..._args: any[]): any {
		$gameSystem.saveBgm();
		return true;
	}

	command244(..._args: any[]): any {
		$gameSystem.replayBgm();
		return true;
	}

	command245(params?: any, ..._args: any[]): any {
		AudioManager.playBgs(params[0]);
		return true;
	}

	command246(params?: any, ..._args: any[]): any {
		AudioManager.fadeOutBgs(params[0]);
		return true;
	}

	command249(params?: any, ..._args: any[]): any {
		AudioManager.playMe(params[0]);
		return true;
	}

	command250(params?: any, ..._args: any[]): any {
		AudioManager.playSe(params[0]);
		return true;
	}

	command251(..._args: any[]): any {
		AudioManager.stopSe();
		return true;
	}

	command261(params?: any, ..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			return false;
		}
		const name: any = params[0];
		if (name.length > 0) {
			const ext: any = this.videoFileExt();
			Video.play("movies/" + name + ext);
			this.setWaitMode("video");
		}
		return true;
	}

	videoFileExt(..._args: any[]): any {
		if (Utils.canPlayWebm()) {
			return ".webm";
		} else {
			return ".mp4";
		}
	}

	command281(params?: any, ..._args: any[]): any {
		if (params[0] === 0) {
			$gameMap.enableNameDisplay();
		} else {
			$gameMap.disableNameDisplay();
		}
		return true;
	}

	command282(params?: any, ..._args: any[]): any {
		const tileset: any = $dataTilesets[params[0]];
		const allReady: any = tileset.tilesetNames
			.map((tilesetName: any) => ImageManager.loadTileset(tilesetName))
			.every((bitmap: any) => bitmap.isReady());
		if (allReady) {
			$gameMap.changeTileset(params[0]);
			return true;
		} else {
			return false;
		}
	}

	command283(params?: any, ..._args: any[]): any {
		$gameMap.changeBattleback(params[0], params[1]);
		return true;
	}

	command284(params?: any, ..._args: any[]): any {
		// prettier-ignore
		$gameMap.changeParallax(params[0], params[1], params[2], params[3], params[4]);
		return true;
	}

	command285(params?: any, ..._args: any[]): any {
		let x: any, y: any, value: any;
		if (params[2] === 0) {
			// Direct designation
			x = params[3];
			y = params[4];
		} else if (params[2] === 1) {
			// Designation with variables
			x = $gameVariables.value(params[3]);
			y = $gameVariables.value(params[4]);
		} else {
			// Designation by a character
			const character: any = this.character(params[3]);
			x = character.x;
			y = character.y;
		}
		switch (params[1]) {
			case 0: // Terrain Tag
				value = $gameMap.terrainTag(x, y);
				break;
			case 1: // Event ID
				value = $gameMap.eventIdXy(x, y);
				break;
			case 2: // Tile ID (Layer 1)
			case 3: // Tile ID (Layer 2)
			case 4: // Tile ID (Layer 3)
			case 5: // Tile ID (Layer 4)
				value = $gameMap.tileId(x, y, params[1] - 2);
				break;
			default:
				// Region ID
				value = $gameMap.regionId(x, y);
				break;
		}
		$gameVariables.setValue(params[0], value);
		return true;
	}

	command301(params?: any, ..._args: any[]): any {
		if (!$gameParty.inBattle()) {
			let troopId: any;
			if (params[0] === 0) {
				// Direct designation
				troopId = params[1];
			} else if (params[0] === 1) {
				// Designation with a variable
				troopId = $gameVariables.value(params[1]);
			} else {
				// Same as Random Encounters
				troopId = $gamePlayer.makeEncounterTroopId();
			}
			if ($dataTroops[troopId]) {
				BattleManager.setup(troopId, params[2], params[3]);
				BattleManager.setEventCallback((n: any) => {
					this._branch[this._indent] = n;
				});
				$gamePlayer.makeEncounterCount();
				SceneManager.push(Scene_Battle);
			}
		}
		return true;
	}

	command601(..._args: any[]): any {
		if (this._branch[this._indent] !== 0) {
			this.skipBranch();
		}
		return true;
	}

	command602(..._args: any[]): any {
		if (this._branch[this._indent] !== 1) {
			this.skipBranch();
		}
		return true;
	}

	command603(..._args: any[]): any {
		if (this._branch[this._indent] !== 2) {
			this.skipBranch();
		}
		return true;
	}

	command302(params?: any, ..._args: any[]): any {
		if (!$gameParty.inBattle()) {
			const goods: any = [params];
			while (this.nextEventCode() === 605) {
				this._index++;
				goods.push(this.currentCommand().parameters);
			}
			SceneManager.push(Scene_Shop);
			SceneManager.prepareNextScene(goods, params[4]);
		}
		return true;
	}

	command303(params?: any, ..._args: any[]): any {
		if (!$gameParty.inBattle()) {
			if ($dataActors[params[0]]) {
				SceneManager.push(Scene_Name);
				SceneManager.prepareNextScene(params[0], params[1]);
			}
		}
		return true;
	}

	command311(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[2], params[3], params[4]);
		this.iterateActorEx(params[0], params[1], (actor: any) => {
			this.changeHp(actor, value, params[5]);
		});
		return true;
	}

	command312(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[2], params[3], params[4]);
		this.iterateActorEx(params[0], params[1], (actor: any) => {
			actor.gainMp(value);
		});
		return true;
	}

	command326(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[2], params[3], params[4]);
		this.iterateActorEx(params[0], params[1], (actor: any) => {
			actor.gainTp(value);
		});
		return true;
	}

	command313(params?: any, ..._args: any[]): any {
		this.iterateActorEx(params[0], params[1], (actor: any) => {
			const alreadyDead: any = actor.isDead();
			if (params[2] === 0) {
				actor.addState(params[3]);
			} else {
				actor.removeState(params[3]);
			}
			if (actor.isDead() && !alreadyDead) {
				actor.performCollapse();
			}
			actor.clearResult();
		});
		return true;
	}

	command314(params?: any, ..._args: any[]): any {
		this.iterateActorEx(params[0], params[1], (actor: any) => {
			actor.recoverAll();
		});
		return true;
	}

	command315(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[2], params[3], params[4]);
		this.iterateActorEx(params[0], params[1], (actor: any) => {
			actor.changeExp(actor.currentExp() + value, params[5]);
		});
		return true;
	}

	command316(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[2], params[3], params[4]);
		this.iterateActorEx(params[0], params[1], (actor: any) => {
			actor.changeLevel(actor.level + value, params[5]);
		});
		return true;
	}

	command317(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[3], params[4], params[5]);
		this.iterateActorEx(params[0], params[1], (actor: any) => {
			actor.addParam(params[2], value);
		});
		return true;
	}

	command318(params?: any, ..._args: any[]): any {
		this.iterateActorEx(params[0], params[1], (actor: any) => {
			if (params[2] === 0) {
				actor.learnSkill(params[3]);
			} else {
				actor.forgetSkill(params[3]);
			}
		});
		return true;
	}

	command319(params?: any, ..._args: any[]): any {
		const actor: any = $gameActors.actor(params[0]);
		if (actor) {
			actor.changeEquipById(params[1], params[2]);
		}
		return true;
	}

	command320(params?: any, ..._args: any[]): any {
		const actor: any = $gameActors.actor(params[0]);
		if (actor) {
			actor.setName(params[1]);
		}
		return true;
	}

	command321(params?: any, ..._args: any[]): any {
		const actor: any = $gameActors.actor(params[0]);
		if (actor && $dataClasses[params[1]]) {
			actor.changeClass(params[1], params[2]);
		}
		return true;
	}

	command322(params?: any, ..._args: any[]): any {
		const actor: any = $gameActors.actor(params[0]);
		if (actor) {
			actor.setCharacterImage(params[1], params[2]);
			actor.setFaceImage(params[3], params[4]);
			actor.setBattlerImage(params[5]);
		}
		$gamePlayer.refresh();
		return true;
	}

	command323(params?: any, ..._args: any[]): any {
		const vehicle: any = $gameMap.vehicle(params[0]);
		if (vehicle) {
			vehicle.setImage(params[1], params[2]);
		}
		return true;
	}

	command324(params?: any, ..._args: any[]): any {
		const actor: any = $gameActors.actor(params[0]);
		if (actor) {
			actor.setNickname(params[1]);
		}
		return true;
	}

	command325(params?: any, ..._args: any[]): any {
		const actor: any = $gameActors.actor(params[0]);
		if (actor) {
			actor.setProfile(params[1]);
		}
		return true;
	}

	command331(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[1], params[2], params[3]);
		this.iterateEnemyIndex(params[0], (enemy: any) => {
			this.changeHp(enemy, value, params[4]);
		});
		return true;
	}

	command332(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[1], params[2], params[3]);
		this.iterateEnemyIndex(params[0], (enemy: any) => {
			enemy.gainMp(value);
		});
		return true;
	}

	command342(params?: any, ..._args: any[]): any {
		const value: any = this.operateValue(params[1], params[2], params[3]);
		this.iterateEnemyIndex(params[0], (enemy: any) => {
			enemy.gainTp(value);
		});
		return true;
	}

	command333(params?: any, ..._args: any[]): any {
		this.iterateEnemyIndex(params[0], (enemy: any) => {
			const alreadyDead: any = enemy.isDead();
			if (params[1] === 0) {
				enemy.addState(params[2]);
			} else {
				enemy.removeState(params[2]);
			}
			if (enemy.isDead() && !alreadyDead) {
				enemy.performCollapse();
			}
			enemy.clearResult();
		});
		return true;
	}

	command334(params?: any, ..._args: any[]): any {
		this.iterateEnemyIndex(params[0], (enemy: any) => {
			enemy.recoverAll();
		});
		return true;
	}

	command335(params?: any, ..._args: any[]): any {
		this.iterateEnemyIndex(params[0], (enemy: any) => {
			enemy.appear();
			$gameTroop.makeUniqueNames();
		});
		return true;
	}

	command336(params?: any, ..._args: any[]): any {
		this.iterateEnemyIndex(params[0], (enemy: any) => {
			enemy.transform(params[1]);
			$gameTroop.makeUniqueNames();
		});
		return true;
	}

	command337(params?: any, ..._args: any[]): any {
		let param: any = params[0];
		if (params[2]) {
			param = -1;
		}
		const targets: any = [];
		this.iterateEnemyIndex(param, (enemy: any) => {
			if (enemy.isAlive()) {
				targets.push(enemy);
			}
		});
		$gameTemp.requestAnimation(targets, params[1]);
		return true;
	}

	command339(params?: any, ..._args: any[]): any {
		this.iterateBattler(params[0], params[1], (battler: any) => {
			if (!battler.isDeathStateAffected()) {
				battler.forceAction(params[2], params[3]);
				BattleManager.forceAction(battler);
				this.setWaitMode("action");
			}
		});
		return true;
	}

	command340(..._args: any[]): any {
		BattleManager.abort();
		return true;
	}

	command351(..._args: any[]): any {
		if (!$gameParty.inBattle()) {
			SceneManager.push(Scene_Menu);
			Window_MenuCommand.initCommandPosition();
		}
		return true;
	}

	command352(..._args: any[]): any {
		if (!$gameParty.inBattle()) {
			SceneManager.push(Scene_Save);
		}
		return true;
	}

	command353(..._args: any[]): any {
		SceneManager.goto(Scene_Gameover);
		return true;
	}

	command354(..._args: any[]): any {
		SceneManager.goto(Scene_Title);
		return true;
	}

	command355(..._args: any[]): any {
		let script: any = this.currentCommand().parameters[0] + "\n";
		while (this.nextEventCode() === 655) {
			this._index++;
			script += this.currentCommand().parameters[0] + "\n";
		}
		// eslint-disable-next-line no-eval
		eval(script);
		return true;
	}

	command356(params?: any, ..._args: any[]): any {
		const args: any = params[0].split(" ");
		const command: any = args.shift();
		this.pluginCommand(command, args);
		return true;
	}

	pluginCommand(_command?: string, _args?: any[], ..._extra: any[]): any {
		// Handled by the Akashic platform adapter.
	}

	command357(params?: any, ..._args: any[]): any {
		const pluginName: any = Utils.extractFileName(params[0]);
		PluginManager.callCommand(this, pluginName, params[1], params[3]);
		return true;
	}
}
