// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { AudioManager } from "../managers/AudioManager";
import { $gameSystem, $dataSystem, $gameMap, $gamePlayer } from "../managers/globals";
import { Game_Character } from "./GameCharacter";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Vehicle extends Game_Character {
	[key: string]: any;

	_type: string;

	_mapId: number;

	_altitude: number;

	_driving: boolean;

	_bgm: any;

	constructor(type: string, ..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Game_Vehicle.prototype) {
			this.initialize(type);
		}
	}

	initialize(type?: any, ..._args: any[]): any {
		Game_Character.prototype.initialize.call(this);
		this._type = type;
		this.resetDirection();
		this.initMoveSpeed();
		this.loadSystemSettings();
	}

	initMembers(..._args: any[]): any {
		Game_Character.prototype.initMembers.call(this);
		this._type = "";
		this._mapId = 0;
		this._altitude = 0;
		this._driving = false;
		this._bgm = null;
	}

	isBoat(..._args: any[]): any {
		return this._type === "boat";
	}

	isShip(..._args: any[]): any {
		return this._type === "ship";
	}

	isAirship(..._args: any[]): any {
		return this._type === "airship";
	}

	resetDirection(..._args: any[]): any {
		this.setDirection(4);
	}

	initMoveSpeed(..._args: any[]): any {
		if (this.isBoat()) {
			this.setMoveSpeed(4);
		} else if (this.isShip()) {
			this.setMoveSpeed(5);
		} else if (this.isAirship()) {
			this.setMoveSpeed(6);
		}
	}

	vehicle(..._args: any[]): any {
		if (this.isBoat()) {
			return $dataSystem.boat;
		} else if (this.isShip()) {
			return $dataSystem.ship;
		} else if (this.isAirship()) {
			return $dataSystem.airship;
		} else {
			return null;
		}
	}

	loadSystemSettings(..._args: any[]): any {
		const vehicle: any = this.vehicle();
		this._mapId = vehicle.startMapId;
		this.setPosition(vehicle.startX, vehicle.startY);
		this.setImage(vehicle.characterName, vehicle.characterIndex);
	}

	refresh(..._args: any[]): any {
		if (this._driving) {
			this._mapId = $gameMap.mapId();
			this.syncWithPlayer();
		} else if (this._mapId === $gameMap.mapId()) {
			this.locate(this.x, this.y);
		}
		if (this.isAirship()) {
			this.setPriorityType(this._driving ? 2 : 0);
		} else {
			this.setPriorityType(1);
		}
		this.setWalkAnime(this._driving);
		this.setStepAnime(this._driving);
		this.setTransparent(this._mapId !== $gameMap.mapId());
	}

	setLocation(mapId?: any, x?: any, y?: any, ..._args: any[]): any {
		this._mapId = mapId;
		this.setPosition(x, y);
		this.refresh();
	}

	pos(x?: any, y?: any, ..._args: any[]): any {
		if (this._mapId === $gameMap.mapId()) {
			return Game_Character.prototype.pos.call(this, x, y);
		} else {
			return false;
		}
	}

	isMapPassable(x?: any, y?: any, d?: any, ..._args: any[]): any {
		const x2: any = $gameMap.roundXWithDirection(x, d);
		const y2: any = $gameMap.roundYWithDirection(y, d);
		if (this.isBoat()) {
			return $gameMap.isBoatPassable(x2, y2);
		} else if (this.isShip()) {
			return $gameMap.isShipPassable(x2, y2);
		} else if (this.isAirship()) {
			return true;
		} else {
			return false;
		}
	}

	getOn(..._args: any[]): any {
		this._driving = true;
		this.setWalkAnime(true);
		this.setStepAnime(true);
		$gameSystem.saveWalkingBgm();
		this.playBgm();
	}

	getOff(..._args: any[]): any {
		this._driving = false;
		this.setWalkAnime(false);
		this.setStepAnime(false);
		this.resetDirection();
		$gameSystem.replayWalkingBgm();
	}

	setBgm(bgm?: any, ..._args: any[]): any {
		this._bgm = bgm;
	}

	playBgm(..._args: any[]): any {
		AudioManager.playBgm(this._bgm || this.vehicle().bgm);
	}

	syncWithPlayer(..._args: any[]): any {
		this.copyPosition($gamePlayer);
		this.refreshBushDepth();
	}

	screenY(..._args: any[]): any {
		return Game_Character.prototype.screenY.call(this) - this._altitude;
	}

	shadowX(..._args: any[]): any {
		return this.screenX();
	}

	shadowY(..._args: any[]): any {
		return this.screenY() + this._altitude;
	}

	shadowOpacity(..._args: any[]): any {
		return (255 * this._altitude) / this.maxAltitude();
	}

	canMove(..._args: any[]): any {
		if (this.isAirship()) {
			return this.isHighest();
		} else {
			return true;
		}
	}

	update(..._args: any[]): any {
		Game_Character.prototype.update.call(this);
		if (this.isAirship()) {
			this.updateAirship();
		}
	}

	updateAirship(..._args: any[]): any {
		this.updateAirshipAltitude();
		this.setStepAnime(this.isHighest());
		this.setPriorityType(this.isLowest() ? 0 : 2);
	}

	updateAirshipAltitude(..._args: any[]): any {
		if (this._driving && !this.isHighest()) {
			this._altitude++;
		}
		if (!this._driving && !this.isLowest()) {
			this._altitude--;
		}
	}

	maxAltitude(..._args: any[]): any {
		return 48;
	}

	isLowest(..._args: any[]): any {
		return this._altitude <= 0;
	}

	isHighest(..._args: any[]): any {
		return this._altitude >= this.maxAltitude();
	}

	isTakeoffOk(..._args: any[]): any {
		return $gamePlayer.areFollowersGathered();
	}

	isLandOk(x?: any, y?: any, d?: any, ..._args: any[]): any {
		if (this.isAirship()) {
			if (!$gameMap.isAirshipLandOk(x, y)) {
				return false;
			}
			if ($gameMap.eventsXy(x, y).length > 0) {
				return false;
			}
		} else {
			const x2: any = $gameMap.roundXWithDirection(x, d);
			const y2: any = $gameMap.roundYWithDirection(y, d);
			if (!$gameMap.isValid(x2, y2)) {
				return false;
			}
			if (!$gameMap.isPassable(x2, y2, this.reverseDir(d))) {
				return false;
			}
			if (this.isCollidedWithCharacters(x2, y2)) {
				return false;
			}
		}
		return true;
	}
}
