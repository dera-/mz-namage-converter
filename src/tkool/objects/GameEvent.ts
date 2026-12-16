// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import {
	$gameMap,
	$gameSwitches,
	$dataMap,
	$gamePlayer,
	$gameActors,
	$gameParty,
	$gameVariables,
	$gameSelfSwitches,
	$dataItems
} from "../managers/globals";
import { Game_Character } from "./GameCharacter";
import { Game_Interpreter } from "./GameInterpreter";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Event extends Game_Character {
	[key: string]: any;

	_mapId: number;

	_eventId: number;

	_moveType: number;

	_trigger: number;

	_starting: boolean;

	_erased: boolean;

	_pageIndex: number;

	_originalPattern: number;

	_originalDirection: number;

	_prelockDirection: number;

	_locked: boolean;

	_interpreter: Game_Interpreter;

	constructor(mapId: number, eventId: number, ..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Game_Event.prototype) {
			this.initialize(mapId, eventId);
		}
	}

	initialize(mapId?: any, eventId?: any, ..._args: any[]): any {
		Game_Character.prototype.initialize.call(this);
		this._mapId = mapId;
		this._eventId = eventId;
		this.locate(this.event().x, this.event().y);
		this.refresh();
	}

	initMembers(..._args: any[]): any {
		Game_Character.prototype.initMembers.call(this);
		this._moveType = 0;
		this._trigger = 0;
		this._starting = false;
		this._erased = false;
		this._pageIndex = -2;
		this._originalPattern = 1;
		this._originalDirection = 2;
		this._prelockDirection = 0;
		this._locked = false;
	}

	eventId(..._args: any[]): any {
		return this._eventId;
	}

	event(..._args: any[]): any {
		return $dataMap.events[this._eventId];
	}

	page(..._args: any[]): any {
		return this.event().pages[this._pageIndex];
	}

	list(..._args: any[]): any {
		return this.page().list;
	}

	isCollidedWithCharacters(x?: any, y?: any, ..._args: any[]): any {
		return Game_Character.prototype.isCollidedWithCharacters.call(this, x, y) || this.isCollidedWithPlayerCharacters(x, y);
	}

	isCollidedWithEvents(x?: any, y?: any, ..._args: any[]): any {
		const events: any = $gameMap.eventsXyNt(x, y);
		return events.length > 0;
	}

	isCollidedWithPlayerCharacters(x?: any, y?: any, ..._args: any[]): any {
		return this.isNormalPriority() && $gamePlayer.isCollided(x, y);
	}

	lock(..._args: any[]): any {
		if (!this._locked) {
			this._prelockDirection = this.direction();
			this.turnTowardPlayer();
			this._locked = true;
		}
	}

	unlock(..._args: any[]): any {
		if (this._locked) {
			this._locked = false;
			this.setDirection(this._prelockDirection);
		}
	}

	updateStop(..._args: any[]): any {
		if (this._locked) {
			this.resetStopCount();
		}
		Game_Character.prototype.updateStop.call(this);
		if (!this.isMoveRouteForcing()) {
			this.updateSelfMovement();
		}
	}

	updateSelfMovement(..._args: any[]): any {
		if (!this._locked && this.isNearTheScreen() && this.checkStop(this.stopCountThreshold())) {
			switch (this._moveType) {
				case 1:
					this.moveTypeRandom();
					break;
				case 2:
					this.moveTypeTowardPlayer();
					break;
				case 3:
					this.moveTypeCustom();
					break;
			}
		}
	}

	stopCountThreshold(..._args: any[]): any {
		return 30 * (5 - this.moveFrequency());
	}

	moveTypeRandom(..._args: any[]): any {
		switch (Utils.randomInt(6)) {
			case 0:
			case 1:
				this.moveRandom();
				break;
			case 2:
			case 3:
			case 4:
				this.moveForward();
				break;
			case 5:
				this.resetStopCount();
				break;
		}
	}

	moveTypeTowardPlayer(..._args: any[]): any {
		if (this.isNearThePlayer()) {
			switch (Utils.randomInt(6)) {
				case 0:
				case 1:
				case 2:
				case 3:
					this.moveTowardPlayer();
					break;
				case 4:
					this.moveRandom();
					break;
				case 5:
					this.moveForward();
					break;
			}
		} else {
			this.moveRandom();
		}
	}

	isNearThePlayer(..._args: any[]): any {
		const sx: any = Math.abs(this.deltaXFrom($gamePlayer.x));
		const sy: any = Math.abs(this.deltaYFrom($gamePlayer.y));
		return sx + sy < 20;
	}

	moveTypeCustom(..._args: any[]): any {
		this.updateRoutineMove();
	}

	isStarting(..._args: any[]): any {
		return this._starting;
	}

	clearStartingFlag(..._args: any[]): any {
		this._starting = false;
	}

	isTriggerIn(triggers?: any, ..._args: any[]): any {
		return triggers.includes(this._trigger);
	}

	start(..._args: any[]): any {
		const list: any = this.list();
		if (list && list.length > 1) {
			this._starting = true;
			if (this.isTriggerIn([0, 1, 2])) {
				this.lock();
			}
		}
	}

	erase(..._args: any[]): any {
		this._erased = true;
		this.refresh();
	}

	refresh(..._args: any[]): any {
		const newPageIndex: any = this._erased ? -1 : this.findProperPageIndex();
		if (this._pageIndex !== newPageIndex) {
			this._pageIndex = newPageIndex;
			this.setupPage();
		}
	}

	findProperPageIndex(..._args: any[]): any {
		const pages: any = this.event().pages;
		for (let i: any = pages.length - 1; i >= 0; i--) {
			const page: any = pages[i];
			if (this.meetsConditions(page)) {
				return i;
			}
		}
		return -1;
	}

	meetsConditions(page?: any, ..._args: any[]): any {
		const c: any = page.conditions;
		if (c.switch1Valid) {
			if (!$gameSwitches.value(c.switch1Id)) {
				return false;
			}
		}
		if (c.switch2Valid) {
			if (!$gameSwitches.value(c.switch2Id)) {
				return false;
			}
		}
		if (c.variableValid) {
			if ($gameVariables.value(c.variableId) < c.variableValue) {
				return false;
			}
		}
		if (c.selfSwitchValid) {
			const key: any = [this._mapId, this._eventId, c.selfSwitchCh];
			if ($gameSelfSwitches.value(key) !== true) {
				return false;
			}
		}
		if (c.itemValid) {
			const item: any = $dataItems[c.itemId];
			if (!$gameParty.hasItem(item)) {
				return false;
			}
		}
		if (c.actorValid) {
			const actor: any = $gameActors.actor(c.actorId);
			if (!$gameParty.members().includes(actor)) {
				return false;
			}
		}
		return true;
	}

	setupPage(..._args: any[]): any {
		if (this._pageIndex >= 0) {
			this.setupPageSettings();
		} else {
			this.clearPageSettings();
		}
		this.refreshBushDepth();
		this.clearStartingFlag();
		this.checkEventTriggerAuto();
	}

	clearPageSettings(..._args: any[]): any {
		this.setImage("", 0);
		this._moveType = 0;
		this._trigger = null;
		this._interpreter = null;
		this.setThrough(true);
	}

	setupPageSettings(..._args: any[]): any {
		const page: any = this.page();
		const image: any = page.image;
		if (image.tileId > 0) {
			this.setTileImage(image.tileId);
		} else {
			this.setImage(image.characterName, image.characterIndex);
		}
		if (this._originalDirection !== image.direction) {
			this._originalDirection = image.direction;
			this._prelockDirection = 0;
			this.setDirectionFix(false);
			this.setDirection(image.direction);
		}
		if (this._originalPattern !== image.pattern) {
			this._originalPattern = image.pattern;
			this.setPattern(image.pattern);
		}
		this.setMoveSpeed(page.moveSpeed);
		this.setMoveFrequency(page.moveFrequency);
		this.setPriorityType(page.priorityType);
		this.setWalkAnime(page.walkAnime);
		this.setStepAnime(page.stepAnime);
		this.setDirectionFix(page.directionFix);
		this.setThrough(page.through);
		this.setMoveRoute(page.moveRoute);
		this._moveType = page.moveType;
		this._trigger = page.trigger;
		if (this._trigger === 4) {
			this._interpreter = new Game_Interpreter();
		} else {
			this._interpreter = null;
		}
	}

	isOriginalPattern(..._args: any[]): any {
		return this.pattern() === this._originalPattern;
	}

	resetPattern(..._args: any[]): any {
		this.setPattern(this._originalPattern);
	}

	checkEventTriggerTouch(x?: any, y?: any, ..._args: any[]): any {
		if (!$gameMap.isEventRunning()) {
			if (this._trigger === 2 && $gamePlayer.pos(x, y)) {
				if (!this.isJumping() && this.isNormalPriority()) {
					this.start();
				}
			}
		}
	}

	checkEventTriggerAuto(..._args: any[]): any {
		if (this._trigger === 3) {
			this.start();
		}
	}

	update(..._args: any[]): any {
		Game_Character.prototype.update.call(this);
		this.checkEventTriggerAuto();
		this.updateParallel();
	}

	updateParallel(..._args: any[]): any {
		if (this._interpreter) {
			if (!this._interpreter.isRunning()) {
				this._interpreter.setup(this.list(), this._eventId);
			}
			this._interpreter.update();
		}
	}

	locate(x?: any, y?: any, ..._args: any[]): any {
		Game_Character.prototype.locate.call(this, x, y);
		this._prelockDirection = 0;
	}

	forceMoveRoute(moveRoute?: any, ..._args: any[]): any {
		Game_Character.prototype.forceMoveRoute.call(this, moveRoute);
		this._prelockDirection = 0;
	}
}
