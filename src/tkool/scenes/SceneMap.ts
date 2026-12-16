import { Graphics } from "../core/Graphics";
import { Input } from "../core/Input";
import { Rectangle } from "../core/Rectangle";
import { TouchInput } from "../core/TouchInput";
import { AudioManager } from "../managers/AudioManager";
import { BattleManager } from "../managers/BattleManager";
import { ConfigManager } from "../managers/ConfigManager";
import { DataManager } from "../managers/DataManager";
import { EffectManager } from "../managers/EffectManager";
import { $gamePlayer, $gameMap, $gameScreen, $gameTimer, $gameTemp, $gameMessage, $gameSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { SceneManager } from "../managers/SceneManager";
import { SoundManager } from "../managers/SoundManager";
import { Sprite_Button } from "../sprites/SpriteButton";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Spriteset_Map } from "../sprites/SpritesetMap";
import { Window_MapName } from "../windows/WindowMapName";
import { Window_MenuCommand } from "../windows/WindowMenuCommand";
import type { Window_Message } from "../windows/WindowMessage";
import type { Window_ScrollText } from "../windows/WindowScrollText";
import { Scene_Battle } from "./SceneBattle";
import { Scene_Gameover } from "./SceneGameOver";
import { Scene_Load } from "./SceneLoad";
import { Scene_Menu } from "./SceneMenu";
import { Scene_Message } from "./SceneMessage";
import { Scene_Title } from "./SceneTitle";

// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

// TODO: 以下のでっち上げをなんとかする。
// declare const Scene_Load: any;
// eslint-disable-next-line @typescript-eslint/naming-convention
declare const Scene_Debug: any;

export class Scene_Map extends Scene_Message {
	[key: string]: any;

	menuCalling: boolean;

	_waitCount: number;

	_encounterEffectDuration: number;

	_mapLoaded: boolean;

	_touchCount: number;

	_transfer: boolean;

	_mapNameWindow: Window_MapName;

	_messageWindow: Window_Message;

	_spriteset: Spriteset_Map;

