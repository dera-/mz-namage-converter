// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Sprite } from "../core/Sprite";
import { Tilemap } from "../core/Tilemap";
import { TilingSprite } from "../core/TilingSprite";
import { Utils } from "../core/Utils";
import { Weather } from "../core/Weather";
import { $gameMap, $gamePlayer, $gameScreen } from "../managers/globals";
import { $gameTemp } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { Sprite_Balloon } from "./SpriteBalloon";
import { Sprite_Character } from "./SpriteCharacter";
import { Sprite_Destination } from "./SpriteDestination";
import { Spriteset_Base } from "./SpritesetBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Spriteset_Map extends Spriteset_Base {
	[key: string]: any;

	_characterSprites: Sprite_Character[];

	_tilemap: Tilemap;

	_tileset: any;

	_shadowSprite: Sprite;

	_destinationSprite: Sprite_Destination;

	_weather: Weather;

	_parallax: TilingSprite;

	_parallaxName: string;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Spriteset_Base.prototype.initialize.call(this);
		this._balloonSprites = [];
	}

	destroy(options?: any, ..._args: any[]): any {
		this.removeAllBalloons();
		Spriteset_Base.prototype.destroy.call(this, options);
	}

	loadSystemImages(..._args: any[]): any {
		Spriteset_Base.prototype.loadSystemImages.call(this);
		ImageManager.loadSystem("Balloon");
		ImageManager.loadSystem("Shadow1");
	}

	createLowerLayer(..._args: any[]): any {
		Spriteset_Base.prototype.createLowerLayer.call(this);
		this.createParallax();
		this.createTilemap();
		this.createCharacters();
		this.createShadow();
		this.createDestination();
		this.createWeather();
	}

	update(..._args: any[]): any {
		Spriteset_Base.prototype.update.call(this);
		this.updateTileset();
		this.updateParallax();
		this.updateTilemap();
		this.updateShadow();
		this.updateWeather();
		this.updateAnimations();
		this.updateBalloons();
	}

	hideCharacters(..._args: any[]): any {
		for (const sprite of this._characterSprites) {
			if (!sprite.isTile() && !sprite.isObjectCharacter()) {
				sprite.hide();
			}
		}
	}

	createParallax(..._args: any[]): any {
		this._parallax = new TilingSprite();
		this._parallax.move(0, 0, Graphics.width, Graphics.height);
		this._baseSprite.addChild(this._parallax);
	}

	createTilemap(..._args: any[]): any {
		const tilemap: any = new Tilemap();
		tilemap.tileWidth = $gameMap.tileWidth();
		tilemap.tileHeight = $gameMap.tileHeight();
		tilemap.setData($gameMap.width(), $gameMap.height(), $gameMap.data());
		tilemap.horizontalWrap = $gameMap.isLoopHorizontal();
		tilemap.verticalWrap = $gameMap.isLoopVertical();
		this._baseSprite.addChild(tilemap);
		this._effectsContainer = tilemap;
		this._tilemap = tilemap;
		this.loadTileset();
	}

	loadTileset(..._args: any[]): any {
		this._tileset = $gameMap.tileset();
		if (this._tileset) {
			const bitmaps: any = [];
			const tilesetNames: any = this._tileset.tilesetNames;
			for (const name of tilesetNames) {
				bitmaps.push(ImageManager.loadTileset(name));
			}
			this._tilemap.setBitmaps(bitmaps);
			this._tilemap.flags = $gameMap.tilesetFlags();
		}
	}

	createCharacters(..._args: any[]): any {
		this._characterSprites = [];
		for (const event of $gameMap.events()) {
			this._characterSprites.push(new Sprite_Character(event));
		}
		for (const vehicle of $gameMap.vehicles()) {
			this._characterSprites.push(new Sprite_Character(vehicle));
		}
		for (const follower of $gamePlayer.followers().reverseData()) {
			this._characterSprites.push(new Sprite_Character(follower));
		}
		this._characterSprites.push(new Sprite_Character($gamePlayer));
		for (const sprite of this._characterSprites) {
			this._tilemap.addChild(sprite);
		}
	}

	createShadow(..._args: any[]): any {
		this._shadowSprite = new Sprite();
		this._shadowSprite.bitmap = ImageManager.loadSystem("Shadow1");
		this._shadowSprite.anchor.x = 0.5;
		this._shadowSprite.anchor.y = 1;
		this._shadowSprite.z = 6;
		this._tilemap.addChild(this._shadowSprite);
	}

	createDestination(..._args: any[]): any {
		this._destinationSprite = new Sprite_Destination();
		this._destinationSprite.z = 9;
		this._tilemap.addChild(this._destinationSprite);
	}

	createWeather(..._args: any[]): any {
		this._weather = new Weather();
		this.addChild(this._weather);
	}

	updateTileset(..._args: any[]): any {
		if (this._tileset !== $gameMap.tileset()) {
			this.loadTileset();
		}
	}

	updateParallax(..._args: any[]): any {
		if (this._parallaxName !== $gameMap.parallaxName()) {
			this._parallaxName = $gameMap.parallaxName();
			this._parallax.bitmap = ImageManager.loadParallax(this._parallaxName);
		}
		if (this._parallax.bitmap) {
			const bitmap: any = this._parallax.bitmap;
			this._parallax.origin.x = $gameMap.parallaxOx() % bitmap.width;
			this._parallax.origin.y = $gameMap.parallaxOy() % bitmap.height;
		}
	}

	updateTilemap(..._args: any[]): any {
		this._tilemap.origin.x = $gameMap.displayX() * $gameMap.tileWidth();
		this._tilemap.origin.y = $gameMap.displayY() * $gameMap.tileHeight();
	}

	updateShadow(..._args: any[]): any {
		const airship: any = $gameMap.airship();
		this._shadowSprite.x = airship.shadowX();
		this._shadowSprite.y = airship.shadowY();
		this._shadowSprite.opacity = airship.shadowOpacity();
	}

	updateWeather(..._args: any[]): any {
		this._weather.type = $gameScreen.weatherType();
		this._weather.power = $gameScreen.weatherPower();
		this._weather.origin.x = $gameMap.displayX() * $gameMap.tileWidth();
		this._weather.origin.y = $gameMap.displayY() * $gameMap.tileHeight();
	}

	updateBalloons(..._args: any[]): any {
		for (const sprite of this._balloonSprites) {
			if (!sprite.isPlaying()) {
				this.removeBalloon(sprite);
			}
		}
		this.processBalloonRequests();
	}

	processBalloonRequests(..._args: any[]): any {
		for (;;) {
			const request: any = $gameTemp.retrieveBalloon();
			if (request) {
				this.createBalloon(request);
			} else {
				break;
			}
		}
	}

	createBalloon(request?: any, ..._args: any[]): any {
		const targetSprite: any = this.findTargetSprite(request.target);
		if (targetSprite) {
			const sprite: any = new Sprite_Balloon();
			sprite.targetObject = request.target;
			sprite.setup(targetSprite, request.balloonId);
			this._effectsContainer.addChild(sprite);
			this._balloonSprites.push(sprite);
		}
	}

	removeBalloon(sprite?: any, ..._args: any[]): any {
		Utils.remove(this._balloonSprites, sprite);
		this._effectsContainer.removeChild(sprite);
		if (sprite.targetObject.endBalloon) {
			sprite.targetObject.endBalloon();
		}
		sprite.destroy();
	}

	removeAllBalloons(..._args: any[]): any {
		for (const sprite of Utils.cloneArray(this._balloonSprites)) {
			this.removeBalloon(sprite);
		}
	}

	findTargetSprite(target?: any, ..._args: any[]): any {
		return this._characterSprites.find((sprite: any) => sprite.checkCharacter(target));
	}

	animationBaseDelay(..._args: any[]): any {
		return 0;
	}
}
