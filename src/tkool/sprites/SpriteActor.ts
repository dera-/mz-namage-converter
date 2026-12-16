// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Sprite } from "../core/Sprite";
import { BattleManager } from "../managers/BattleManager";
import { ImageManager } from "../managers/ImageManager";
import type { Game_Actor } from "../objects/GameActor";
import { Sprite_Battler } from "./SpriteBattler";
import { Sprite_StateOverlay } from "./SpriteStateOverlay";
import { Sprite_Weapon } from "./SpriteWeapon";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Sprite_Actor extends Sprite_Battler {
	static MOTIONS: { [key: string]: { index: number; loop: boolean } } = {
		walk: { index: 0, loop: true },
		wait: { index: 1, loop: true },
		chant: { index: 2, loop: true },
		guard: { index: 3, loop: true },
		damage: { index: 4, loop: false },
		evade: { index: 5, loop: false },
		thrust: { index: 6, loop: false },
		swing: { index: 7, loop: false },
		missile: { index: 8, loop: false },
		skill: { index: 9, loop: false },
		spell: { index: 10, loop: false },
		item: { index: 11, loop: false },
		escape: { index: 12, loop: true },
		victory: { index: 13, loop: true },
		dying: { index: 14, loop: true },
		abnormal: { index: 15, loop: true },
		sleep: { index: 16, loop: true },
		dead: { index: 17, loop: true }
	};

	[key: string]: any;

	_battlerName: string;

	_motion: any;

	_motionCount: number;

	_pattern: number;

	_mainSprite: Sprite;

	_shadowSprite: Sprite;

	_weaponSprite: Sprite_Weapon;

	_stateSprite: Sprite_StateOverlay;

	_actor: Game_Actor;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(battler?: any, ..._args: any[]): any {
		Sprite_Battler.prototype.initialize.call(this, battler);
		this.moveToStartPosition();
	}

	initMembers(..._args: any[]): any {
		Sprite_Battler.prototype.initMembers.call(this);
		this._battlerName = "";
		this._motion = null;
		this._motionCount = 0;
		this._pattern = 0;
		this.createShadowSprite();
		this.createWeaponSprite();
		this.createMainSprite();
		this.createStateSprite();
	}

	mainSprite(..._args: any[]): any {
		return this._mainSprite;
	}

	createMainSprite(..._args: any[]): any {
		this._mainSprite = new Sprite();
		this._mainSprite.anchor.x = 0.5;
		this._mainSprite.anchor.y = 1;
		this.addChild(this._mainSprite);
	}

	createShadowSprite(..._args: any[]): any {
		this._shadowSprite = new Sprite();
		this._shadowSprite.bitmap = ImageManager.loadSystem("Shadow2");
		this._shadowSprite.anchor.x = 0.5;
		this._shadowSprite.anchor.y = 0.5;
		this._shadowSprite.y = -2;
		this.addChild(this._shadowSprite);
	}

	createWeaponSprite(..._args: any[]): any {
		this._weaponSprite = new Sprite_Weapon();
		this.addChild(this._weaponSprite);
	}

	createStateSprite(..._args: any[]): any {
		this._stateSprite = new Sprite_StateOverlay();
		this.addChild(this._stateSprite);
	}

	setBattler(battler?: any, ..._args: any[]): any {
		Sprite_Battler.prototype.setBattler.call(this, battler);
		if (battler !== this._actor) {
			this._actor = battler;
			if (battler) {
				this.setActorHome(battler.index());
			} else {
				this._mainSprite.bitmap = null;
				this._battlerName = "";
			}
			this.startEntryMotion();
			this._stateSprite.setup(battler);
		}
	}

	moveToStartPosition(..._args: any[]): any {
		this.startMove(300, 0, 0);
	}

	setActorHome(index?: any, ..._args: any[]): any {
		this.setHome(600 + index * 32, 280 + index * 48);
	}

	update(..._args: any[]): any {
		Sprite_Battler.prototype.update.call(this);
		this.updateShadow();
		if (this._actor) {
			this.updateMotion();
		}
	}

	updateShadow(..._args: any[]): any {
		this._shadowSprite.visible = !!this._actor;
	}

	updateMain(..._args: any[]): any {
		Sprite_Battler.prototype.updateMain.call(this);
		if (this._actor.isSpriteVisible() && !this.isMoving()) {
			this.updateTargetPosition();
		}
	}

	setupMotion(..._args: any[]): any {
		if (this._actor.isMotionRequested()) {
			this.startMotion(this._actor.motionType());
			this._actor.clearMotion();
		}
	}

	setupWeaponAnimation(..._args: any[]): any {
		if (this._actor.isWeaponAnimationRequested()) {
			this._weaponSprite.setup(this._actor.weaponImageId());
			this._actor.clearWeaponAnimation();
		}
	}

	startMotion(motionType?: any, ..._args: any[]): any {
		const newMotion: any = Sprite_Actor.MOTIONS[motionType];
		if (this._motion !== newMotion) {
			this._motion = newMotion;
			this._motionCount = 0;
			this._pattern = 0;
		}
	}

	updateTargetPosition(..._args: any[]): any {
		if (this._actor.canMove() && BattleManager.isEscaped()) {
			this.retreat();
		} else if (this.shouldStepForward()) {
			this.stepForward();
		} else if (!this.inHomePosition()) {
			this.stepBack();
		}
	}

	shouldStepForward(..._args: any[]): any {
		return this._actor.isInputting() || this._actor.isActing();
	}

	updateBitmap(..._args: any[]): any {
		Sprite_Battler.prototype.updateBitmap.call(this);
		const name: any = this._actor.battlerName();
		if (this._battlerName !== name) {
			this._battlerName = name;
			this._mainSprite.bitmap = ImageManager.loadSvActor(name);
		}
	}

	updateFrame(..._args: any[]): any {
		Sprite_Battler.prototype.updateFrame.call(this);
		const bitmap: any = this._mainSprite.bitmap;
		if (bitmap) {
			const motionIndex: any = this._motion ? this._motion.index : 0;
			const pattern: any = this._pattern < 3 ? this._pattern : 1;
			const cw: any = bitmap.width / 9;
			const ch: any = bitmap.height / 6;
			const cx: any = Math.floor(motionIndex / 6) * 3 + pattern;
			const cy: any = motionIndex % 6;
			this._mainSprite.setFrame(cx * cw, cy * ch, cw, ch);
			this.setFrame(0, 0, cw, ch);
		}
	}

	updateMove(..._args: any[]): any {
		const bitmap: any = this._mainSprite.bitmap;
		if (!bitmap || bitmap.isReady()) {
			Sprite_Battler.prototype.updateMove.call(this);
		}
	}

	updateMotion(..._args: any[]): any {
		this.setupMotion();
		this.setupWeaponAnimation();
		if (this._actor.isMotionRefreshRequested()) {
			this.refreshMotion();
			this._actor.clearMotion();
		}
		this.updateMotionCount();
	}

	updateMotionCount(..._args: any[]): any {
		if (this._motion && ++this._motionCount >= this.motionSpeed()) {
			if (this._motion.loop) {
				this._pattern = (this._pattern + 1) % 4;
			} else if (this._pattern < 2) {
				this._pattern++;
			} else {
				this.refreshMotion();
			}
			this._motionCount = 0;
		}
	}

	motionSpeed(..._args: any[]): any {
		return 12;
	}

	refreshMotion(..._args: any[]): any {
		const actor: any = this._actor;
		if (actor) {
			const stateMotion: any = actor.stateMotionIndex();
			if (actor.isInputting() || actor.isActing()) {
				this.startMotion("walk");
			} else if (stateMotion === 3) {
				this.startMotion("dead");
			} else if (stateMotion === 2) {
				this.startMotion("sleep");
			} else if (actor.isChanting()) {
				this.startMotion("chant");
			} else if (actor.isGuard() || actor.isGuardWaiting()) {
				this.startMotion("guard");
			} else if (stateMotion === 1) {
				this.startMotion("abnormal");
			} else if (actor.isDying()) {
				this.startMotion("dying");
			} else if (actor.isUndecided()) {
				this.startMotion("walk");
			} else {
				this.startMotion("wait");
			}
		}
	}

	startEntryMotion(..._args: any[]): any {
		if (this._actor && this._actor.canMove()) {
			this.startMotion("walk");
			this.startMove(0, 0, 30);
		} else if (!this.isMoving()) {
			this.refreshMotion();
			this.startMove(0, 0, 0);
		}
	}

	stepForward(..._args: any[]): any {
		this.startMove(-48, 0, 12);
	}

	stepBack(..._args: any[]): any {
		this.startMove(0, 0, 12);
	}

	retreat(..._args: any[]): any {
		this.startMove(300, 0, 30);
	}

	onMoveEnd(..._args: any[]): any {
		Sprite_Battler.prototype.onMoveEnd.call(this);
		if (!BattleManager.isBattleEnd()) {
			this.refreshMotion();
		}
	}

	damageOffsetX(..._args: any[]): any {
		return Sprite_Battler.prototype.damageOffsetX.call(this) - 32;
	}

	damageOffsetY(..._args: any[]): any {
		return Sprite_Battler.prototype.damageOffsetY.call(this);
	}
}
