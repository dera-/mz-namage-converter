import { Graphics } from "../core/Graphics";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { AudioManager } from "../managers/AudioManager";
import { set$testEvent } from "../managers/globals";
import {
	$gameSystem,
	$gameSwitches,
	$dataMap,
	$gamePlayer,
	$dataCommonEvents,
	$testEvent,
	$dataTilesets,
	set$gameMapFactory
} from "../managers/globals";
import { $dataSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { Game_CommonEvent } from "./GameCommonEvent";
import { Game_Event } from "./GameEvent";
import { Game_Interpreter } from "./GameInterpreter";
import { Game_Vehicle } from "./GameVehicle";

// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Map {
	[key: string]: any;

	tileEvents: any[];

	_interpreter: Game_Interpreter;

	_mapId: number;

	_tilesetId: number;

	_events: Game_Event[];

	_commonEvents: Game_CommonEvent[];

	_vehicles: Game_Vehicle[];

	_displayX: number;

	_displayY: number;

	_nameDisplay: boolean;

	_scrollDirection: number;

	_scrollRest: number;

	_scrollSpeed: number;

	_parallaxName: string;

	_parallaxZero: boolean;

	_parallaxLoopX: boolean;

	_parallaxLoopY: boolean;

	_parallaxSx: number;

	_parallaxSy: number;

	_parallaxX: number;

	_parallaxY: number;

	_battleback1Name: string;

	_battleback2Name: string;

	_needsRefresh: boolean;

	constructor(..._args: any[]) {
		this.initialize();
	}

	initialize(..._args: any[]): any {
		this._interpreter = new Game_Interpreter();
		this._mapId = 0;
		this._tilesetId = 0;
		this._events = [];
		this._commonEvents = [];
		this._vehicles = [];
		this._displayX = 0;
		this._displayY = 0;
		this._nameDisplay = true;
		this._scrollDirection = 2;
		this._scrollRest = 0;
		this._scrollSpeed = 4;
		this._parallaxName = "";
		this._parallaxZero = false;
		this._parallaxLoopX = false;
		this._parallaxLoopY = false;
		this._parallaxSx = 0;
		this._parallaxSy = 0;
		this._parallaxX = 0;
		this._parallaxY = 0;
		this._battleback1Name = null;
		this._battleback2Name = null;
		this.createVehicles();
	}

	setup(mapId?: any, ..._args: any[]): any {
		if (!$dataMap) {
			throw new Error("The map data is not available");
		}
		this._mapId = mapId;
		this._tilesetId = $dataMap.tilesetId;
		this._displayX = 0;
		this._displayY = 0;
		this.refereshVehicles();
		this.setupEvents();
		this.setupScroll();
		this.setupParallax();
		this.setupBattleback();
		this._needsRefresh = false;
	}

	isEventRunning(..._args: any[]): any {
		return this._interpreter.isRunning() || this.isAnyEventStarting();
	}

	tileWidth(..._args: any[]): any {
		if ("tileSize" in $dataSystem) {
			return $dataSystem.tileSize;
		} else {
			return 48;
		}
	}

	tileHeight(..._args: any[]): any {
		return this.tileWidth();
	}

	bushDepth(..._args: any[]): any {
		return this.tileHeight() / 4;
	}

	mapId(..._args: any[]): any {
		return this._mapId;
	}

	tilesetId(..._args: any[]): any {
		return this._tilesetId;
	}

	displayX(..._args: any[]): any {
		return this._displayX;
	}

	displayY(..._args: any[]): any {
		return this._displayY;
	}

	parallaxName(..._args: any[]): any {
		return this._parallaxName;
	}

	battleback1Name(..._args: any[]): any {
		return this._battleback1Name;
	}

	battleback2Name(..._args: any[]): any {
		return this._battleback2Name;
	}

	requestRefresh(..._args: any[]): any {
		this._needsRefresh = true;
	}

	isNameDisplayEnabled(..._args: any[]): any {
		return this._nameDisplay;
	}

	disableNameDisplay(..._args: any[]): any {
		this._nameDisplay = false;
	}

	enableNameDisplay(..._args: any[]): any {
		this._nameDisplay = true;
	}

	createVehicles(..._args: any[]): any {
		this._vehicles = [];
		this._vehicles[0] = new Game_Vehicle("boat");
		this._vehicles[1] = new Game_Vehicle("ship");
		this._vehicles[2] = new Game_Vehicle("airship");
	}

	refereshVehicles(..._args: any[]): any {
		for (const vehicle of this._vehicles) {
			vehicle.refresh();
		}
	}

	vehicles(..._args: any[]): any {
		return this._vehicles;
	}

	vehicle(type?: any, ..._args: any[]): any {
		if (type === 0 || type === "boat") {
			return this.boat();
		} else if (type === 1 || type === "ship") {
			return this.ship();
		} else if (type === 2 || type === "airship") {
			return this.airship();
		} else {
			return null;
		}
	}

	boat(..._args: any[]): any {
		return this._vehicles[0];
	}

	ship(..._args: any[]): any {
		return this._vehicles[1];
	}

	airship(..._args: any[]): any {
		return this._vehicles[2];
	}

	setupEvents(..._args: any[]): any {
		this._events = [];
		this._commonEvents = [];
		for (const event of $dataMap.events.filter((event: any) => !!event)) {
			this._events[event.id] = new Game_Event(this._mapId, event.id);
		}
		for (const commonEvent of this.parallelCommonEvents()) {
			this._commonEvents.push(new Game_CommonEvent(commonEvent.id));
		}
		this.refreshTileEvents();
	}

	events(..._args: any[]): any {
		return this._events.filter((event: any) => !!event);
	}

	event(eventId?: any, ..._args: any[]): any {
		return this._events[eventId];
	}

	eraseEvent(eventId?: any, ..._args: any[]): any {
		this._events[eventId].erase();
	}

	autorunCommonEvents(..._args: any[]): any {
		return $dataCommonEvents.filter((commonEvent: any) => commonEvent && commonEvent.trigger === 1);
	}

	parallelCommonEvents(..._args: any[]): any {
		return $dataCommonEvents.filter((commonEvent: any) => commonEvent && commonEvent.trigger === 2);
	}

	setupScroll(..._args: any[]): any {
		this._scrollDirection = 2;
		this._scrollRest = 0;
		this._scrollSpeed = 4;
	}

	setupParallax(..._args: any[]): any {
		this._parallaxName = $dataMap.parallaxName || "";
		this._parallaxZero = ImageManager.isZeroParallax(this._parallaxName);
		this._parallaxLoopX = $dataMap.parallaxLoopX;
		this._parallaxLoopY = $dataMap.parallaxLoopY;
		this._parallaxSx = $dataMap.parallaxSx;
		this._parallaxSy = $dataMap.parallaxSy;
		this._parallaxX = 0;
		this._parallaxY = 0;
	}

	setupBattleback(..._args: any[]): any {
		if ($dataMap.specifyBattleback) {
			this._battleback1Name = $dataMap.battleback1Name;
			this._battleback2Name = $dataMap.battleback2Name;
		} else {
			this._battleback1Name = null;
			this._battleback2Name = null;
		}
	}

	setDisplayPos(x?: any, y?: any, ..._args: any[]): any {
		if (this.isLoopHorizontal()) {
			this._displayX = Utils.mod(x, this.width());
			this._parallaxX = x;
		} else {
			const endX: any = this.width() - this.screenTileX();
			this._displayX = endX < 0 ? endX / 2 : Utils.clamp(x, 0, endX);
			this._parallaxX = this._displayX;
		}
		if (this.isLoopVertical()) {
			this._displayY = Utils.mod(y, this.height());
			this._parallaxY = y;
		} else {
			const endY: any = this.height() - this.screenTileY();
			this._displayY = endY < 0 ? endY / 2 : Utils.clamp(y, 0, endY);
			this._parallaxY = this._displayY;
		}
	}

	parallaxOx(..._args: any[]): any {
		if (this._parallaxZero) {
			return this._parallaxX * this.tileWidth();
		} else if (this._parallaxLoopX) {
			return (this._parallaxX * this.tileWidth()) / 2;
		} else {
			return 0;
		}
	}

	parallaxOy(..._args: any[]): any {
		if (this._parallaxZero) {
			return this._parallaxY * this.tileHeight();
		} else if (this._parallaxLoopY) {
			return (this._parallaxY * this.tileHeight()) / 2;
		} else {
			return 0;
		}
	}

	tileset(..._args: any[]): any {
		return $dataTilesets[this._tilesetId];
	}

	tilesetFlags(..._args: any[]): any {
		const tileset: any = this.tileset();
		if (tileset) {
			return tileset.flags;
		} else {
			return [];
		}
	}

	displayName(..._args: any[]): any {
		return $dataMap.displayName;
	}

	width(..._args: any[]): any {
		return $dataMap.width;
	}

	height(..._args: any[]): any {
		return $dataMap.height;
	}

	data(..._args: any[]): any {
		return $dataMap.data;
	}

	isLoopHorizontal(..._args: any[]): any {
		return $dataMap.scrollType === 2 || $dataMap.scrollType === 3;
	}

	isLoopVertical(..._args: any[]): any {
		return $dataMap.scrollType === 1 || $dataMap.scrollType === 3;
	}

	isDashDisabled(..._args: any[]): any {
		return $dataMap.disableDashing;
	}

	encounterList(..._args: any[]): any {
		return $dataMap.encounterList;
	}

	encounterStep(..._args: any[]): any {
		return $dataMap.encounterStep;
	}

	isOverworld(..._args: any[]): any {
		return this.tileset() && this.tileset().mode === 0;
	}

	screenTileX(..._args: any[]): any {
		return Math.round((Graphics.width / this.tileWidth()) * 16) / 16;
	}

	screenTileY(..._args: any[]): any {
		return Math.round((Graphics.height / this.tileHeight()) * 16) / 16;
	}

	adjustX(x?: any, ..._args: any[]): any {
		if (this.isLoopHorizontal() && x < this._displayX - (this.width() - this.screenTileX()) / 2) {
			return x - this._displayX + $dataMap.width;
		} else {
			return x - this._displayX;
		}
	}

	adjustY(y?: any, ..._args: any[]): any {
		if (this.isLoopVertical() && y < this._displayY - (this.height() - this.screenTileY()) / 2) {
			return y - this._displayY + $dataMap.height;
		} else {
			return y - this._displayY;
		}
	}

	roundX(x?: any, ..._args: any[]): any {
		return this.isLoopHorizontal() ? Utils.mod(x, this.width()) : x;
	}

	roundY(y?: any, ..._args: any[]): any {
		return this.isLoopVertical() ? Utils.mod(y, this.height()) : y;
	}

	xWithDirection(x?: any, d?: any, ..._args: any[]): any {
		return x + (d === 6 ? 1 : d === 4 ? -1 : 0);
	}

	yWithDirection(y?: any, d?: any, ..._args: any[]): any {
		return y + (d === 2 ? 1 : d === 8 ? -1 : 0);
	}

	roundXWithDirection(x?: any, d?: any, ..._args: any[]): any {
		return this.roundX(x + (d === 6 ? 1 : d === 4 ? -1 : 0));
	}

	roundYWithDirection(y?: any, d?: any, ..._args: any[]): any {
		return this.roundY(y + (d === 2 ? 1 : d === 8 ? -1 : 0));
	}

	deltaX(x1?: any, x2?: any, ..._args: any[]): any {
		let result: any = x1 - x2;
		if (this.isLoopHorizontal() && Math.abs(result) > this.width() / 2) {
			if (result < 0) {
				result += this.width();
			} else {
				result -= this.width();
			}
		}
		return result;
	}

	deltaY(y1?: any, y2?: any, ..._args: any[]): any {
		let result: any = y1 - y2;
		if (this.isLoopVertical() && Math.abs(result) > this.height() / 2) {
			if (result < 0) {
				result += this.height();
			} else {
				result -= this.height();
			}
		}
		return result;
	}

	distance(x1?: any, y1?: any, x2?: any, y2?: any, ..._args: any[]): any {
		return Math.abs(this.deltaX(x1, x2)) + Math.abs(this.deltaY(y1, y2));
	}

	canvasToMapX(x?: any, ..._args: any[]): any {
		const tileWidth: any = this.tileWidth();
		const originX: any = this._displayX * tileWidth;
		const mapX: any = Math.floor((originX + x) / tileWidth);
		return this.roundX(mapX);
	}

	canvasToMapY(y?: any, ..._args: any[]): any {
		const tileHeight: any = this.tileHeight();
		const originY: any = this._displayY * tileHeight;
		const mapY: any = Math.floor((originY + y) / tileHeight);
		return this.roundY(mapY);
	}

	autoplay(..._args: any[]): any {
		if ($dataMap.autoplayBgm) {
			if ($gamePlayer.isInVehicle()) {
				$gameSystem.saveWalkingBgm2();
			} else {
				AudioManager.playBgm($dataMap.bgm);
			}
		}
		if ($dataMap.autoplayBgs) {
			AudioManager.playBgs($dataMap.bgs);
		}
	}

	refreshIfNeeded(..._args: any[]): any {
		if (this._needsRefresh) {
			this.refresh();
		}
	}

	refresh(..._args: any[]): any {
		for (const event of this.events()) {
			event.refresh();
		}
		for (const commonEvent of this._commonEvents) {
			commonEvent.refresh();
		}
		this.refreshTileEvents();
		this._needsRefresh = false;
	}

	refreshTileEvents(..._args: any[]): any {
		this._tileEvents = this.events().filter((event: any) => event.isTile());
	}

	eventsXy(x?: any, y?: any, ..._args: any[]): any {
		return this.events().filter((event: any) => event.pos(x, y));
	}

	eventsXyNt(x?: any, y?: any, ..._args: any[]): any {
		return this.events().filter((event: any) => event.posNt(x, y));
	}

	tileEventsXy(x?: any, y?: any, ..._args: any[]): any {
		return this._tileEvents.filter((event: any) => event.posNt(x, y));
	}

	eventIdXy(x?: any, y?: any, ..._args: any[]): any {
		const list: any = this.eventsXy(x, y);
		return list.length === 0 ? 0 : list[0].eventId();
	}

	scrollDown(distance?: any, ..._args: any[]): any {
		if (this.isLoopVertical()) {
			this._displayY += distance;
			this._displayY %= $dataMap.height;
			if (this._parallaxLoopY) {
				this._parallaxY += distance;
			}
		} else if (this.height() >= this.screenTileY()) {
			const lastY: any = this._displayY;
			this._displayY = Math.min(this._displayY + distance, this.height() - this.screenTileY());
			this._parallaxY += this._displayY - lastY;
		}
	}

	scrollLeft(distance?: any, ..._args: any[]): any {
		if (this.isLoopHorizontal()) {
			this._displayX += $dataMap.width - distance;
			this._displayX %= $dataMap.width;
			if (this._parallaxLoopX) {
				this._parallaxX -= distance;
			}
		} else if (this.width() >= this.screenTileX()) {
			const lastX: any = this._displayX;
			this._displayX = Math.max(this._displayX - distance, 0);
			this._parallaxX += this._displayX - lastX;
		}
	}

	scrollRight(distance?: any, ..._args: any[]): any {
		if (this.isLoopHorizontal()) {
			this._displayX += distance;
			this._displayX %= $dataMap.width;
			if (this._parallaxLoopX) {
				this._parallaxX += distance;
			}
		} else if (this.width() >= this.screenTileX()) {
			const lastX: any = this._displayX;
			this._displayX = Math.min(this._displayX + distance, this.width() - this.screenTileX());
			this._parallaxX += this._displayX - lastX;
		}
	}

	scrollUp(distance?: any, ..._args: any[]): any {
		if (this.isLoopVertical()) {
			this._displayY += $dataMap.height - distance;
			this._displayY %= $dataMap.height;
			if (this._parallaxLoopY) {
				this._parallaxY -= distance;
			}
		} else if (this.height() >= this.screenTileY()) {
			const lastY: any = this._displayY;
			this._displayY = Math.max(this._displayY - distance, 0);
			this._parallaxY += this._displayY - lastY;
		}
	}

	isValid(x?: any, y?: any, ..._args: any[]): any {
		return x >= 0 && x < this.width() && y >= 0 && y < this.height();
	}

	checkPassage(x?: any, y?: any, bit?: any, ..._args: any[]): any {
		const flags: any = this.tilesetFlags();
		const tiles: any = this.allTiles(x, y);
		for (const tile of tiles) {
			const flag: any = flags[tile];
			if ((flag & 0x10) !== 0) {
				// [*] No effect on passage
				continue;
			}
			if ((flag & bit) === 0) {
				// [o] Passable
				return true;
			}
			if ((flag & bit) === bit) {
				// [x] Impassable
				return false;
			}
		}
		return false;
	}

	tileId(x?: any, y?: any, z?: any, ..._args: any[]): any {
		const width: any = $dataMap.width;
		const height: any = $dataMap.height;
		return $dataMap.data[(z * height + y) * width + x] || 0;
	}

	layeredTiles(x?: any, y?: any, ..._args: any[]): any {
		const tiles: any = [];
		for (let i: any = 0; i < 4; i++) {
			tiles.push(this.tileId(x, y, 3 - i));
		}
		return tiles;
	}

	allTiles(x?: any, y?: any, ..._args: any[]): any {
		const tiles: any = this.tileEventsXy(x, y).map((event: any) => event.tileId());
		return tiles.concat(this.layeredTiles(x, y));
	}

	autotileType(x?: any, y?: any, z?: any, ..._args: any[]): any {
		const tileId: any = this.tileId(x, y, z);
		return tileId >= 2048 ? Math.floor((tileId - 2048) / 48) : -1;
	}

	isPassable(x?: any, y?: any, d?: any, ..._args: any[]): any {
		return this.checkPassage(x, y, (1 << (d / 2 - 1)) & 0x0f);
	}

	isBoatPassable(x?: any, y?: any, ..._args: any[]): any {
		return this.checkPassage(x, y, 0x0200);
	}

	isShipPassable(x?: any, y?: any, ..._args: any[]): any {
		return this.checkPassage(x, y, 0x0400);
	}

	isAirshipLandOk(x?: any, y?: any, ..._args: any[]): any {
		return this.checkPassage(x, y, 0x0800) && this.checkPassage(x, y, 0x0f);
	}

	checkLayeredTilesFlags(x?: any, y?: any, bit?: any, ..._args: any[]): any {
		const flags: any = this.tilesetFlags();
		return this.layeredTiles(x, y).some((tileId: any) => (flags[tileId] & bit) !== 0);
	}

	isLadder(x?: any, y?: any, ..._args: any[]): any {
		return this.isValid(x, y) && this.checkLayeredTilesFlags(x, y, 0x20);
	}

	isBush(x?: any, y?: any, ..._args: any[]): any {
		return this.isValid(x, y) && this.checkLayeredTilesFlags(x, y, 0x40);
	}

	isCounter(x?: any, y?: any, ..._args: any[]): any {
		return this.isValid(x, y) && this.checkLayeredTilesFlags(x, y, 0x80);
	}

	isDamageFloor(x?: any, y?: any, ..._args: any[]): any {
		return this.isValid(x, y) && this.checkLayeredTilesFlags(x, y, 0x100);
	}

	terrainTag(x?: any, y?: any, ..._args: any[]): any {
		if (this.isValid(x, y)) {
			const flags: any = this.tilesetFlags();
			const tiles: any = this.layeredTiles(x, y);
			for (const tile of tiles) {
				const tag: any = flags[tile] >> 12;
				if (tag > 0) {
					return tag;
				}
			}
		}
		return 0;
	}

	regionId(x?: any, y?: any, ..._args: any[]): any {
		return this.isValid(x, y) ? this.tileId(x, y, 5) : 0;
	}

	startScroll(direction?: any, distance?: any, speed?: any, ..._args: any[]): any {
		this._scrollDirection = direction;
		this._scrollRest = distance;
		this._scrollSpeed = speed;
	}

	isScrolling(..._args: any[]): any {
		return this._scrollRest > 0;
	}

	update(sceneActive?: any, ..._args: any[]): any {
		this.refreshIfNeeded();
		if (sceneActive) {
			this.updateInterpreter();
		}
		this.updateScroll();
		this.updateEvents();
		this.updateVehicles();
		this.updateParallax();
	}

	updateScroll(..._args: any[]): any {
		if (this.isScrolling()) {
			const lastX: any = this._displayX;
			const lastY: any = this._displayY;
			this.doScroll(this._scrollDirection, this.scrollDistance());
			if (this._displayX === lastX && this._displayY === lastY) {
				this._scrollRest = 0;
			} else {
				this._scrollRest -= this.scrollDistance();
			}
		}
	}

	scrollDistance(..._args: any[]): any {
		return Math.pow(2, this._scrollSpeed) / 256;
	}

	doScroll(direction?: any, distance?: any, ..._args: any[]): any {
		switch (direction) {
			case 2:
				this.scrollDown(distance);
				break;
			case 4:
				this.scrollLeft(distance);
				break;
			case 6:
				this.scrollRight(distance);
				break;
			case 8:
				this.scrollUp(distance);
				break;
		}
	}

	updateEvents(..._args: any[]): any {
		for (const event of this.events()) {
			event.update();
		}
		for (const commonEvent of this._commonEvents) {
			commonEvent.update();
		}
	}

	updateVehicles(..._args: any[]): any {
		for (const vehicle of this._vehicles) {
			vehicle.update();
		}
	}

	updateParallax(..._args: any[]): any {
		if (this._parallaxLoopX) {
			this._parallaxX += this._parallaxSx / this.tileWidth() / 2;
		}
		if (this._parallaxLoopY) {
			this._parallaxY += this._parallaxSy / this.tileHeight() / 2;
		}
	}

	changeTileset(tilesetId?: any, ..._args: any[]): any {
		this._tilesetId = tilesetId;
		this.refresh();
	}

	changeBattleback(battleback1Name?: any, battleback2Name?: any, ..._args: any[]): any {
		this._battleback1Name = battleback1Name;
		this._battleback2Name = battleback2Name;
	}

	changeParallax(name?: any, loopX?: any, loopY?: any, sx?: any, sy?: any, ..._args: any[]): any {
		this._parallaxName = name;
		this._parallaxZero = ImageManager.isZeroParallax(this._parallaxName);
		if (this._parallaxLoopX && !loopX) {
			this._parallaxX = 0;
		}
		if (this._parallaxLoopY && !loopY) {
			this._parallaxY = 0;
		}
		this._parallaxLoopX = loopX;
		this._parallaxLoopY = loopY;
		this._parallaxSx = sx;
		this._parallaxSy = sy;
	}

	updateInterpreter(..._args: any[]): any {
		for (;;) {
			this._interpreter.update();
			if (this._interpreter.isRunning()) {
				return;
			}
			if (this._interpreter.eventId() > 0) {
				this.unlockEvent(this._interpreter.eventId());
				this._interpreter.clear();
			}
			if (!this.setupStartingEvent()) {
				return;
			}
		}
	}

	unlockEvent(eventId?: any, ..._args: any[]): any {
		if (this._events[eventId]) {
			this._events[eventId].unlock();
		}
	}

	setupStartingEvent(..._args: any[]): any {
		this.refreshIfNeeded();
		if (this._interpreter.setupReservedCommonEvent()) {
			return true;
		}
		if (this.setupTestEvent()) {
			return true;
		}
		if (this.setupStartingMapEvent()) {
			return true;
		}
		if (this.setupAutorunCommonEvent()) {
			return true;
		}
		return false;
	}

	setupTestEvent(..._args: any[]): any {
		if ($testEvent) {
			this._interpreter.setup($testEvent, 0);
			set$testEvent(null);
			return true;
		}
		return false;
	}

	setupStartingMapEvent(..._args: any[]): any {
		for (const event of this.events()) {
			if (event.isStarting()) {
				event.clearStartingFlag();
				this._interpreter.setup(event.list(), event.eventId());
				return true;
			}
		}
		return false;
	}

	setupAutorunCommonEvent(..._args: any[]): any {
		for (const commonEvent of this.autorunCommonEvents()) {
			if ($gameSwitches.value(commonEvent.switchId)) {
				this._interpreter.setup(commonEvent.list);
				return true;
			}
		}
		return false;
	}

	isAnyEventStarting(..._args: any[]): any {
		return this.events().some((event: any) => event.isStarting());
	}
}

set$gameMapFactory(() => {
	return new Game_Map();
});
