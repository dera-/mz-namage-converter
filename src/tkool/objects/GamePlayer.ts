import { Input } from "../core/Input";
import { TouchInput } from "../core/TouchInput";
import { Utils } from "../core/Utils";
import { BattleManager } from "../managers/BattleManager";
import { ConfigManager } from "../managers/ConfigManager";
import {
	$dataSystem,
	$gameParty,
	$gameMap,
	$gameTemp,
	$gameMessage,
	$gameSystem,
	$dataTroops,
	set$gamePlayerFactory
} from "../managers/globals";
import { Game_Character } from "./GameCharacter";
import { Game_Followers } from "./GameFollowers";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Player extends Game_Character {
	[key: string]: any;

	_vehicleType: string;

	_vehicleGettingOn: boolean;

	_vehicleGettingOff: boolean;

	_dashing: boolean;

	_needsMapReload: boolean;

	_transferring: boolean;

	_newMapId: number;

	_newX: number;

	_newY: number;

	_newDirection: number;

	_fadeType: number;

	_followers: Game_Followers;

	_encounterCount: number;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Game_Player.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Game_Character.prototype.initialize.call(this);
		this.setTransparent($dataSystem.optTransparent);
	}

	initMembers(..._args: any[]): any {
		Game_Character.prototype.initMembers.call(this);
		this._vehicleType = "walk";
		this._vehicleGettingOn = false;
		this._vehicleGettingOff = false;
		this._dashing = false;
		this._needsMapReload = false;
		this._transferring = false;
		this._newMapId = 0;
		this._newX = 0;
		this._newY = 0;
		this._newDirection = 0;
		this._fadeType = 0;
		this._followers = new Game_Followers();
		this._encounterCount = 0;
	}

	clearTransferInfo(..._args: any[]): any {
		this._transferring = false;
		this._newMapId = 0;
		this._newX = 0;
		this._newY = 0;
		this._newDirection = 0;
	}

	followers(..._args: any[]): any {
		return this._followers;
	}

	refresh(..._args: any[]): any {
		const actor: any = $gameParty.leader();
		const characterName: any = actor ? actor.characterName() : "";
		const characterIndex: any = actor ? actor.characterIndex() : 0;
		this.setImage(characterName, characterIndex);
		this._followers.refresh();
	}

	isStopping(..._args: any[]): any {
		if (this._vehicleGettingOn || this._vehicleGettingOff) {
			return false;
		}
		return Game_Character.prototype.isStopping.call(this);
	}

	reserveTransfer(mapId?: any, x?: any, y?: any, d?: any, fadeType?: any, ..._args: any[]): any {
		this._transferring = true;
		this._newMapId = mapId;
		this._newX = x;
		this._newY = y;
		this._newDirection = d;
		this._fadeType = fadeType;
	}

	setupForNewGame(..._args: any[]): any {
		const mapId: any = $dataSystem.startMapId;
		const x: any = $dataSystem.startX;
		const y: any = $dataSystem.startY;
		this.reserveTransfer(mapId, x, y, 2, 0);
	}

	requestMapReload(..._args: any[]): any {
		this._needsMapReload = true;
	}

	isTransferring(..._args: any[]): any {
		return this._transferring;
	}

	newMapId(..._args: any[]): any {
		return this._newMapId;
	}

	fadeType(..._args: any[]): any {
		return this._fadeType;
	}

	performTransfer(..._args: any[]): any {
		if (this.isTransferring()) {
			this.setDirection(this._newDirection);
			if (this._newMapId !== $gameMap.mapId() || this._needsMapReload) {
				$gameMap.setup(this._newMapId);
				this._needsMapReload = false;
			}
			this.locate(this._newX, this._newY);
			this.refresh();
			this.clearTransferInfo();
		}
	}

	isMapPassable(x?: any, y?: any, d?: any, ..._args: any[]): any {
		const vehicle: any = this.vehicle();
		if (vehicle) {
			return vehicle.isMapPassable(x, y, d);
		} else {
			return Game_Character.prototype.isMapPassable.call(this, x, y, d);
		}
	}

	vehicle(..._args: any[]): any {
		return $gameMap.vehicle(this._vehicleType);
	}

	isInBoat(..._args: any[]): any {
		return this._vehicleType === "boat";
	}

	isInShip(..._args: any[]): any {
		return this._vehicleType === "ship";
	}

	isInAirship(..._args: any[]): any {
		return this._vehicleType === "airship";
	}

	isInVehicle(..._args: any[]): any {
		return this.isInBoat() || this.isInShip() || this.isInAirship();
	}

	isNormal(..._args: any[]): any {
		return this._vehicleType === "walk" && !this.isMoveRouteForcing();
	}

	isDashing(..._args: any[]): any {
		return this._dashing;
	}

	isDebugThrough(..._args: any[]): any {
		return Input.isPressed("control") && $gameTemp.isPlaytest();
	}

	isCollided(x?: any, y?: any, ..._args: any[]): any {
		if (this.isThrough()) {
			return false;
		} else {
			return this.pos(x, y) || this._followers.isSomeoneCollided(x, y);
		}
	}

	centerX(..._args: any[]): any {
		return ($gameMap.screenTileX() - 1) / 2;
	}

	centerY(..._args: any[]): any {
		return ($gameMap.screenTileY() - 1) / 2;
	}

	center(x?: any, y?: any, ..._args: any[]): any {
		return $gameMap.setDisplayPos(x - this.centerX(), y - this.centerY());
	}

	locate(x?: any, y?: any, ..._args: any[]): any {
		Game_Character.prototype.locate.call(this, x, y);
		this.center(x, y);
		this.makeEncounterCount();
		if (this.isInVehicle()) {
			this.vehicle().refresh();
		}
		this._followers.synchronize(x, y, this.direction());
	}

	increaseSteps(..._args: any[]): any {
		Game_Character.prototype.increaseSteps.call(this);
		if (this.isNormal()) {
			$gameParty.increaseSteps();
		}
	}

	makeEncounterCount(..._args: any[]): any {
		const n: any = $gameMap.encounterStep();
		this._encounterCount = Utils.randomInt(n) + Utils.randomInt(n) + 1;
	}

	makeEncounterTroopId(..._args: any[]): any {
		const encounterList: any = [];
		let weightSum: any = 0;
		for (const encounter of $gameMap.encounterList()) {
			if (this.meetsEncounterConditions(encounter)) {
				encounterList.push(encounter);
				weightSum += encounter.weight;
			}
		}
		if (weightSum > 0) {
			let value: any = Utils.randomInt(weightSum);
			for (const encounter of encounterList) {
				value -= encounter.weight;
				if (value < 0) {
					return encounter.troopId;
				}
			}
		}
		return 0;
	}

	meetsEncounterConditions(encounter?: any, ..._args: any[]): any {
		return encounter.regionSet.length === 0 || encounter.regionSet.includes(this.regionId());
	}

	executeEncounter(..._args: any[]): any {
		if (!$gameMap.isEventRunning() && this._encounterCount <= 0) {
			this.makeEncounterCount();
			const troopId: any = this.makeEncounterTroopId();
			if ($dataTroops[troopId]) {
				BattleManager.setup(troopId, true, false);
				BattleManager.onEncounter();
				return true;
			} else {
				return false;
			}
		} else {
			return false;
		}
	}

	startMapEvent(x?: any, y?: any, triggers?: any, normal?: any, ..._args: any[]): any {
		if (!$gameMap.isEventRunning()) {
			for (const event of $gameMap.eventsXy(x, y)) {
				if (event.isTriggerIn(triggers) && event.isNormalPriority() === normal) {
					event.start();
				}
			}
		}
	}

	moveByInput(..._args: any[]): any {
		if (!this.isMoving() && this.canMove()) {
			let direction: any = this.getInputDirection();
			if (direction > 0) {
				$gameTemp.clearDestination();
			} else if ($gameTemp.isDestinationValid()) {
				const x: any = $gameTemp.destinationX();
				const y: any = $gameTemp.destinationY();
				direction = this.findDirectionTo(x, y);
			}
			if (direction > 0) {
				this.executeMove(direction);
			}
		}
	}

	canMove(..._args: any[]): any {
		if ($gameMap.isEventRunning() || $gameMessage.isBusy()) {
			return false;
		}
		if (this.isMoveRouteForcing() || this.areFollowersGathering()) {
			return false;
		}
		if (this._vehicleGettingOn || this._vehicleGettingOff) {
			return false;
		}
		if (this.isInVehicle() && !this.vehicle().canMove()) {
			return false;
		}
		return true;
	}

	getInputDirection(..._args: any[]): any {
		return Input.dir4;
	}

	executeMove(direction?: any, ..._args: any[]): any {
		this.moveStraight(direction);
	}

	update(sceneActive?: any, ..._args: any[]): any {
		const lastScrolledX: any = this.scrolledX();
		const lastScrolledY: any = this.scrolledY();
		const wasMoving: any = this.isMoving();
		this.updateDashing();
		if (sceneActive) {
			this.moveByInput();
		}
		Game_Character.prototype.update.call(this);
		this.updateScroll(lastScrolledX, lastScrolledY);
		this.updateVehicle();
		if (!this.isMoving()) {
			this.updateNonmoving(wasMoving, sceneActive);
		}
		this._followers.update();
	}

	updateDashing(..._args: any[]): any {
		if (this.isMoving()) {
			return;
		}
		if (this.canMove() && !this.isInVehicle() && !$gameMap.isDashDisabled()) {
			this._dashing = this.isDashButtonPressed() || $gameTemp.isDestinationValid();
		} else {
			this._dashing = false;
		}
	}

	isDashButtonPressed(..._args: any[]): any {
		const shift: any = Input.isPressed("shift");
		if (ConfigManager.alwaysDash) {
			return !shift;
		} else {
			return shift;
		}
	}

	updateScroll(lastScrolledX?: any, lastScrolledY?: any, ..._args: any[]): any {
		const x1: any = lastScrolledX;
		const y1: any = lastScrolledY;
		const x2: any = this.scrolledX();
		const y2: any = this.scrolledY();
		if (y2 > y1 && y2 > this.centerY()) {
			$gameMap.scrollDown(y2 - y1);
		}
		if (x2 < x1 && x2 < this.centerX()) {
			$gameMap.scrollLeft(x1 - x2);
		}
		if (x2 > x1 && x2 > this.centerX()) {
			$gameMap.scrollRight(x2 - x1);
		}
		if (y2 < y1 && y2 < this.centerY()) {
			$gameMap.scrollUp(y1 - y2);
		}
	}

	updateVehicle(..._args: any[]): any {
		if (this.isInVehicle() && !this.areFollowersGathering()) {
			if (this._vehicleGettingOn) {
				this.updateVehicleGetOn();
			} else if (this._vehicleGettingOff) {
				this.updateVehicleGetOff();
			} else {
				this.vehicle().syncWithPlayer();
			}
		}
	}

	updateVehicleGetOn(..._args: any[]): any {
		if (!this.areFollowersGathering() && !this.isMoving()) {
			this.setDirection(this.vehicle().direction());
			this.setMoveSpeed(this.vehicle().moveSpeed());
			this._vehicleGettingOn = false;
			this.setTransparent(true);
			if (this.isInAirship()) {
				this.setThrough(true);
			}
			this.vehicle().getOn();
		}
	}

	updateVehicleGetOff(..._args: any[]): any {
		if (!this.areFollowersGathering() && this.vehicle().isLowest()) {
			this._vehicleGettingOff = false;
			this._vehicleType = "walk";
			this.setTransparent(false);
		}
	}

	updateNonmoving(wasMoving?: any, sceneActive?: any, ..._args: any[]): any {
		if (!$gameMap.isEventRunning()) {
			if (wasMoving) {
				$gameParty.onPlayerWalk();
				this.checkEventTriggerHere([1, 2]);
				if ($gameMap.setupStartingEvent()) {
					return;
				}
			}
			if (sceneActive && this.triggerAction()) {
				return;
			}
			if (wasMoving) {
				this.updateEncounterCount();
			} else {
				$gameTemp.clearDestination();
			}
		}
	}

	triggerAction(..._args: any[]): any {
		if (this.canMove()) {
			if (this.triggerButtonAction()) {
				return true;
			}
			if (this.triggerTouchAction()) {
				return true;
			}
		}
		return false;
	}

	triggerButtonAction(..._args: any[]): any {
		if (Input.isTriggered("ok")) {
			if (this.getOnOffVehicle()) {
				return true;
			}
			this.checkEventTriggerHere([0]);
			if ($gameMap.setupStartingEvent()) {
				return true;
			}
			this.checkEventTriggerThere([0, 1, 2]);
			if ($gameMap.setupStartingEvent()) {
				return true;
			}
		}
		return false;
	}

	triggerTouchAction(..._args: any[]): any {
		if ($gameTemp.isDestinationValid()) {
			const direction: any = this.direction();
			const x1: any = this.x;
			const y1: any = this.y;
			const x2: any = $gameMap.roundXWithDirection(x1, direction);
			const y2: any = $gameMap.roundYWithDirection(y1, direction);
			const x3: any = $gameMap.roundXWithDirection(x2, direction);
			const y3: any = $gameMap.roundYWithDirection(y2, direction);
			const destX: any = $gameTemp.destinationX();
			const destY: any = $gameTemp.destinationY();
			if (destX === x1 && destY === y1) {
				return this.triggerTouchActionD1(x1, y1);
			} else if (destX === x2 && destY === y2) {
				return this.triggerTouchActionD2(x2, y2);
			} else if (destX === x3 && destY === y3) {
				return this.triggerTouchActionD3(x2, y2);
			}
		}
		return false;
	}

	triggerTouchActionD1(x1?: any, y1?: any, ..._args: any[]): any {
		if ($gameMap.airship().pos(x1, y1)) {
			if (TouchInput.isTriggered() && this.getOnOffVehicle()) {
				return true;
			}
		}
		this.checkEventTriggerHere([0]);
		return $gameMap.setupStartingEvent();
	}

	triggerTouchActionD2(x2?: any, y2?: any, ..._args: any[]): any {
		if ($gameMap.boat().pos(x2, y2) || $gameMap.ship().pos(x2, y2)) {
			if (TouchInput.isTriggered() && this.getOnVehicle()) {
				return true;
			}
		}
		if (this.isInBoat() || this.isInShip()) {
			if (TouchInput.isTriggered() && this.getOffVehicle()) {
				return true;
			}
		}
		this.checkEventTriggerThere([0, 1, 2]);
		return $gameMap.setupStartingEvent();
	}

	triggerTouchActionD3(x2?: any, y2?: any, ..._args: any[]): any {
		if ($gameMap.isCounter(x2, y2)) {
			this.checkEventTriggerThere([0, 1, 2]);
		}
		return $gameMap.setupStartingEvent();
	}

	updateEncounterCount(..._args: any[]): any {
		if (this.canEncounter()) {
			this._encounterCount -= this.encounterProgressValue();
		}
	}

	canEncounter(..._args: any[]): any {
		return (
			!$gameParty.hasEncounterNone() &&
			$gameSystem.isEncounterEnabled() &&
			!this.isInAirship() &&
			!this.isMoveRouteForcing() &&
			!this.isDebugThrough()
		);
	}

	encounterProgressValue(..._args: any[]): any {
		let value: any = $gameMap.isBush(this.x, this.y) ? 2 : 1;
		if ($gameParty.hasEncounterHalf()) {
			value *= 0.5;
		}
		if (this.isInShip()) {
			value *= 0.5;
		}
		return value;
	}

	checkEventTriggerHere(triggers?: any, ..._args: any[]): any {
		if (this.canStartLocalEvents()) {
			this.startMapEvent(this.x, this.y, triggers, false);
		}
	}

	checkEventTriggerThere(triggers?: any, ..._args: any[]): any {
		if (this.canStartLocalEvents()) {
			const direction: any = this.direction();
			const x1: any = this.x;
			const y1: any = this.y;
			const x2: any = $gameMap.roundXWithDirection(x1, direction);
			const y2: any = $gameMap.roundYWithDirection(y1, direction);
			this.startMapEvent(x2, y2, triggers, true);
			if (!$gameMap.isAnyEventStarting() && $gameMap.isCounter(x2, y2)) {
				const x3: any = $gameMap.roundXWithDirection(x2, direction);
				const y3: any = $gameMap.roundYWithDirection(y2, direction);
				this.startMapEvent(x3, y3, triggers, true);
			}
		}
	}

	checkEventTriggerTouch(x?: any, y?: any, ..._args: any[]): any {
		if (this.canStartLocalEvents()) {
			this.startMapEvent(x, y, [1, 2], true);
		}
	}

	canStartLocalEvents(..._args: any[]): any {
		return !this.isInAirship();
	}

	getOnOffVehicle(..._args: any[]): any {
		if (this.isInVehicle()) {
			return this.getOffVehicle();
		} else {
			return this.getOnVehicle();
		}
	}

	getOnVehicle(..._args: any[]): any {
		const direction: any = this.direction();
		const x1: any = this.x;
		const y1: any = this.y;
		const x2: any = $gameMap.roundXWithDirection(x1, direction);
		const y2: any = $gameMap.roundYWithDirection(y1, direction);
		if ($gameMap.airship().pos(x1, y1)) {
			this._vehicleType = "airship";
		} else if ($gameMap.ship().pos(x2, y2)) {
			this._vehicleType = "ship";
		} else if ($gameMap.boat().pos(x2, y2)) {
			this._vehicleType = "boat";
		}
		if (this.isInVehicle()) {
			this._vehicleGettingOn = true;
			if (!this.isInAirship()) {
				this.forceMoveForward();
			}
			this.gatherFollowers();
		}
		return this._vehicleGettingOn;
	}

	getOffVehicle(..._args: any[]): any {
		if (this.vehicle().isLandOk(this.x, this.y, this.direction())) {
			if (this.isInAirship()) {
				this.setDirection(2);
			}
			this._followers.synchronize(this.x, this.y, this.direction());
			this.vehicle().getOff();
			if (!this.isInAirship()) {
				this.forceMoveForward();
				this.setTransparent(false);
			}
			this._vehicleGettingOff = true;
			this.setMoveSpeed(4);
			this.setThrough(false);
			this.makeEncounterCount();
			this.gatherFollowers();
		}
		return this._vehicleGettingOff;
	}

	forceMoveForward(..._args: any[]): any {
		this.setThrough(true);
		this.moveForward();
		this.setThrough(false);
	}

	isOnDamageFloor(..._args: any[]): any {
		return $gameMap.isDamageFloor(this.x, this.y) && !this.isInAirship();
	}

	moveStraight(d?: any, ..._args: any[]): any {
		if (this.canPass(this.x, this.y, d)) {
			this._followers.updateMove();
		}
		Game_Character.prototype.moveStraight.call(this, d);
	}

	moveDiagonally(horz?: any, vert?: any, ..._args: any[]): any {
		if (this.canPassDiagonally(this.x, this.y, horz, vert)) {
			this._followers.updateMove();
		}
		Game_Character.prototype.moveDiagonally.call(this, horz, vert);
	}

	jump(xPlus?: any, yPlus?: any, ..._args: any[]): any {
		Game_Character.prototype.jump.call(this, xPlus, yPlus);
		this._followers.jumpAll();
	}

	showFollowers(..._args: any[]): any {
		this._followers.show();
	}

	hideFollowers(..._args: any[]): any {
		this._followers.hide();
	}

	gatherFollowers(..._args: any[]): any {
		this._followers.gather();
	}

	areFollowersGathering(..._args: any[]): any {
		return this._followers.areGathering();
	}

	areFollowersGathered(..._args: any[]): any {
		return this._followers.areGathered();
	}
}

set$gamePlayerFactory(() => {
	return new Game_Player();
});
