// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { TilingSprite } from "../core/TilingSprite";
import { BattleManager } from "../managers/BattleManager";
import { $gameSystem } from "../managers/globals";
import { $dataSystem } from "../managers/globals";
import { $gameMap } from "../managers/globals";
import { $gamePlayer } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Battleback extends TilingSprite {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(type?: any, ..._args: any[]): any {
		TilingSprite.prototype.initialize.call(this);
		if (type === 0) {
			this.bitmap = this.battleback1Bitmap();
		} else {
			this.bitmap = this.battleback2Bitmap();
		}
	}

	adjustPosition(..._args: any[]): any {
		this.width = Math.floor((1000 * Graphics.width) / 816);
		this.height = Math.floor((740 * Graphics.height) / 624);
		this.x = (Graphics.width - this.width) / 2;
		if ($gameSystem.isSideView()) {
			this.y = Graphics.height - this.height;
		} else {
			this.y = 0;
		}
		const ratioX: any = this.width / this.bitmap.width;
		const ratioY: any = this.height / this.bitmap.height;
		const scale: any = Math.max(ratioX, ratioY, 1.0);
		this.scale.x = scale;
		this.scale.y = scale;
	}

	battleback1Bitmap(..._args: any[]): any {
		return ImageManager.loadBattleback1(this.battleback1Name());
	}

	battleback2Bitmap(..._args: any[]): any {
		return ImageManager.loadBattleback2(this.battleback2Name());
	}

	battleback1Name(..._args: any[]): any {
		if (BattleManager.isBattleTest()) {
			return $dataSystem.battleback1Name;
		} else if ($gameMap.battleback1Name() !== null) {
			return $gameMap.battleback1Name();
		} else if ($gameMap.isOverworld()) {
			return this.overworldBattleback1Name();
		} else {
			return "";
		}
	}

	battleback2Name(..._args: any[]): any {
		if (BattleManager.isBattleTest()) {
			return $dataSystem.battleback2Name;
		} else if ($gameMap.battleback2Name() !== null) {
			return $gameMap.battleback2Name();
		} else if ($gameMap.isOverworld()) {
			return this.overworldBattleback2Name();
		} else {
			return "";
		}
	}

	overworldBattleback1Name(..._args: any[]): any {
		if ($gamePlayer.isInVehicle()) {
			return this.shipBattleback1Name();
		} else {
			return this.normalBattleback1Name();
		}
	}

	overworldBattleback2Name(..._args: any[]): any {
		if ($gamePlayer.isInVehicle()) {
			return this.shipBattleback2Name();
		} else {
			return this.normalBattleback2Name();
		}
	}

	normalBattleback1Name(..._args: any[]): any {
		return (
			this.terrainBattleback1Name(this.autotileType(1)) ||
			this.terrainBattleback1Name(this.autotileType(0)) ||
			this.defaultBattleback1Name()
		);
	}

	normalBattleback2Name(..._args: any[]): any {
		return (
			this.terrainBattleback2Name(this.autotileType(1)) ||
			this.terrainBattleback2Name(this.autotileType(0)) ||
			this.defaultBattleback2Name()
		);
	}

	terrainBattleback1Name(type?: any, ..._args: any[]): any {
		switch (type) {
			case 24:
			case 25:
				return "Wasteland";
			case 26:
			case 27:
				return "DirtField";
			case 32:
			case 33:
				return "Desert";
			case 34:
				return "Lava1";
			case 35:
				return "Lava2";
			case 40:
			case 41:
				return "Snowfield";
			case 42:
				return "Clouds";
			case 4:
			case 5:
				return "PoisonSwamp";
			default:
				return null;
		}
	}

	terrainBattleback2Name(type?: any, ..._args: any[]): any {
		switch (type) {
			case 20:
			case 21:
				return "Forest";
			case 22:
			case 30:
			case 38:
				return "Cliff";
			case 24:
			case 25:
			case 26:
			case 27:
				return "Wasteland";
			case 32:
			case 33:
				return "Desert";
			case 34:
			case 35:
				return "Lava";
			case 40:
			case 41:
				return "Snowfield";
			case 42:
				return "Clouds";
			case 4:
			case 5:
				return "PoisonSwamp";
		}
	}

	defaultBattleback1Name(..._args: any[]): any {
		return "Grassland";
	}

	defaultBattleback2Name(..._args: any[]): any {
		return "Grassland";
	}

	shipBattleback1Name(..._args: any[]): any {
		return "Ship";
	}

	shipBattleback2Name(..._args: any[]): any {
		return "Ship";
	}

	autotileType(z?: any, ..._args: any[]): any {
		return $gameMap.autotileType($gamePlayer.x, $gamePlayer.y, z);
	}
}
