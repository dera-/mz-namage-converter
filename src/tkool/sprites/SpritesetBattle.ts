// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Sprite } from "../core/Sprite";
import type { TilingSprite } from "../core/TilingSprite";
import { $gameParty, $gameSystem, $gameTroop } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { SceneManager } from "../managers/SceneManager";
import { Sprite_Actor } from "./SpriteActor";
import { Sprite_Battleback } from "./SpriteBattleback";
import { Sprite_Enemy } from "./SpriteEnemy";
import { Spriteset_Base } from "./SpritesetBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Spriteset_Battle extends Spriteset_Base {
	[key: string]: any;

	_battlebackLocated: boolean;

	_backgroundSprite: Sprite;

	_battleField: Sprite;

	_back1Sprite: TilingSprite;

	_back2Sprite: TilingSprite;

	_enemySprites: Sprite_Enemy[];

	_actorSprites: Sprite_Actor[];

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(..._args: any[]): any {
		Spriteset_Base.prototype.initialize.call(this);
		this._battlebackLocated = false;
	}

	loadSystemImages(..._args: any[]): any {
		Spriteset_Base.prototype.loadSystemImages.call(this);
		ImageManager.loadSystem("Shadow2");
		ImageManager.loadSystem("Weapons1");
		ImageManager.loadSystem("Weapons2");
		ImageManager.loadSystem("Weapons3");
	}

	createLowerLayer(..._args: any[]): any {
		Spriteset_Base.prototype.createLowerLayer.call(this);
		this.createBackground();
		this.createBattleback();
		this.createBattleField();
		this.createEnemies();
		this.createActors();
	}

	createBackground(..._args: any[]): any {
		this._backgroundFilter = null;
		this._backgroundSprite = new Sprite();
		this._backgroundSprite.bitmap = SceneManager.backgroundBitmap();
		this._backgroundSprite.filters = [this._backgroundFilter];
		this._baseSprite.addChild(this._backgroundSprite);
	}

	createBattleback(..._args: any[]): any {
		this._back1Sprite = new Sprite_Battleback(0);
		this._back2Sprite = new Sprite_Battleback(1);
		this._baseSprite.addChild(this._back1Sprite);
		this._baseSprite.addChild(this._back2Sprite);
	}

	createBattleField(..._args: any[]): any {
		const width: any = Graphics.boxWidth;
		const height: any = Graphics.boxHeight;
		const x: any = (Graphics.width - width) / 2;
		const y: any = (Graphics.height - height) / 2;
		this._battleField = new Sprite();
		this._battleField.setFrame(0, 0, width, height);
		this._battleField.x = x;
		this._battleField.y = y - this.battleFieldOffsetY();
		this._baseSprite.addChild(this._battleField);
		this._effectsContainer = this._battleField;
	}

	battleFieldOffsetY(..._args: any[]): any {
		return 24;
	}

	update(..._args: any[]): any {
		Spriteset_Base.prototype.update.call(this);
		this.updateActors();
		this.updateBattleback();
		this.updateAnimations();
	}

	updateBattleback(..._args: any[]): any {
		if (!this._battlebackLocated) {
			this._back1Sprite.adjustPosition();
			this._back2Sprite.adjustPosition();
			this._battlebackLocated = true;
		}
	}

	createEnemies(..._args: any[]): any {
		const enemies: any = $gameTroop.members();
		const sprites: any = [];
		for (const enemy of enemies) {
			sprites.push(new Sprite_Enemy(enemy));
		}
		sprites.sort(this.compareEnemySprite.bind(this));
		for (const sprite of sprites) {
			this._battleField.addChild(sprite);
		}
		this._enemySprites = sprites;
	}

	compareEnemySprite(a?: any, b?: any, ..._args: any[]): any {
		if (a.y !== b.y) {
			return a.y - b.y;
		} else {
			return b.spriteId - a.spriteId;
		}
	}

	createActors(..._args: any[]): any {
		this._actorSprites = [];
		if ($gameSystem.isSideView()) {
			for (let i: any = 0; i < $gameParty.maxBattleMembers(); i++) {
				const sprite: any = new Sprite_Actor();
				this._actorSprites.push(sprite);
				this._battleField.addChild(sprite);
			}
		}
	}

	updateActors(..._args: any[]): any {
		const members: any = $gameParty.battleMembers();
		for (let i: any = 0; i < this._actorSprites.length; i++) {
			this._actorSprites[i].setBattler(members[i]);
		}
	}

	findTargetSprite(target?: any, ..._args: any[]): any {
		return this.battlerSprites().find((sprite: any) => sprite.checkBattler(target));
	}

	battlerSprites(..._args: any[]): any {
		return (this._enemySprites as Sprite[]).concat(this._actorSprites);
	}

	isEffecting(..._args: any[]): any {
		return this.battlerSprites().some((sprite: any) => sprite.isEffecting());
	}

	isAnyoneMoving(..._args: any[]): any {
		return this.battlerSprites().some((sprite: any) => sprite.isMoving());
	}

	isBusy(..._args: any[]): any {
		return this.isAnimationPlaying() || this.isAnyoneMoving();
	}
}
