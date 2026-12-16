// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Utils } from "../core/Utils";
import { ColorManager } from "../managers/ColorManager";
import { ConfigManager } from "../managers/ConfigManager";
import { DataManager } from "../managers/DataManager";
import { FontManager } from "../managers/FontManager";
import { $dataSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { SceneManager } from "../managers/SceneManager";
import { SoundManager } from "../managers/SoundManager";
import { Window_TitleCommand } from "../windows/WindowTitleCommand";
import { Scene_Base } from "./SceneBase";
import { Scene_Splash } from "./SceneSplash";
import { Scene_Title } from "./SceneTitle";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Boot extends Scene_Base {
	[key: string]: any;

	_startDate: number;

	static loadSystemImages(..._args: any[]) {
		for (const name of ["IconSet", "Balloon", "Shadow1", "Shadow2", "States", "Weapons1", "Weapons2", "Weapons3", "ButtonSet"]) {
			// Deployment may omit unused battle images. Only preload assets that exist;
			// an actual attempt to use a missing image still reports the normal error.
			if (g.game._assetManager.resolvePatternsToAssetIds([`/assets/img/system/${name}.png`]).length) {
				ImageManager.reserveSystem(name);
			}
		}
	}

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Boot.prototype) {
			this.initialize();
		}
	}

	create(..._args: any[]): any {
		Scene_Base.prototype.create.call(this);
		DataManager.loadDatabase();
		DataManager.loadGlobalInfo();
		ConfigManager.load();
		this.loadSystemWindowImage();
		Scene_Boot.loadSystemImages();
		ColorManager.loadWindowskin();
	}

	loadSystemWindowImage(..._args: any[]) {
		ImageManager.reserveSystem("Window");
	}

	isReady(..._args: any[]): any {
		return Scene_Base.prototype.isReady.call(this) && DataManager.isDatabaseLoaded() && ConfigManager.isLoaded();
	}

	isGameFontLoaded(..._args: any[]) {
		if (Graphics.isFontLoaded("GameFont")) {
			return true;
		} else if (!Graphics.canUseCssFontLoading()) {
			const elapsed: any = Date.now() - this._startDate;
			if (elapsed >= 60000) {
				throw new Error("Failed to load GameFont");
			}
		}
	}

	start(..._args: any[]): any {
		Scene_Base.prototype.start.call(this);
		this.loadGameFonts();
		SoundManager.preloadImportantSounds();
		this.resizeScreen();
		this.checkPlayerLocation();
		DataManager.setupNewGame();
		SceneManager.goto(Scene_Title);
	}

	updateDocumentTitle(..._args: any[]) {
		// document.title = $dataSystem.gameTitle;
	}

	initialize(..._args: any[]): any {
		Scene_Base.prototype.initialize.call(this);
		this._databaseLoaded = false;
	}

	onDatabaseLoaded(..._args: any[]): any {
		this.setEncryptionInfo();
		this.loadSystemImages();
		this.loadPlayerData();
		this.loadGameFonts();
	}

	setEncryptionInfo(..._args: any[]): any {
		const hasImages: any = $dataSystem.hasEncryptedImages;
		const hasAudio: any = $dataSystem.hasEncryptedAudio;
		const key: any = $dataSystem.encryptionKey;
		Utils.setEncryptionInfo(hasImages, hasAudio, key);
	}

	loadSystemImages(..._args: any[]): any {
		ColorManager.loadWindowskin();
		ImageManager.loadSystem("IconSet");
	}

	loadPlayerData(..._args: any[]): any {
		DataManager.loadGlobalInfo();
		ConfigManager.load();
	}

	loadGameFonts(..._args: any[]): any {
		const advanced: any = $dataSystem.advanced;
		FontManager.load("rmmz-mainfont", advanced.mainFontFilename);
		FontManager.load("rmmz-numberfont", advanced.numberFontFilename);
	}

	isPlayerDataLoaded(..._args: any[]): any {
		return DataManager.isGlobalInfoLoaded() && ConfigManager.isLoaded();
	}

	startNormalGame(..._args: any[]): any {
		this.checkPlayerLocation();
		DataManager.setupNewGame();
		Window_TitleCommand.initCommandPosition();
		SceneManager.goto(Scene_Splash);
	}

	resizeScreen(..._args: any[]): any {
		const screenWidth: any = $dataSystem.advanced.screenWidth;
		const screenHeight: any = $dataSystem.advanced.screenHeight;
		Graphics.resize(screenWidth, screenHeight);
		Graphics.defaultScale = this.screenScale();
		this.adjustBoxSize();
		this.adjustWindow();
	}

	adjustBoxSize(..._args: any[]): any {
		const uiAreaWidth: any = $dataSystem.advanced.uiAreaWidth;
		const uiAreaHeight: any = $dataSystem.advanced.uiAreaHeight;
		const boxMargin: any = 4;
		Graphics.boxWidth = uiAreaWidth - boxMargin * 2;
		Graphics.boxHeight = uiAreaHeight - boxMargin * 2;
	}

	adjustWindow(..._args: any[]): any {
		// Handled by the Akashic platform adapter.
	}

	screenScale(..._args: any[]): any {
		if ("screenScale" in $dataSystem.advanced) {
			return $dataSystem.advanced.screenScale;
		} else {
			return 1;
		}
	}

	checkPlayerLocation(..._args: any[]): any {
		if ($dataSystem.startMapId === 0) {
			throw new Error("Player's starting position is not set");
		}
	}
}
