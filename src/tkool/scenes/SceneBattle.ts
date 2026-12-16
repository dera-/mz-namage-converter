// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { AudioManager } from "../managers/AudioManager";
import { BattleManager } from "../managers/BattleManager";
import { ConfigManager } from "../managers/ConfigManager";
import { $gameTimer, $gameScreen, $gameParty, $gameTroop, $gameMessage } from "../managers/globals";
import { SceneManager } from "../managers/SceneManager";
import { Sprite_Button } from "../sprites/SpriteButton";
import { Spriteset_Battle } from "../sprites/SpritesetBattle";
import { Window_ActorCommand } from "../windows/WindowActorCommand";
import { Window_BattleActor } from "../windows/WindowBattleActor";
import { Window_BattleEnemy } from "../windows/WindowBattleEnemy";
import { Window_BattleItem } from "../windows/WindowBattleItem";
import { Window_BattleLog } from "../windows/WindowBattleLog";
import { Window_BattleSkill } from "../windows/WindowBattleSkill";
import { Window_BattleStatus } from "../windows/WindowBattleStatus";
import { Window_Help } from "../windows/WindowHelp";
import type { Window_Message } from "../windows/WindowMessage";
import { Window_PartyCommand } from "../windows/WindowPartyCommand";
import type { Window_ScrollText } from "../windows/WindowScrollText";
import { Scene_Gameover } from "./SceneGameOver";
import { Scene_Map } from "./SceneMap";
import { Scene_Message } from "./SceneMessage";
import { Scene_Title } from "./SceneTitle";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Battle extends Scene_Message {
	[key: string]: any;

	_logWindow: Window_BattleLog;

	_statusWindow: Window_BattleStatus;

	_partyCommandWindow: Window_PartyCommand;

	_actorCommandWindow: Window_ActorCommand;

	_helpWindow: Window_Help;

	_skillWindow: Window_BattleSkill;

	_itemWindow: Window_BattleItem;

	_actorWindow: Window_BattleActor;

	_enemyWindow: Window_BattleEnemy;

	_messageWindow: Window_Message;

	_scrollTextWindow: Window_ScrollText;

	_spriteset: Spriteset_Battle;

	constructor(..._args: any[]) {
		super();

		if (Object.getPrototypeOf(this) === Scene_Battle.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_Message.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_Message.prototype.create.call(this);
		this.createDisplayObjects();
	}

	start(..._args: any[]): any {
		Scene_Message.prototype.start.call(this);
		BattleManager.playBattleBgm();
		BattleManager.startBattle();
		this._statusWindow.refresh();
		this.startFadeIn(this.fadeSpeed(), false);
	}

	update(..._args: any[]): any {
		const active: any = this.isActive();
		$gameTimer.update(active);
		$gameScreen.update();
		this.updateVisibility();
		if (active && !this.isBusy()) {
			this.updateBattleProcess();
		}
		Scene_Message.prototype.update.call(this);
	}

	updateVisibility(..._args: any[]): any {
		this.updateLogWindowVisibility();
		this.updateStatusWindowVisibility();
		this.updateInputWindowVisibility();
		this.updateCancelButton();
	}

	updateBattleProcess(..._args: any[]): any {
		BattleManager.update(this.isTimeActive());
	}

	isTimeActive(..._args: any[]): any {
		if (BattleManager.isActiveTpb()) {
			return !this._skillWindow.active && !this._itemWindow.active;
		} else {
			return !this.isAnyInputWindowActive();
		}
	}

	isAnyInputWindowActive(..._args: any[]): any {
		return (
			this._partyCommandWindow.active ||
			this._actorCommandWindow.active ||
			this._skillWindow.active ||
			this._itemWindow.active ||
			this._actorWindow.active ||
			this._enemyWindow.active
		);
	}

	changeInputWindow(..._args: any[]): any {
		this.hideSubInputWindows();
		if (BattleManager.isInputting()) {
			if (BattleManager.actor()) {
				this.startActorCommandSelection();
			} else {
				this.startPartyCommandSelection();
			}
		} else {
			this.endCommandSelection();
		}
	}

	stop(..._args: any[]): any {
		Scene_Message.prototype.stop.call(this);
		if (this.needsSlowFadeOut()) {
			this.startFadeOut(this.slowFadeSpeed(), false);
		} else {
			this.startFadeOut(this.fadeSpeed(), false);
		}
		this._statusWindow.close();
		this._partyCommandWindow.close();
		this._actorCommandWindow.close();
	}

	terminate(..._args: any[]): any {
		Scene_Message.prototype.terminate.call(this);
		$gameParty.onBattleEnd();
		$gameTroop.onBattleEnd();
		AudioManager.stopMe();
		if (this.shouldAutosave()) {
			this.requestAutosave();
		}
	}

	shouldAutosave(..._args: any[]): any {
		return SceneManager.isNextScene(Scene_Map);
	}

	needsSlowFadeOut(..._args: any[]): any {
		return SceneManager.isNextScene(Scene_Title) || SceneManager.isNextScene(Scene_Gameover);
	}

	updateLogWindowVisibility(..._args: any[]): any {
		this._logWindow.visible = !this._helpWindow.visible;
	}

	updateStatusWindowVisibility(..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			this._statusWindow.close();
		} else if (this.shouldOpenStatusWindow()) {
			this._statusWindow.open();
		}
		this.updateStatusWindowPosition();
	}

	shouldOpenStatusWindow(..._args: any[]): any {
		return this.isActive() && !this.isMessageWindowClosing() && !BattleManager.isBattleEnd();
	}

	updateStatusWindowPosition(..._args: any[]): any {
		const statusWindow: any = this._statusWindow;
		const targetX: any = this.statusWindowX();
		if (statusWindow.x < targetX) {
			statusWindow.x = Math.min(statusWindow.x + 16, targetX);
		}
		if (statusWindow.x > targetX) {
			statusWindow.x = Math.max(statusWindow.x - 16, targetX);
		}
	}

	statusWindowX(..._args: any[]): any {
		if (this.isAnyInputWindowActive()) {
			return this.statusWindowRect().x;
		} else {
			return this._partyCommandWindow.width / 2;
		}
	}

	updateInputWindowVisibility(..._args: any[]): any {
		if ($gameMessage.isBusy()) {
			this.closeCommandWindows();
			this.hideSubInputWindows();
		} else if (this.needsInputWindowChange()) {
			this.changeInputWindow();
		}
	}

	needsInputWindowChange(..._args: any[]): any {
		const windowActive: any = this.isAnyInputWindowActive();
		const inputting: any = BattleManager.isInputting();
		if (windowActive && inputting) {
			return this._actorCommandWindow.actor() !== BattleManager.actor();
		}
		return windowActive !== inputting;
	}

	updateCancelButton(..._args: any[]): any {
		if (this._cancelButton) {
			this._cancelButton.visible = this.isAnyInputWindowActive() && !this._partyCommandWindow.active;
		}
	}

	createDisplayObjects(..._args: any[]): any {
		this.createSpriteset();
		this.createWindowLayer();
		this.createAllWindows();
		this.createButtons();
		BattleManager.setLogWindow(this._logWindow);
		BattleManager.setSpriteset(this._spriteset);
		this._logWindow.setSpriteset(this._spriteset);
	}

	createSpriteset(..._args: any[]): any {
		this._spriteset = new Spriteset_Battle();
		this.addChild(this._spriteset);
	}

	createAllWindows(..._args: any[]): any {
		this.createLogWindow();
		this.createStatusWindow();
		this.createPartyCommandWindow();
		this.createActorCommandWindow();
		this.createHelpWindow();
		this.createSkillWindow();
		this.createItemWindow();
		this.createActorWindow();
		this.createEnemyWindow();
		Scene_Message.prototype.createAllWindows.call(this);
	}

	createLogWindow(..._args: any[]): any {
		const rect: any = this.logWindowRect();
		this._logWindow = new Window_BattleLog(rect);
		this.addWindow(this._logWindow);
	}

	logWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = 0;
		const ww: any = Graphics.boxWidth;
		const wh: any = this.calcWindowHeight(10, false);
		return new Rectangle(wx, wy, ww, wh);
	}

	createStatusWindow(..._args: any[]): any {
		const rect: any = this.statusWindowRect();
		const statusWindow: any = new Window_BattleStatus(rect);
		this.addWindow(statusWindow);
		this._statusWindow = statusWindow;
	}

	statusWindowRect(..._args: any[]): any {
		const extra: any = 10;
		const ww: any = Graphics.boxWidth - 192;
		const wh: any = this.windowAreaHeight() + extra;
		const wx: any = this.isRightInputMode() ? 0 : Graphics.boxWidth - ww;
		const wy: any = Graphics.boxHeight - wh + extra - 4;
		return new Rectangle(wx, wy, ww, wh);
	}

	createPartyCommandWindow(..._args: any[]): any {
		const rect: any = this.partyCommandWindowRect();
		const commandWindow: any = new Window_PartyCommand(rect);
		commandWindow.setHandler("fight", this.commandFight.bind(this));
		commandWindow.setHandler("escape", this.commandEscape.bind(this));
		commandWindow.deselect();
		this.addWindow(commandWindow);
		this._partyCommandWindow = commandWindow;
	}

	partyCommandWindowRect(..._args: any[]): any {
		const ww: any = 192;
		const wh: any = this.windowAreaHeight();
		const wx: any = this.isRightInputMode() ? Graphics.boxWidth - ww : 0;
		const wy: any = Graphics.boxHeight - wh;
		return new Rectangle(wx, wy, ww, wh);
	}

	createActorCommandWindow(..._args: any[]): any {
		const rect: any = this.actorCommandWindowRect();
		const commandWindow: any = new Window_ActorCommand(rect);
		commandWindow.y = Graphics.boxHeight - commandWindow.height;
		commandWindow.setHandler("attack", this.commandAttack.bind(this));
		commandWindow.setHandler("skill", this.commandSkill.bind(this));
		commandWindow.setHandler("guard", this.commandGuard.bind(this));
		commandWindow.setHandler("item", this.commandItem.bind(this));
		commandWindow.setHandler("cancel", this.commandCancel.bind(this));
		this.addWindow(commandWindow);
		this._actorCommandWindow = commandWindow;
	}

	actorCommandWindowRect(..._args: any[]): any {
		const ww: any = 192;
		const wh: any = this.windowAreaHeight();
		const wx: any = this.isRightInputMode() ? Graphics.boxWidth - ww : 0;
		const wy: any = Graphics.boxHeight - wh;
		return new Rectangle(wx, wy, ww, wh);
	}

	createHelpWindow(..._args: any[]): any {
		const rect: any = this.helpWindowRect();
		this._helpWindow = new Window_Help(rect);
		this._helpWindow.hide();
		this.addWindow(this._helpWindow);
	}

	helpWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this.helpAreaTop();
		const ww: any = Graphics.boxWidth;
		const wh: any = this.helpAreaHeight();
		return new Rectangle(wx, wy, ww, wh);
	}

	createSkillWindow(..._args: any[]): any {
		const rect: any = this.skillWindowRect();
		this._skillWindow = new Window_BattleSkill(rect);
		this._skillWindow.setHelpWindow(this._helpWindow);
		this._skillWindow.setHandler("ok", this.onSkillOk.bind(this));
		this._skillWindow.setHandler("cancel", this.onSkillCancel.bind(this));
		this.addWindow(this._skillWindow);
	}

	skillWindowRect(..._args: any[]): any {
		const ww: any = Graphics.boxWidth;
		const wh: any = this.windowAreaHeight();
		const wx: any = 0;
		const wy: any = Graphics.boxHeight - wh;
		return new Rectangle(wx, wy, ww, wh);
	}

	createItemWindow(..._args: any[]): any {
		const rect: any = this.itemWindowRect();
		this._itemWindow = new Window_BattleItem(rect);
		this._itemWindow.setHelpWindow(this._helpWindow);
		this._itemWindow.setHandler("ok", this.onItemOk.bind(this));
		this._itemWindow.setHandler("cancel", this.onItemCancel.bind(this));
		this.addWindow(this._itemWindow);
	}

	itemWindowRect(..._args: any[]): any {
		return this.skillWindowRect();
	}

	createActorWindow(..._args: any[]): any {
		const rect: any = this.actorWindowRect();
		this._actorWindow = new Window_BattleActor(rect);
		this._actorWindow.setHandler("ok", this.onActorOk.bind(this));
		this._actorWindow.setHandler("cancel", this.onActorCancel.bind(this));
		this.addWindow(this._actorWindow);
	}

	actorWindowRect(..._args: any[]): any {
		return this.statusWindowRect();
	}

	createEnemyWindow(..._args: any[]): any {
		const rect: any = this.enemyWindowRect();
		this._enemyWindow = new Window_BattleEnemy(rect);
		this._enemyWindow.setHandler("ok", this.onEnemyOk.bind(this));
		this._enemyWindow.setHandler("cancel", this.onEnemyCancel.bind(this));
		this.addWindow(this._enemyWindow);
	}

	enemyWindowRect(..._args: any[]): any {
		const wx: any = this._statusWindow.x;
		const ww: any = this._statusWindow.width;
		const wh: any = this.windowAreaHeight();
		const wy: any = Graphics.boxHeight - wh;
		return new Rectangle(wx, wy, ww, wh);
	}

	helpAreaTop(..._args: any[]): any {
		return 0;
	}

	helpAreaBottom(..._args: any[]): any {
		return this.helpAreaTop() + this.helpAreaHeight();
	}

	helpAreaHeight(..._args: any[]): any {
		return this.calcWindowHeight(2, false);
	}

	buttonAreaTop(..._args: any[]): any {
		return this.helpAreaBottom();
	}

	windowAreaHeight(..._args: any[]): any {
		return this.calcWindowHeight(4, true);
	}

	createButtons(..._args: any[]): any {
		if (ConfigManager.touchUI) {
			this.createCancelButton();
		}
	}

	createCancelButton(..._args: any[]): any {
		this._cancelButton = new Sprite_Button("cancel");
		this._cancelButton.x = Graphics.boxWidth - this._cancelButton.width - 4;
		this._cancelButton.y = this.buttonY();
		this.addWindow(this._cancelButton);
	}

	closeCommandWindows(..._args: any[]): any {
		this._partyCommandWindow.deactivate();
		this._actorCommandWindow.deactivate();
		this._partyCommandWindow.close();
		this._actorCommandWindow.close();
	}

	hideSubInputWindows(..._args: any[]): any {
		this._actorWindow.deactivate();
		this._enemyWindow.deactivate();
		this._skillWindow.deactivate();
		this._itemWindow.deactivate();
		this._actorWindow.hide();
		this._enemyWindow.hide();
		this._skillWindow.hide();
		this._itemWindow.hide();
	}

	startPartyCommandSelection(..._args: any[]): any {
		this._statusWindow.deselect();
		this._statusWindow.show();
		this._statusWindow.open();
		this._actorCommandWindow.setup(null);
		this._actorCommandWindow.close();
		this._partyCommandWindow.setup();
	}

	commandFight(..._args: any[]): any {
		this.selectNextCommand();
	}

	commandEscape(..._args: any[]): any {
		BattleManager.processEscape();
		this.changeInputWindow();
	}

	startActorCommandSelection(..._args: any[]): any {
		this._statusWindow.show();
		this._statusWindow.selectActor(BattleManager.actor());
		this._partyCommandWindow.close();
		this._actorCommandWindow.show();
		this._actorCommandWindow.setup(BattleManager.actor());
	}

	commandAttack(..._args: any[]): any {
		const action: any = BattleManager.inputtingAction();
		action.setAttack();
		this.onSelectAction();
	}

	commandSkill(..._args: any[]): any {
		this._skillWindow.setActor(BattleManager.actor());
		this._skillWindow.setStypeId(this._actorCommandWindow.currentExt());
		this._skillWindow.refresh();
		this._skillWindow.show();
		this._skillWindow.activate();
		this._statusWindow.hide();
		this._actorCommandWindow.hide();
	}

	commandGuard(..._args: any[]): any {
		const action: any = BattleManager.inputtingAction();
		action.setGuard();
		this.onSelectAction();
	}

	commandItem(..._args: any[]): any {
		this._itemWindow.refresh();
		this._itemWindow.show();
		this._itemWindow.activate();
		this._statusWindow.hide();
		this._actorCommandWindow.hide();
	}

	commandCancel(..._args: any[]): any {
		this.selectPreviousCommand();
	}

	selectNextCommand(..._args: any[]): any {
		BattleManager.selectNextCommand();
		this.changeInputWindow();
	}

	selectPreviousCommand(..._args: any[]): any {
		BattleManager.selectPreviousCommand();
		this.changeInputWindow();
	}

	startActorSelection(..._args: any[]): any {
		this._actorWindow.refresh();
		this._actorWindow.show();
		this._actorWindow.activate();
	}

	onActorOk(..._args: any[]): any {
		const action: any = BattleManager.inputtingAction();
		action.setTarget(this._actorWindow.index());
		this.hideSubInputWindows();
		this.selectNextCommand();
	}

	onActorCancel(..._args: any[]): any {
		this._actorWindow.hide();
		switch (this._actorCommandWindow.currentSymbol()) {
			case "skill":
				this._skillWindow.show();
				this._skillWindow.activate();
				break;
			case "item":
				this._itemWindow.show();
				this._itemWindow.activate();
				break;
		}
	}

	startEnemySelection(..._args: any[]): any {
		this._enemyWindow.refresh();
		this._enemyWindow.show();
		this._enemyWindow.select(0);
		this._enemyWindow.activate();
		this._statusWindow.hide();
	}

	onEnemyOk(..._args: any[]): any {
		const action: any = BattleManager.inputtingAction();
		action.setTarget(this._enemyWindow.enemyIndex());
		this.hideSubInputWindows();
		this.selectNextCommand();
	}

	onEnemyCancel(..._args: any[]): any {
		this._enemyWindow.hide();
		switch (this._actorCommandWindow.currentSymbol()) {
			case "attack":
				this._statusWindow.show();
				this._actorCommandWindow.activate();
				break;
			case "skill":
				this._skillWindow.show();
				this._skillWindow.activate();
				break;
			case "item":
				this._itemWindow.show();
				this._itemWindow.activate();
				break;
		}
	}

	onSkillOk(..._args: any[]): any {
		const skill: any = this._skillWindow.item();
		const action: any = BattleManager.inputtingAction();
		action.setSkill(skill.id);
		BattleManager.actor().setLastBattleSkill(skill);
		this.onSelectAction();
	}

	onSkillCancel(..._args: any[]): any {
		this._skillWindow.hide();
		this._statusWindow.show();
		this._actorCommandWindow.show();
		this._actorCommandWindow.activate();
	}

	onItemOk(..._args: any[]): any {
		const item: any = this._itemWindow.item();
		const action: any = BattleManager.inputtingAction();
		action.setItem(item.id);
		$gameParty.setLastItem(item);
		this.onSelectAction();
	}

	onItemCancel(..._args: any[]): any {
		this._itemWindow.hide();
		this._statusWindow.show();
		this._actorCommandWindow.show();
		this._actorCommandWindow.activate();
	}

	onSelectAction(..._args: any[]): any {
		const action: any = BattleManager.inputtingAction();
		if (!action.needsSelection()) {
			this.selectNextCommand();
		} else if (action.isForOpponent()) {
			this.startEnemySelection();
		} else {
			this.startActorSelection();
		}
	}

	endCommandSelection(..._args: any[]): any {
		this.closeCommandWindows();
		this.hideSubInputWindows();
		this._statusWindow.deselect();
		this._statusWindow.show();
	}
}
