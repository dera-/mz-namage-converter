// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { $dataSystem, $gameParty, $gamePlayer } from "../managers/globals";
import { Game_Character } from "./GameCharacter";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_Follower extends Game_Character {
	[key: string]: any;

	_memberIndex: number;

	constructor(memberIndex: number, ..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Game_Follower.prototype) {
			this.initialize(memberIndex);
		}
	}

	initialize(memberIndex?: any, ..._args: any[]): any {
		Game_Character.prototype.initialize.call(this);
		this._memberIndex = memberIndex;
		this.setTransparent($dataSystem.optTransparent);
		this.setThrough(true);
	}

	refresh(..._args: any[]): any {
		const characterName: any = this.isVisible() ? this.actor().characterName() : "";
		const characterIndex: any = this.isVisible() ? this.actor().characterIndex() : 0;
		this.setImage(characterName, characterIndex);
	}

	actor(..._args: any[]): any {
		return $gameParty.battleMembers()[this._memberIndex];
	}

	isVisible(..._args: any[]): any {
		return this.actor() && $gamePlayer.followers().isVisible();
	}

	isGathered(..._args: any[]): any {
		return !this.isMoving() && this.pos($gamePlayer.x, $gamePlayer.y);
	}

	update(..._args: any[]): any {
		Game_Character.prototype.update.call(this);
		this.setMoveSpeed($gamePlayer.realMoveSpeed());
		this.setOpacity($gamePlayer.opacity());
		this.setBlendMode($gamePlayer.blendMode());
		this.setWalkAnime($gamePlayer.hasWalkAnime());
		this.setStepAnime($gamePlayer.hasStepAnime());
		this.setDirectionFix($gamePlayer.isDirectionFixed());
		this.setTransparent($gamePlayer.isTransparent());
	}

	chaseCharacter(character?: any, ..._args: any[]): any {
		const sx: any = this.deltaXFrom(character.x);
		const sy: any = this.deltaYFrom(character.y);
		if (sx !== 0 && sy !== 0) {
			this.moveDiagonally(sx > 0 ? 4 : 6, sy > 0 ? 8 : 2);
		} else if (sx !== 0) {
			this.moveStraight(sx > 0 ? 4 : 6);
		} else if (sy !== 0) {
			this.moveStraight(sy > 0 ? 8 : 2);
		}
		this.setMoveSpeed($gamePlayer.realMoveSpeed());
	}
}