	_scrollTextWindow: Window_ScrollText;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Map.prototype) {
			this.initialize();
		}
	}

	create(..._args: any[]) {
		super.create();
		this._transfer = $gamePlayer.isTransferring();
		const mapId: any = this._transfer ? $gamePlayer.newMapId() : $gameMap.mapId();
		DataManager.loadMapData(mapId);
	}

	isReady(..._args: any[]) {
		if (!this._mapLoaded && DataManager.isMapLoaded()) {
			// NOTE: `assetLoadHandler()` で呼び出す
			// this.onMapLoaded();
			// this._mapLoaded = true;
		}

		return this._mapLoaded && super.isReady();
	}

	assetLoadHandler(
		_asset: g.Asset,
		_assetManager: g.AssetManager,
		_holder: g.AssetHolder<g.SceneRequestAssetHandler>,
		..._args: any[]
	): number {
		if (this._mapLoaded) {
			return 0;
		}

		if (DataManager.isMapLoaded()) {
			this.onMapLoaded(); // 画像のロードリクエストが走っているはず
			this._mapLoaded = true;
		}
		return 0;
	}

	initialize(..._args: any[]): any {
		Scene_Message.prototype.initialize.call(this);
		this._waitCount = 0;
		this._encounterEffectDuration = 0;
		this._mapLoaded = false;
		this._touchCount = 0;
		this._menuEnabled = false;
	}

	onMapLoaded(..._args: any[]): any {
		if (this._transfer) {
			$gamePlayer.performTransfer();
		}
		this.createDisplayObjects();
	}

	onTransfer(..._args: any[]): any {
		ImageManager.clear();
		EffectManager.clear();
	}

	start(..._args: any[]): any {
		Scene_Message.prototype.start.call(this);
		SceneManager.clearStack();
		if (this._transfer) {
			this.fadeInForTransfer();
			this.onTransferEnd();
		} else if (this.needsFadeIn()) {
			this.startFadeIn(this.fadeSpeed(), false);
		}
		this.menuCalling = false;
	}

	onTransferEnd(..._args: any[]): any {
		this._mapNameWindow.open();
		$gameMap.autoplay();
		if (this.shouldAutosave()) {
			this.requestAutosave();
		}
	}

	shouldAutosave(..._args: any[]): any {
		return !this._lastMapWasNull;
	}

	update(..._args: any[]): any {
		Scene_Message.prototype.update.call(this);
		this.updateDestination();
		this.updateMenuButton();
		this.updateMapNameWindow();
		this.updateMainMultiply();
		if (this.isSceneChangeOk()) {
			this.updateScene();
		} else if (SceneManager.isNextScene(Scene_Battle)) {
			this.updateEncounterEffect();
		}
		this.updateWaitCount();
	}

	updateMainMultiply(..._args: any[]): any {
		if (this.isFastForward()) {
			this.cancelMessageWait();
			this.updateMain();
		}
		this.updateMain();
	}

	updateMain(..._args: any[]): any {
		$gameMap.update(this.isActive());
		$gamePlayer.update(this.isPlayerActive());
		$gameTimer.update(this.isActive());
		$gameScreen.update();
	}

	isPlayerActive(..._args: any[]): any {
		return this.isActive() && !this.isFading();
	}

	isFastForward(..._args: any[]): any {
		return $gameMap.isEventRunning() && !SceneManager.isSceneChanging() && (Input.isLongPressed("ok") || TouchInput.isLongPressed());
	}

	stop(..._args: any[]): any {
		Scene_Message.prototype.stop.call(this);
		$gamePlayer.straighten();
		this._mapNameWindow.close();
		if (this.needsSlowFadeOut()) {
			this.startFadeOut(this.slowFadeSpeed(), false);
		} else if (SceneManager.isNextScene(Scene_Map)) {
			this.fadeOutForTransfer();
		} else if (SceneManager.isNextScene(Scene_Battle)) {
			this.launchBattle();
		}
	}

	isBusy(..._args: any[]): any {
		return (
			this.isMessageWindowClosing() ||
			this._waitCount > 0 ||
			this._encounterEffectDuration > 0 ||
			Scene_Message.prototype.isBusy.call(this)
		);
	}

	terminate(..._args: any[]): any {
		Scene_Message.prototype.terminate.call(this);
		if (!SceneManager.isNextScene(Scene_Battle)) {
			this._spriteset.update();
			this._mapNameWindow.hide();
			this.hideMenuButton();
			SceneManager.snapForBackground();
		}
		$gameScreen.clearZoom();
	}

	needsFadeIn(..._args: any[]): any {
		return SceneManager.isPreviousScene(Scene_Battle) || SceneManager.isPreviousScene(Scene_Load);
	}

	needsSlowFadeOut(..._args: any[]): any {
		return SceneManager.isNextScene(Scene_Title) || SceneManager.isNextScene(Scene_Gameover);
	}

	updateWaitCount(..._args: any[]): any {
		if (this._waitCount > 0) {
			this._waitCount--;
			return true;
		}
		return false;
	}

	updateDestination(..._args: any[]): any {
		if (this.isMapTouchOk()) {
			this.processMapTouch();
		} else {
			$gameTemp.clearDestination();
			this._touchCount = 0;
		}
	}

	updateMenuButton(..._args: any[]): any {
		if (this._menuButton) {
			const menuEnabled: any = this.isMenuEnabled();
			if (menuEnabled === this._menuEnabled) {
				this._menuButton.visible = this._menuEnabled;
			} else {
				this._menuEnabled = menuEnabled;
			}
		}
	}

	hideMenuButton(..._args: any[]): any {
		if (this._menuButton) {
			this._menuButton.visible = false;
			this._menuEnabled = false;
		}
	}

	updateMapNameWindow(..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			this._mapNameWindow.close();
		}
	}

	isMenuEnabled(..._args: any[]): any {
		return $gameSystem.isMenuEnabled() && !$gameMap.isEventRunning();
	}

	isMapTouchOk(..._args: any[]): any {
		return this.isActive() && $gamePlayer.canMove();
	}

	processMapTouch(..._args: any[]): any {
		if (TouchInput.isTriggered() || this._touchCount > 0) {
			if (TouchInput.isPressed() && !this.isAnyButtonPressed()) {
				if (this._touchCount === 0 || this._touchCount >= 15) {
					this.onMapTouch();
				}
				this._touchCount++;
			} else {
				this._touchCount = 0;
			}
		}
	}

	isAnyButtonPressed(..._args: any[]): any {
		return this._menuButton && this._menuButton.isPressed();
	}

	onMapTouch(..._args: any[]): any {
		const x: any = $gameMap.canvasToMapX(TouchInput.x);
		const y: any = $gameMap.canvasToMapY(TouchInput.y);
		$gameTemp.setDestination(x, y);
	}

	isSceneChangeOk(..._args: any[]): any {
		return this.isActive() && !$gameMessage.isBusy();
	}

	updateScene(..._args: any[]): any {
		this.checkGameover();
		if (!SceneManager.isSceneChanging()) {
			this.updateTransferPlayer();
		}
		if (!SceneManager.isSceneChanging()) {
			this.updateEncounter();
		}
		if (!SceneManager.isSceneChanging()) {
			this.updateCallMenu();
		}
		if (!SceneManager.isSceneChanging()) {
			this.updateCallDebug();
		}
	}

	createDisplayObjects(..._args: any[]): any {
		this.createSpriteset();
		this.createWindowLayer();
		this.createAllWindows();
		this.createButtons();
	}

	createSpriteset(..._args: any[]): any {
		this._spriteset = new Spriteset_Map();
		this.addChild(this._spriteset);
		this._spriteset.update();
	}

	createAllWindows(..._args: any[]): any {
		this.createMapNameWindow();
		Scene_Message.prototype.createAllWindows.call(this);
	}

	createMapNameWindow(..._args: any[]): any {
		const rect: any = this.mapNameWindowRect();
		this._mapNameWindow = new Window_MapName(rect);
		this.addWindow(this._mapNameWindow);
	}

	mapNameWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = 0;
		const ww: any = 360;
		const wh: any = this.calcWindowHeight(1, false);
		return new Rectangle(wx, wy, ww, wh);
	}

	createButtons(..._args: any[]): any {
		if (ConfigManager.touchUI) {
			this.createMenuButton();
		}
	}

	createMenuButton(..._args: any[]): any {
		this._menuButton = new Sprite_Button("menu");
		this._menuButton.x = Graphics.boxWidth - this._menuButton.width - 4;
		this._menuButton.y = this.buttonY();
		this._menuButton.visible = false;
		this.addWindow(this._menuButton);
	}

	updateTransferPlayer(..._args: any[]): any {
		if ($gamePlayer.isTransferring()) {
			SceneManager.goto(Scene_Map);
		}
	}

	updateEncounter(..._args: any[]): any {
		if ($gamePlayer.executeEncounter()) {
			SceneManager.push(Scene_Battle);
		}
	}

	updateCallMenu(..._args: any[]): any {
		if (this.isMenuEnabled()) {
			if (this.isMenuCalled()) {
				this.menuCalling = true;
			}
			if (this.menuCalling && !$gamePlayer.isMoving()) {
				this.callMenu();
			}
		} else {
			this.menuCalling = false;
		}
	}

	isMenuCalled(..._args: any[]): any {
		return Input.isTriggered("menu") || TouchInput.isCancelled();
	}

	callMenu(..._args: any[]): any {
		SoundManager.playOk();
		SceneManager.push(Scene_Menu);
		Window_MenuCommand.initCommandPosition();
		$gameTemp.clearDestination();
		this._mapNameWindow.hide();
		this._waitCount = 2;
	}

	updateCallDebug(..._args: any[]): any {
		if (this.isDebugCalled()) {
			SceneManager.push(Scene_Debug);
		}
	}

	isDebugCalled(..._args: any[]): any {
		return Input.isTriggered("debug") && $gameTemp.isPlaytest();
	}

	fadeInForTransfer(..._args: any[]): any {
		const fadeType: any = $gamePlayer.fadeType();
		switch (fadeType) {
			case 0:
			case 1:
				this.startFadeIn(this.fadeSpeed(), fadeType === 1);
				break;
		}
	}

	fadeOutForTransfer(..._args: any[]): any {
		const fadeType: any = $gamePlayer.fadeType();
		switch (fadeType) {
			case 0:
			case 1:
				this.startFadeOut(this.fadeSpeed(), fadeType === 1);
				break;
		}
	}

	launchBattle(..._args: any[]): any {
		BattleManager.saveBgmAndBgs();
		this.stopAudioOnBattleStart();
		SoundManager.playBattleStart();
		this.startEncounterEffect();
		this._mapNameWindow.hide();
	}

	stopAudioOnBattleStart(..._args: any[]): any {
		if (!AudioManager.isCurrentBgm($gameSystem.battleBgm())) {
			AudioManager.stopBgm();
		}
		AudioManager.stopBgs();
		AudioManager.stopMe();
		AudioManager.stopSe();
	}

	startEncounterEffect(..._args: any[]): any {
		this._spriteset.hideCharacters();
		this._encounterEffectDuration = this.encounterEffectSpeed();
	}

	updateEncounterEffect(..._args: any[]): any {
		if (this._encounterEffectDuration > 0) {
			this._encounterEffectDuration--;
			const speed: any = this.encounterEffectSpeed();
			const n: any = speed - this._encounterEffectDuration;
			const p: any = n / speed;
			const q: any = ((p - 1) * 20 * p + 5) * p + 1;
			const zoomX: any = $gamePlayer.screenX();
			const zoomY: any = $gamePlayer.screenY() - 24;
			if (n === 2) {
				$gameScreen.setZoom(zoomX, zoomY, 1);
				this.snapForBattleBackground();
				this.startFlashForEncounter(speed / 2);
			}
			$gameScreen.setZoom(zoomX, zoomY, q);
			if (n === Math.floor(speed / 6)) {
				this.startFlashForEncounter(speed / 2);
			}
			if (n === Math.floor(speed / 2)) {
				BattleManager.playBattleBgm();
				this.startFadeOut(this.fadeSpeed());
			}
		}
	}

	snapForBattleBackground(..._args: any[]): any {
		this._windowLayer.visible = false;
		SceneManager.snapForBackground();
		this._windowLayer.visible = true;
	}

	startFlashForEncounter(duration?: any, ..._args: any[]): any {
		const color: any = [255, 255, 255, 255];
		$gameScreen.startFlash(color, duration);
	}

	encounterEffectSpeed(..._args: any[]): any {
		return 60;
	}
}
