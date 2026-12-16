// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { $gameMap } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Game_CharacterBase {
	[key: string]: any;

	_x: number;

	_y: number;

	_realX: number;

	_realY: number;

	_moveSpeed: number;

	_moveFrequency: number;

	_opacity: number;

	_blendMode: number;

	_direction: number;

	_pattern: number;

	_priorityType: number;

	_tileId: number;

	_characterName: string;

	_characterIndex: number;

	_isObjectCharacter: boolean;

	_walkAnime: boolean;

	_stepAnime: boolean;

	_directionFix: boolean;

	_through: boolean;

	_transparent: boolean;

	_bushDepth: number;

	_animationId: number;

	_balloonId: number;

	_animationPlaying: boolean;

	_balloonPlaying: boolean;

	_animationCount: number;

	_stopCount: number;

	_jumpCount: number;

	_jumpPeak: number;

	_movementSuccess: boolean;

	constructor(..._args: any[]) {
		if (Object.getPrototypeOf(this) === Game_CharacterBase.prototype) {
			this.initialize();
		}
	}

	get x() {
		return this._x;
	}

	get y() {
		return this._y;
	}

	initialize(..._args: any[]): any {
		this.initMembers();
	}

	initMembers(..._args: any[]): any {
		this._x = 0;
		this._y = 0;
		this._realX = 0;
		this._realY = 0;
		this._moveSpeed = 4;
		this._moveFrequency = 6;
		this._opacity = 255;
		this._blendMode = 0;
		this._direction = 2;
		this._pattern = 1;
		this._priorityType = 1;
		this._tileId = 0;
		this._characterName = "";
		this._characterIndex = 0;
		this._isObjectCharacter = false;
		this._walkAnime = true;
		this._stepAnime = false;
		this._directionFix = false;
		this._through = false;
		this._transparent = false;
		this._bushDepth = 0;
		this._animationId = 0;
		this._balloonId = 0;
		this._animationPlaying = false;
		this._balloonPlaying = false;
		this._animationCount = 0;
		this._stopCount = 0;
		this._jumpCount = 0;
		this._jumpPeak = 0;
		this._movementSuccess = true;
	}

	pos(x?: any, y?: any, ..._args: any[]): any {
		return this._x === x && this._y === y;
	}

	posNt(x?: any, y?: any, ..._args: any[]): any {
		// No through
		return this.pos(x, y) && !this.isThrough();
	}

	moveSpeed(..._args: any[]): any {
		return this._moveSpeed;
	}

	setMoveSpeed(moveSpeed?: any, ..._args: any[]): any {
		this._moveSpeed = moveSpeed;
	}

	moveFrequency(..._args: any[]): any {
		return this._moveFrequency;
	}

	setMoveFrequency(moveFrequency?: any, ..._args: any[]): any {
		this._moveFrequency = moveFrequency;
	}

	opacity(..._args: any[]): any {
		return this._opacity;
	}

	setOpacity(opacity?: any, ..._args: any[]): any {
		this._opacity = opacity;
	}

	blendMode(..._args: any[]): any {
		return this._blendMode;
	}

	setBlendMode(blendMode?: any, ..._args: any[]): any {
		this._blendMode = blendMode;
	}

	isNormalPriority(..._args: any[]): any {
		return this._priorityType === 1;
	}

	setPriorityType(priorityType?: any, ..._args: any[]): any {
		this._priorityType = priorityType;
	}

	isMoving(..._args: any[]): any {
		return this._realX !== this._x || this._realY !== this._y;
	}

	isJumping(..._args: any[]): any {
		return this._jumpCount > 0;
	}

	jumpHeight(..._args: any[]): any {
		return (this._jumpPeak * this._jumpPeak - Math.pow(Math.abs(this._jumpCount - this._jumpPeak), 2)) / 2;
	}

	isStopping(..._args: any[]): any {
		return !this.isMoving() && !this.isJumping();
	}

	checkStop(threshold?: any, ..._args: any[]): any {
		return this._stopCount > threshold;
	}

	resetStopCount(..._args: any[]): any {
		this._stopCount = 0;
	}

	realMoveSpeed(..._args: any[]): any {
		return this._moveSpeed + (this.isDashing() ? 1 : 0);
	}

	distancePerFrame(..._args: any[]): any {
		return Math.pow(2, this.realMoveSpeed()) / 256;
	}

	isDashing(..._args: any[]): any {
		return false;
	}

	isDebugThrough(..._args: any[]): any {
		return false;
	}

	straighten(..._args: any[]): any {
		if (this.hasWalkAnime() || this.hasStepAnime()) {
			this._pattern = 1;
		}
		this._animationCount = 0;
	}

	reverseDir(d?: any, ..._args: any[]): any {
		return 10 - d;
	}

	canPass(x?: any, y?: any, d?: any, ..._args: any[]): any {
		const x2: any = $gameMap.roundXWithDirection(x, d);
		const y2: any = $gameMap.roundYWithDirection(y, d);
		if (!$gameMap.isValid(x2, y2)) {
			return false;
		}
		if (this.isThrough() || this.isDebugThrough()) {
			return true;
		}
		if (!this.isMapPassable(x, y, d)) {
			return false;
		}
		if (this.isCollidedWithCharacters(x2, y2)) {
			return false;
		}
		return true;
	}

	canPassDiagonally(x?: any, y?: any, horz?: any, vert?: any, ..._args: any[]): any {
		const x2: any = $gameMap.roundXWithDirection(x, horz);
		const y2: any = $gameMap.roundYWithDirection(y, vert);
		if (this.canPass(x, y, vert) && this.canPass(x, y2, horz)) {
			return true;
		}
		if (this.canPass(x, y, horz) && this.canPass(x2, y, vert)) {
			return true;
		}
		return false;
	}

	isMapPassable(x?: any, y?: any, d?: any, ..._args: any[]): any {
		const x2: any = $gameMap.roundXWithDirection(x, d);
		const y2: any = $gameMap.roundYWithDirection(y, d);
		const d2: any = this.reverseDir(d);
		return $gameMap.isPassable(x, y, d) && $gameMap.isPassable(x2, y2, d2);
	}

	isCollidedWithCharacters(x?: any, y?: any, ..._args: any[]): any {
		return this.isCollidedWithEvents(x, y) || this.isCollidedWithVehicles(x, y);
	}

	isCollidedWithEvents(x?: any, y?: any, ..._args: any[]): any {
		const events: any = $gameMap.eventsXyNt(x, y);
		return events.some((event: any) => event.isNormalPriority());
	}

	isCollidedWithVehicles(x?: any, y?: any, ..._args: any[]): any {
		return $gameMap.boat().posNt(x, y) || $gameMap.ship().posNt(x, y);
	}

	setPosition(x?: any, y?: any, ..._args: any[]): any {
		this._x = Math.round(x);
		this._y = Math.round(y);
		this._realX = x;
		this._realY = y;
	}

	copyPosition(character?: any, ..._args: any[]): any {
		this._x = character._x;
		this._y = character._y;
		this._realX = character._realX;
		this._realY = character._realY;
		this._direction = character._direction;
	}

	locate(x?: any, y?: any, ..._args: any[]): any {
		this.setPosition(x, y);
		this.straighten();
		this.refreshBushDepth();
	}

	direction(..._args: any[]): any {
		return this._direction;
	}

	setDirection(d?: any, ..._args: any[]): any {
		if (!this.isDirectionFixed() && d) {
			this._direction = d;
		}
		this.resetStopCount();
	}

	isTile(..._args: any[]): any {
		return this._tileId > 0 && this._priorityType === 0;
	}

	isObjectCharacter(..._args: any[]): any {
		return this._isObjectCharacter;
	}

	shiftY(..._args: any[]): any {
		return this.isObjectCharacter() ? 0 : 6;
	}

	scrolledX(..._args: any[]): any {
		return $gameMap.adjustX(this._realX);
	}

	scrolledY(..._args: any[]): any {
		return $gameMap.adjustY(this._realY);
	}

	screenX(..._args: any[]): any {
		const tw: any = $gameMap.tileWidth();
		return Math.floor(this.scrolledX() * tw + tw / 2);
	}

	screenY(..._args: any[]): any {
		const th: any = $gameMap.tileHeight();
		return Math.floor(this.scrolledY() * th + th - this.shiftY() - this.jumpHeight());
	}

	screenZ(..._args: any[]): any {
		return this._priorityType * 2 + 1;
	}

	isNearTheScreen(..._args: any[]): any {
		const gw: any = Graphics.width;
		const gh: any = Graphics.height;
		const tw: any = $gameMap.tileWidth();
		const th: any = $gameMap.tileHeight();
		const px: any = this.scrolledX() * tw + tw / 2 - gw / 2;
		const py: any = this.scrolledY() * th + th / 2 - gh / 2;
		return px >= -gw && px <= gw && py >= -gh && py <= gh;
	}

	update(..._args: any[]): any {
		if (this.isStopping()) {
			this.updateStop();
		}
		if (this.isJumping()) {
			this.updateJump();
		} else if (this.isMoving()) {
			this.updateMove();
		}
		this.updateAnimation();
	}

	updateStop(..._args: any[]): any {
		this._stopCount++;
	}

	updateJump(..._args: any[]): any {
		this._jumpCount--;
		this._realX = (this._realX * this._jumpCount + this._x) / (this._jumpCount + 1.0);
		this._realY = (this._realY * this._jumpCount + this._y) / (this._jumpCount + 1.0);
		this.refreshBushDepth();
		if (this._jumpCount === 0) {
			this._realX = this._x = $gameMap.roundX(this._x);
			this._realY = this._y = $gameMap.roundY(this._y);
		}
	}

	updateMove(..._args: any[]): any {
		if (this._x < this._realX) {
			this._realX = Math.max(this._realX - this.distancePerFrame(), this._x);
		}
		if (this._x > this._realX) {
			this._realX = Math.min(this._realX + this.distancePerFrame(), this._x);
		}
		if (this._y < this._realY) {
			this._realY = Math.max(this._realY - this.distancePerFrame(), this._y);
		}
		if (this._y > this._realY) {
			this._realY = Math.min(this._realY + this.distancePerFrame(), this._y);
		}
		if (!this.isMoving()) {
			this.refreshBushDepth();
		}
	}

	updateAnimation(..._args: any[]): any {
		this.updateAnimationCount();
		if (this._animationCount >= this.animationWait()) {
			this.updatePattern();
			this._animationCount = 0;
		}
	}

	animationWait(..._args: any[]): any {
		return (9 - this.realMoveSpeed()) * 3;
	}

	updateAnimationCount(..._args: any[]): any {
		if (this.isMoving() && this.hasWalkAnime()) {
			this._animationCount += 1.5;
		} else if (this.hasStepAnime() || !this.isOriginalPattern()) {
			this._animationCount++;
		}
	}

	updatePattern(..._args: any[]): any {
		if (!this.hasStepAnime() && this._stopCount > 0) {
			this.resetPattern();
		} else {
			this._pattern = (this._pattern + 1) % this.maxPattern();
		}
	}

	maxPattern(..._args: any[]): any {
		return 4;
	}

	pattern(..._args: any[]): any {
		return this._pattern < 3 ? this._pattern : 1;
	}

	setPattern(pattern?: any, ..._args: any[]): any {
		this._pattern = pattern;
	}

	isOriginalPattern(..._args: any[]): any {
		return this.pattern() === 1;
	}

	resetPattern(..._args: any[]): any {
		this.setPattern(1);
	}

	refreshBushDepth(..._args: any[]): any {
		if (this.isNormalPriority() && !this.isObjectCharacter() && this.isOnBush() && !this.isJumping()) {
			if (!this.isMoving()) {
				this._bushDepth = $gameMap.bushDepth();
			}
		} else {
			this._bushDepth = 0;
		}
	}

	isOnLadder(..._args: any[]): any {
		return $gameMap.isLadder(this._x, this._y);
	}

	isOnBush(..._args: any[]): any {
		return $gameMap.isBush(this._x, this._y);
	}

	terrainTag(..._args: any[]): any {
		return $gameMap.terrainTag(this._x, this._y);
	}

	regionId(..._args: any[]): any {
		return $gameMap.regionId(this._x, this._y);
	}

	increaseSteps(..._args: any[]): any {
		if (this.isOnLadder()) {
			this.setDirection(8);
		}
		this.resetStopCount();
		this.refreshBushDepth();
	}

	tileId(..._args: any[]): any {
		return this._tileId;
	}

	characterName(..._args: any[]): any {
		return this._characterName;
	}

	characterIndex(..._args: any[]): any {
		return this._characterIndex;
	}

	setImage(characterName?: any, characterIndex?: any, ..._args: any[]): any {
		this._tileId = 0;
		this._characterName = characterName;
		this._characterIndex = characterIndex;
		this._isObjectCharacter = ImageManager.isObjectCharacter(characterName);
	}

	setTileImage(tileId?: any, ..._args: any[]): any {
		this._tileId = tileId;
		this._characterName = "";
		this._characterIndex = 0;
		this._isObjectCharacter = true;
	}

	checkEventTriggerTouchFront(d?: any, ..._args: any[]): any {
		const x2: any = $gameMap.roundXWithDirection(this._x, d);
		const y2: any = $gameMap.roundYWithDirection(this._y, d);
		this.checkEventTriggerTouch(x2, y2);
	}

	checkEventTriggerTouch(..._args: any[]): any {
		return false;
	}

	isMovementSucceeded(..._args: any[]): any {
		return this._movementSuccess;
	}

	setMovementSuccess(success?: any, ..._args: any[]): any {
		this._movementSuccess = success;
	}

	moveStraight(d?: any, ..._args: any[]): any {
		this.setMovementSuccess(this.canPass(this._x, this._y, d));
		if (this.isMovementSucceeded()) {
			this.setDirection(d);
			this._x = $gameMap.roundXWithDirection(this._x, d);
			this._y = $gameMap.roundYWithDirection(this._y, d);
			this._realX = $gameMap.xWithDirection(this._x, this.reverseDir(d));
			this._realY = $gameMap.yWithDirection(this._y, this.reverseDir(d));
			this.increaseSteps();
		} else {
			this.setDirection(d);
			this.checkEventTriggerTouchFront(d);
		}
	}

	moveDiagonally(horz?: any, vert?: any, ..._args: any[]): any {
		this.setMovementSuccess(this.canPassDiagonally(this._x, this._y, horz, vert));
		if (this.isMovementSucceeded()) {
			this._x = $gameMap.roundXWithDirection(this._x, horz);
			this._y = $gameMap.roundYWithDirection(this._y, vert);
			this._realX = $gameMap.xWithDirection(this._x, this.reverseDir(horz));
			this._realY = $gameMap.yWithDirection(this._y, this.reverseDir(vert));
			this.increaseSteps();
		}
		if (this._direction === this.reverseDir(horz)) {
			this.setDirection(horz);
		}
		if (this._direction === this.reverseDir(vert)) {
			this.setDirection(vert);
		}
	}

	jump(xPlus?: any, yPlus?: any, ..._args: any[]): any {
		if (Math.abs(xPlus) > Math.abs(yPlus)) {
			if (xPlus !== 0) {
				this.setDirection(xPlus < 0 ? 4 : 6);
			}
		} else {
			if (yPlus !== 0) {
				this.setDirection(yPlus < 0 ? 8 : 2);
			}
		}
		this._x += xPlus;
		this._y += yPlus;
		const distance: any = Math.round(Math.sqrt(xPlus * xPlus + yPlus * yPlus));
		this._jumpPeak = 10 + distance - this._moveSpeed;
		this._jumpCount = this._jumpPeak * 2;
		this.resetStopCount();
		this.straighten();
	}

	hasWalkAnime(..._args: any[]): any {
		return this._walkAnime;
	}

	setWalkAnime(walkAnime?: any, ..._args: any[]): any {
		this._walkAnime = walkAnime;
	}

	hasStepAnime(..._args: any[]): any {
		return this._stepAnime;
	}

	setStepAnime(stepAnime?: any, ..._args: any[]): any {
		this._stepAnime = stepAnime;
	}

	isDirectionFixed(..._args: any[]): any {
		return this._directionFix;
	}

	setDirectionFix(directionFix?: any, ..._args: any[]): any {
		this._directionFix = directionFix;
	}

	isThrough(..._args: any[]): any {
		return this._through;
	}

	setThrough(through?: any, ..._args: any[]): any {
		this._through = through;
	}

	isTransparent(..._args: any[]): any {
		return this._transparent;
	}

	bushDepth(..._args: any[]): any {
		return this._bushDepth;
	}

	setTransparent(transparent?: any, ..._args: any[]): any {
		this._transparent = transparent;
	}

	startAnimation(..._args: any[]): any {
		this._animationPlaying = true;
	}

	startBalloon(..._args: any[]): any {
		this._balloonPlaying = true;
	}

	isAnimationPlaying(..._args: any[]): any {
		return this._animationPlaying;
	}

	isBalloonPlaying(..._args: any[]): any {
		return this._balloonPlaying;
	}

	endAnimation(..._args: any[]): any {
		this._animationPlaying = false;
	}

	endBalloon(..._args: any[]): any {
		this._balloonPlaying = false;
	}
}

Object.defineProperties(Game_CharacterBase.prototype, {
	x: {
		get: function () {
			return this._x;
		},
		configurable: true
	},
	y: {
		get: function () {
			return this._y;
		},
		configurable: true
	}
});
