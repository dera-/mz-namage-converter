// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Sprite } from "../core/Sprite";
import { $gameMap } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import type { Game_Character } from "../objects/GameCharacter";
import type { Sprite_Balloon } from "./SpriteBalloon";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Character extends Sprite {
	[key: string]: any;

	_character: Game_Character;

	_balloonDuration: number;

	_tilesetId: number;

	_upperBody: any;

	_lowerBody: any;

	_tileId: number;

	_characterName: string;

	_characterIndex: number;

	_isBigCharacter: boolean;

	_bushDepth: number;

	_balloonSprite: Sprite_Balloon;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(character?: any, ..._args: any[]): any {
		Sprite.prototype.initialize.call(this);
		this.initMembers();
		this.setCharacter(character);
	}

	initMembers(..._args: any[]): any {
		this.anchor.x = 0.5;
		this.anchor.y = 1;
		this._character = null;
		this._balloonDuration = 0;
		this._tilesetId = 0;
		this._upperBody = null;
		this._lowerBody = null;
	}

	setCharacter(character?: any, ..._args: any[]): any {
		this._character = character;
	}

	checkCharacter(character?: any, ..._args: any[]): any {
		return this._character === character;
	}

	update(..._args: any[]): any {
		Sprite.prototype.update.call(this);
		this.updateBitmap();
		this.updateFrame();
		this.updatePosition();
		this.updateOther();
		this.updateVisibility();
	}

	updateVisibility(..._args: any[]): any {
		Sprite.prototype.updateVisibility.call(this);
		if (this.isEmptyCharacter() || this._character.isTransparent()) {
			this.visible = false;
		}
	}

	isTile(..._args: any[]): any {
		return this._character.isTile();
	}

	isObjectCharacter(..._args: any[]): any {
		return this._character.isObjectCharacter();
	}

	isEmptyCharacter(..._args: any[]): any {
		return this._tileId === 0 && !this._characterName;
	}

	tilesetBitmap(tileId?: any, ..._args: any[]): any {
		const tileset: any = $gameMap.tileset();
		const setNumber: any = 5 + Math.floor(tileId / 256);
		return ImageManager.loadTileset(tileset.tilesetNames[setNumber]);
	}

	updateBitmap(..._args: any[]): any {
		if (this.isImageChanged()) {
			this._tilesetId = $gameMap.tilesetId();
			this._tileId = this._character.tileId();
			this._characterName = this._character.characterName();
			this._characterIndex = this._character.characterIndex();
			if (this._tileId > 0) {
				this.setTileBitmap();
			} else {
				this.setCharacterBitmap();
			}
		}
	}

	isImageChanged(..._args: any[]): any {
		return (
			this._tilesetId !== $gameMap.tilesetId() ||
			this._tileId !== this._character.tileId() ||
			this._characterName !== this._character.characterName() ||
			this._characterIndex !== this._character.characterIndex()
		);
	}

	setTileBitmap(..._args: any[]): any {
		this.bitmap = this.tilesetBitmap(this._tileId);
	}

	setCharacterBitmap(..._args: any[]): any {
		this.bitmap = ImageManager.loadCharacter(this._characterName);
		this._isBigCharacter = ImageManager.isBigCharacter(this._characterName);
	}

	updateFrame(..._args: any[]): any {
		if (this._tileId > 0) {
			this.updateTileFrame();
		} else {
			this.updateCharacterFrame();
		}
	}

	updateTileFrame(..._args: any[]): any {
		const tileId: any = this._tileId;
		const pw: any = this.patternWidth();
		const ph: any = this.patternHeight();
		const sx: any = ((Math.floor(tileId / 128) % 2) * 8 + (tileId % 8)) * pw;
		const sy: any = (Math.floor((tileId % 256) / 8) % 16) * ph;
		this.setFrame(sx, sy, pw, ph);
	}

	updateCharacterFrame(..._args: any[]): any {
		const pw: any = this.patternWidth();
		const ph: any = this.patternHeight();
		const sx: any = (this.characterBlockX() + this.characterPatternX()) * pw;
		const sy: any = (this.characterBlockY() + this.characterPatternY()) * ph;
		this.updateHalfBodySprites();
		if (this._bushDepth > 0) {
			const d: any = this._bushDepth;
			this._upperBody.setFrame(sx, sy, pw, ph - d);
			this._lowerBody.setFrame(sx, sy + ph - d, pw, d);
			this.setFrame(sx, sy, 0, ph);
		} else {
			this.setFrame(sx, sy, pw, ph);
		}
	}

	characterBlockX(..._args: any[]): any {
		if (this._isBigCharacter) {
			return 0;
		} else {
			const index: any = this._character.characterIndex();
			return (index % 4) * 3;
		}
	}

	characterBlockY(..._args: any[]): any {
		if (this._isBigCharacter) {
			return 0;
		} else {
			const index: any = this._character.characterIndex();
			return Math.floor(index / 4) * 4;
		}
	}

	characterPatternX(..._args: any[]): any {
		return this._character.pattern();
	}

	characterPatternY(..._args: any[]): any {
		return (this._character.direction() - 2) / 2;
	}

	patternWidth(..._args: any[]): any {
		if (this._tileId > 0) {
			return $gameMap.tileWidth();
		} else if (this._isBigCharacter) {
			return this.bitmap.width / 3;
		} else {
			return this.bitmap.width / 12;
		}
	}

	patternHeight(..._args: any[]): any {
		if (this._tileId > 0) {
			return $gameMap.tileHeight();
		} else if (this._isBigCharacter) {
			return this.bitmap.height / 4;
		} else {
			return this.bitmap.height / 8;
		}
	}

	updateHalfBodySprites(..._args: any[]): any {
		if (this._bushDepth > 0) {
			this.createHalfBodySprites();
			this._upperBody.bitmap = this.bitmap;
			this._upperBody.visible = true;
			this._upperBody.y = -this._bushDepth;
			this._lowerBody.bitmap = this.bitmap;
			this._lowerBody.visible = true;
			this._upperBody.setBlendColor(this.getBlendColor());
			this._lowerBody.setBlendColor(this.getBlendColor());
			this._upperBody.setColorTone(this.getColorTone());
			this._lowerBody.setColorTone(this.getColorTone());
			this._upperBody.blendMode = this.blendMode;
			this._lowerBody.blendMode = this.blendMode;
		} else if (this._upperBody) {
			this._upperBody.visible = false;
			this._lowerBody.visible = false;
		}
	}

	createHalfBodySprites(..._args: any[]): any {
		if (!this._upperBody) {
			this._upperBody = new Sprite();
			this._upperBody.anchor.x = 0.5;
			this._upperBody.anchor.y = 1;
			this.addChild(this._upperBody);
		}
		if (!this._lowerBody) {
			this._lowerBody = new Sprite();
			this._lowerBody.anchor.x = 0.5;
			this._lowerBody.anchor.y = 1;
			this._lowerBody.opacity = 128;
			this.addChild(this._lowerBody);
		}
	}

	updatePosition(..._args: any[]): any {
		this.x = this._character.screenX();
		this.y = this._character.screenY();
		this.z = this._character.screenZ();
	}

	updateOther(..._args: any[]): any {
		this.opacity = this._character.opacity();
		this.blendMode = this._character.blendMode();
		this._bushDepth = this._character.bushDepth();
	}
}
