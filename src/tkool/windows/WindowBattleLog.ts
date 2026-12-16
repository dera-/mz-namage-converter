// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import type { Bitmap } from "../core/Bitmap";
import { Input } from "../core/Input";
import { Rectangle } from "../core/Rectangle";
import type { Sprite } from "../core/Sprite";
import { TouchInput } from "../core/TouchInput";
import { Utils } from "../core/Utils";
import { DataManager } from "../managers/DataManager";
import { $dataAnimations } from "../managers/globals";
import { $gameTemp } from "../managers/globals";
import { SoundManager } from "../managers/SoundManager";
import { TextManager } from "../managers/TextManager";
import type { Spriteset_Battle } from "../sprites/SpritesetBattle";
import { Window_Base } from "./WindowBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_BattleLog extends Window_Base {
	[key: string]: any;

	_lines: string[];

	_methods: Array<{ name: string; params: any }>;

	_waitCount: number;

	_waitMode: "effect" | "movement" | "";

	_baseLineStack: number[];

	_spriteset: Spriteset_Battle;

	_backBitmap: Bitmap;

	_backSprite: Sprite;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Base.prototype.initialize.call(this, rect);
		this.opacity = 0;
		this._lines = [];
		this._methods = [];
		this._waitCount = 0;
		this._waitMode = "";
		this._baseLineStack = [];
		this._spriteset = null;
		this.refresh();
	}

	setSpriteset(spriteset?: any, ..._args: any[]): any {
		this._spriteset = spriteset;
	}

	maxLines(..._args: any[]): any {
		return 10;
	}

	numLines(..._args: any[]): any {
		return this._lines.length;
	}

	messageSpeed(..._args: any[]): any {
		return 16;
	}

	isBusy(..._args: any[]): any {
		return this._waitCount > 0 || this._waitMode || this._methods.length > 0;
	}

	update(..._args: any[]): any {
		if (!this.updateWait()) {
			this.callNextMethod();
		}
	}

	updateWait(..._args: any[]): any {
		return this.updateWaitCount() || this.updateWaitMode();
	}

	updateWaitCount(..._args: any[]): any {
		if (this._waitCount > 0) {
			this._waitCount -= this.isFastForward() ? 3 : 1;
			if (this._waitCount < 0) {
				this._waitCount = 0;
			}
			return true;
		}
		return false;
	}

	updateWaitMode(..._args: any[]): any {
		let waiting: any = false;
		switch (this._waitMode) {
			case "effect":
				waiting = this._spriteset.isEffecting();
				break;
			case "movement":
				waiting = this._spriteset.isAnyoneMoving();
				break;
		}
		if (!waiting) {
			this._waitMode = "";
		}
		return waiting;
	}

	setWaitMode(waitMode?: any, ..._args: any[]): any {
		this._waitMode = waitMode;
	}

	callNextMethod(..._args: any[]): any {
		if (this._methods.length > 0) {
			const method: any = this._methods.shift();
			if (method.name && this[method.name]) {
				this[method.name].apply(this, method.params);
			} else {
				throw new Error("Method not found: " + method.name);
			}
		}
	}

	isFastForward(..._args: any[]): any {
		return Input.isLongPressed("ok") || Input.isPressed("shift") || TouchInput.isLongPressed();
	}

	push(methodName?: any, ..._args: any[]): any {
		const methodArgs: any = Array.prototype.slice.call(arguments, 1);
		this._methods.push({ name: methodName, params: methodArgs });
	}

	clear(..._args: any[]): any {
		this._lines = [];
		this._baseLineStack = [];
		this.refresh();
	}

	wait(..._args: any[]): any {
		this._waitCount = this.messageSpeed();
	}

	waitForEffect(..._args: any[]): any {
		this.setWaitMode("effect");
	}

	waitForMovement(..._args: any[]): any {
		this.setWaitMode("movement");
	}

	addText(text?: any, ..._args: any[]): any {
		this._lines.push(text);
		this.refresh();
		this.wait();
	}

	pushBaseLine(..._args: any[]): any {
		this._baseLineStack.push(this._lines.length);
	}

	popBaseLine(..._args: any[]): any {
		const baseLine: any = this._baseLineStack.pop();
		while (this._lines.length > baseLine) {
			this._lines.pop();
		}
	}

	waitForNewLine(..._args: any[]): any {
		let baseLine: any = 0;
		if (this._baseLineStack.length > 0) {
			baseLine = this._baseLineStack[this._baseLineStack.length - 1];
		}
		if (this._lines.length > baseLine) {
			this.wait();
		}
	}

	popupDamage(target?: any, ..._args: any[]): any {
		if (target.shouldPopupDamage()) {
			target.startDamagePopup();
		}
	}

	performActionStart(subject?: any, action?: any, ..._args: any[]): any {
		subject.performActionStart(action);
	}

	performAction(subject?: any, action?: any, ..._args: any[]): any {
		subject.performAction(action);
	}

	performActionEnd(subject?: any, ..._args: any[]): any {
		subject.performActionEnd();
	}

	performDamage(target?: any, ..._args: any[]): any {
		target.performDamage();
	}

	performMiss(target?: any, ..._args: any[]): any {
		target.performMiss();
	}

	performRecovery(target?: any, ..._args: any[]): any {
		target.performRecovery();
	}

	performEvasion(target?: any, ..._args: any[]): any {
		target.performEvasion();
	}

	performMagicEvasion(target?: any, ..._args: any[]): any {
		target.performMagicEvasion();
	}

	performCounter(target?: any, ..._args: any[]): any {
		target.performCounter();
	}

	performReflection(target?: any, ..._args: any[]): any {
		target.performReflection();
	}

	performSubstitute(substitute?: any, target?: any, ..._args: any[]): any {
		substitute.performSubstitute(target);
	}

	performCollapse(target?: any, ..._args: any[]): any {
		target.performCollapse();
	}

	showAnimation(subject?: any, targets?: any, animationId?: any, ..._args: any[]): any {
		if (animationId < 0) {
			this.showAttackAnimation(subject, targets);
		} else {
			this.showNormalAnimation(targets, animationId);
		}
	}

	showAttackAnimation(subject?: any, targets?: any, ..._args: any[]): any {
		if (subject.isActor()) {
			this.showActorAttackAnimation(subject, targets);
		} else {
			this.showEnemyAttackAnimation(subject, targets);
		}
	}

	showActorAttackAnimation(subject?: any, targets?: any, ..._args: any[]): any {
		this.showNormalAnimation(targets, subject.attackAnimationId1(), false);
		this.showNormalAnimation(targets, subject.attackAnimationId2(), true);
	}

	showEnemyAttackAnimation(..._args: any[]): any {
		SoundManager.playEnemyAttack();
	}

	showNormalAnimation(targets?: any, animationId?: any, mirror?: any, ..._args: any[]): any {
		const animation: any = $dataAnimations[animationId];
		if (animation) {
			$gameTemp.requestAnimation(targets, animationId, mirror);
		}
	}

	refresh(..._args: any[]): any {
		this.drawBackground();
		this.contents.clear();
		for (let i: any = 0; i < this._lines.length; i++) {
			this.drawLineText(i);
		}
	}

	drawBackground(..._args: any[]): any {
		const rect: any = this.backRect();
		const color: any = this.backColor();
		this.contentsBack.clear();
		this.contentsBack.paintOpacity = this.backPaintOpacity();
		this.contentsBack.fillRect(rect.x, rect.y, rect.width, rect.height, color);
		this.contentsBack.paintOpacity = 255;
	}

	backRect(..._args: any[]): any {
		const height: any = this.numLines() * this.itemHeight();
		return new Rectangle(0, 0, this.innerWidth, height);
	}

	lineRect(index?: any, ..._args: any[]): any {
		const itemHeight: any = this.itemHeight();
		const padding: any = this.itemPadding();
		const x: any = padding;
		const y: any = index * itemHeight;
		const width: any = this.innerWidth - padding * 2;
		const height: any = itemHeight;
		return new Rectangle(x, y, width, height);
	}

	backColor(..._args: any[]): any {
		return "#000000";
	}

	backPaintOpacity(..._args: any[]): any {
		return 64;
	}

	drawLineText(index?: any, ..._args: any[]): any {
		const rect: any = this.lineRect(index);
		this.contents.clearRect(rect.x, rect.y, rect.width, rect.height);
		this.drawTextEx(this._lines[index], rect.x, rect.y, rect.width);
	}

	startTurn(..._args: any[]): any {
		this.push("wait");
	}

	startAction(subject?: any, action?: any, targets?: any, ..._args: any[]): any {
		const item: any = action.item();
		this.push("performActionStart", subject, action);
		this.push("waitForMovement");
		this.push("performAction", subject, action);
		this.push("showAnimation", subject, Utils.cloneArray(targets), item.animationId);
		this.displayAction(subject, item);
	}

	endAction(subject?: any, ..._args: any[]): any {
		this.push("waitForNewLine");
		this.push("clear");
		this.push("performActionEnd", subject);
	}

	displayCurrentState(subject?: any, ..._args: any[]): any {
		const stateText: any = subject.mostImportantStateText();
		if (stateText) {
			this.push("addText", Utils.format(stateText, subject.name()));
			this.push("wait");
			this.push("clear");
		}
	}

	displayRegeneration(subject?: any, ..._args: any[]): any {
		this.push("popupDamage", subject);
	}

	displayAction(subject?: any, item?: any, ..._args: any[]): any {
		const numMethods: any = this._methods.length;
		if (DataManager.isSkill(item)) {
			this.displayItemMessage(item.message1, subject, item);
			this.displayItemMessage(item.message2, subject, item);
		} else {
			this.displayItemMessage(TextManager.useItem, subject, item);
		}
		if (this._methods.length === numMethods) {
			this.push("wait");
		}
	}

	displayItemMessage(fmt?: any, subject?: any, item?: any, ..._args: any[]): any {
		if (fmt) {
			this.push("addText", Utils.format(fmt, subject.name(), item.name));
		}
	}

	displayCounter(target?: any, ..._args: any[]): any {
		this.push("performCounter", target);
		this.push("addText", Utils.format(TextManager.counterAttack, target.name()));
	}

	displayReflection(target?: any, ..._args: any[]): any {
		this.push("performReflection", target);
		this.push("addText", Utils.format(TextManager.magicReflection, target.name()));
	}

	displaySubstitute(substitute?: any, target?: any, ..._args: any[]): any {
		const substName: any = substitute.name();
		const text: any = Utils.format(TextManager.substitute, substName, target.name());
		this.push("performSubstitute", substitute, target);
		this.push("addText", text);
	}

	displayActionResults(subject?: any, target?: any, ..._args: any[]): any {
		if (target.result().used) {
			this.push("pushBaseLine");
			this.displayCritical(target);
			this.push("popupDamage", target);
			this.push("popupDamage", subject);
			this.displayDamage(target);
			this.displayAffectedStatus(target);
			this.displayFailure(target);
			this.push("waitForNewLine");
			this.push("popBaseLine");
		}
	}

	displayFailure(target?: any, ..._args: any[]): any {
		if (target.result().isHit() && !target.result().success) {
			this.push("addText", Utils.format(TextManager.actionFailure, target.name()));
		}
	}

	displayCritical(target?: any, ..._args: any[]): any {
		if (target.result().critical) {
			if (target.isActor()) {
				this.push("addText", TextManager.criticalToActor);
			} else {
				this.push("addText", TextManager.criticalToEnemy);
			}
		}
	}

	displayDamage(target?: any, ..._args: any[]): any {
		if (target.result().missed) {
			this.displayMiss(target);
		} else if (target.result().evaded) {
			this.displayEvasion(target);
		} else {
			this.displayHpDamage(target);
			this.displayMpDamage(target);
			this.displayTpDamage(target);
		}
	}

	displayMiss(target?: any, ..._args: any[]): any {
		let fmt: any;
		if (target.result().physical) {
			const isActor: any = target.isActor();
			fmt = isActor ? TextManager.actorNoHit : TextManager.enemyNoHit;
			this.push("performMiss", target);
		} else {
			fmt = TextManager.actionFailure;
		}
		this.push("addText", Utils.format(fmt, target.name()));
	}

	displayEvasion(target?: any, ..._args: any[]): any {
		let fmt: any;
		if (target.result().physical) {
			fmt = TextManager.evasion;
			this.push("performEvasion", target);
		} else {
			fmt = TextManager.magicEvasion;
			this.push("performMagicEvasion", target);
		}
		this.push("addText", Utils.format(fmt, target.name()));
	}

	displayHpDamage(target?: any, ..._args: any[]): any {
		if (target.result().hpAffected) {
			if (target.result().hpDamage > 0 && !target.result().drain) {
				this.push("performDamage", target);
			}
			if (target.result().hpDamage < 0) {
				this.push("performRecovery", target);
			}
			this.push("addText", this.makeHpDamageText(target));
		}
	}

	displayMpDamage(target?: any, ..._args: any[]): any {
		if (target.isAlive() && target.result().mpDamage !== 0) {
			if (target.result().mpDamage < 0) {
				this.push("performRecovery", target);
			}
			this.push("addText", this.makeMpDamageText(target));
		}
	}

	displayTpDamage(target?: any, ..._args: any[]): any {
		if (target.isAlive() && target.result().tpDamage !== 0) {
			if (target.result().tpDamage < 0) {
				this.push("performRecovery", target);
			}
			this.push("addText", this.makeTpDamageText(target));
		}
	}

	displayAffectedStatus(target?: any, ..._args: any[]): any {
		if (target.result().isStatusAffected()) {
			this.push("pushBaseLine");
			this.displayChangedStates(target);
			this.displayChangedBuffs(target);
			this.push("waitForNewLine");
			this.push("popBaseLine");
		}
	}

	displayAutoAffectedStatus(target?: any, ..._args: any[]): any {
		if (target.result().isStatusAffected()) {
			this.displayAffectedStatus(target, null);
			this.push("clear");
		}
	}

	displayChangedStates(target?: any, ..._args: any[]): any {
		this.displayAddedStates(target);
		this.displayRemovedStates(target);
	}

	displayAddedStates(target?: any, ..._args: any[]): any {
		const result: any = target.result();
		const states: any = result.addedStateObjects();
		for (const state of states) {
			const stateText: any = target.isActor() ? state.message1 : state.message2;
			if (state.id === target.deathStateId()) {
				this.push("performCollapse", target);
			}
			if (stateText) {
				this.push("popBaseLine");
				this.push("pushBaseLine");
				this.push("addText", Utils.format(stateText, target.name()));
				this.push("waitForEffect");
			}
		}
	}

	displayRemovedStates(target?: any, ..._args: any[]): any {
		const result: any = target.result();
		const states: any = result.removedStateObjects();
		for (const state of states) {
			if (state.message4) {
				this.push("popBaseLine");
				this.push("pushBaseLine");
				this.push("addText", Utils.format(state.message4, target.name()));
			}
		}
	}

	displayChangedBuffs(target?: any, ..._args: any[]): any {
		const result: any = target.result();
		this.displayBuffs(target, result.addedBuffs, TextManager.buffAdd);
		this.displayBuffs(target, result.addedDebuffs, TextManager.debuffAdd);
		this.displayBuffs(target, result.removedBuffs, TextManager.buffRemove);
	}

	displayBuffs(target?: any, buffs?: any, fmt?: any, ..._args: any[]): any {
		for (const paramId of buffs) {
			const text: any = Utils.format(fmt, target.name(), TextManager.param(paramId));
			this.push("popBaseLine");
			this.push("pushBaseLine");
			this.push("addText", text);
		}
	}

	makeHpDamageText(target?: any, ..._args: any[]): any {
		const result: any = target.result();
		const damage: any = result.hpDamage;
		const isActor: any = target.isActor();
		let fmt: any;
		if (damage > 0 && result.drain) {
			fmt = isActor ? TextManager.actorDrain : TextManager.enemyDrain;
			return Utils.format(fmt, target.name(), TextManager.hp, damage);
		} else if (damage > 0) {
			fmt = isActor ? TextManager.actorDamage : TextManager.enemyDamage;
			return Utils.format(fmt, target.name(), damage);
		} else if (damage < 0) {
			fmt = isActor ? TextManager.actorRecovery : TextManager.enemyRecovery;
			return Utils.format(fmt, target.name(), TextManager.hp, -damage);
		} else {
			fmt = isActor ? TextManager.actorNoDamage : TextManager.enemyNoDamage;
			return Utils.format(fmt, target.name());
		}
	}

	makeMpDamageText(target?: any, ..._args: any[]): any {
		const result: any = target.result();
		const damage: any = result.mpDamage;
		const isActor: any = target.isActor();
		let fmt: any;
		if (damage > 0 && result.drain) {
			fmt = isActor ? TextManager.actorDrain : TextManager.enemyDrain;
			return Utils.format(fmt, target.name(), TextManager.mp, damage);
		} else if (damage > 0) {
			fmt = isActor ? TextManager.actorLoss : TextManager.enemyLoss;
			return Utils.format(fmt, target.name(), TextManager.mp, damage);
		} else if (damage < 0) {
			fmt = isActor ? TextManager.actorRecovery : TextManager.enemyRecovery;
			return Utils.format(fmt, target.name(), TextManager.mp, -damage);
		} else {
			return "";
		}
	}

	makeTpDamageText(target?: any, ..._args: any[]): any {
		const result: any = target.result();
		const damage: any = result.tpDamage;
		const isActor: any = target.isActor();
		let fmt: any;
		if (damage > 0) {
			fmt = isActor ? TextManager.actorLoss : TextManager.enemyLoss;
			return Utils.format(fmt, target.name(), TextManager.tp, damage);
		} else if (damage < 0) {
			fmt = isActor ? TextManager.actorGain : TextManager.enemyGain;
			return Utils.format(fmt, target.name(), TextManager.tp, -damage);
		} else {
			return "";
		}
	}
}
