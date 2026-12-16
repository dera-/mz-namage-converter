import type { Sprite } from "../core/Sprite";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Utils } from "../core/Utils";
import { BattleManager } from "../managers/BattleManager";
import { ColorManager } from "../managers/ColorManager";
import { $gameParty } from "../managers/globals";
import { $dataSystem } from "../managers/globals";
import { ImageManager } from "../managers/ImageManager";
import { TextManager } from "../managers/TextManager";
import { Sprite_Gauge } from "../sprites/SpriteGauge";
import { Sprite_Name } from "../sprites/SpriteName";
import { Sprite_StateIcon } from "../sprites/SpriteStateIcon";
import { Window_Selectable } from "./WindowSelectable";

// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Window_StatusBase extends Window_Selectable {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
	}

	initialize(rect?: any, ..._args: any[]): any {
		Window_Selectable.prototype.initialize.call(this, rect);
		this._additionalSprites = {};
		this.loadFaceImages();
	}

	loadFaceImages(..._args: any[]): any {
		for (const actor of $gameParty.members()) {
			ImageManager.loadFace(actor.faceName());
		}
	}

	refresh(..._args: any[]): any {
		this.hideAdditionalSprites();
		Window_Selectable.prototype.refresh.call(this);
	}

	hideAdditionalSprites(..._args: any[]): any {
		for (const sprite of Object.values(this._additionalSprites) as Sprite[]) {
			sprite.hide();
		}
	}

	placeActorName(actor?: any, x?: any, y?: any, ..._args: any[]): any {
		const key: any = Utils.format("actor%1-name", actor.actorId());
		const sprite: any = this.createInnerSprite(key, Sprite_Name);
		sprite.setup(actor);
		sprite.move(x, y);
		sprite.show();
	}

	placeStateIcon(actor?: any, x?: any, y?: any, ..._args: any[]): any {
		const key: any = Utils.format("actor%1-stateIcon", actor.actorId());
		const sprite: any = this.createInnerSprite(key, Sprite_StateIcon);
		sprite.setup(actor);
		sprite.move(x, y);
		sprite.show();
	}

	placeGauge(actor?: any, type?: any, x?: any, y?: any, ..._args: any[]): any {
		const key: any = Utils.format("actor%1-gauge-%2", actor.actorId(), type);
		const sprite: any = this.createInnerSprite(key, Sprite_Gauge);
		sprite.setup(actor, type);
		sprite.move(x, y);
		sprite.show();
	}

	createInnerSprite(key?: any, spriteClass?: any, ..._args: any[]): any {
		const dict: any = this._additionalSprites;
		if (dict[key]) {
			return dict[key];
		} else {
			const sprite: any = new spriteClass();
			dict[key] = sprite;
			this.addInnerChild(sprite);
			return sprite;
		}
	}

	placeTimeGauge(actor?: any, x?: any, y?: any, ..._args: any[]): any {
		if (BattleManager.isTpb()) {
			this.placeGauge(actor, "time", x, y);
		}
	}

	placeBasicGauges(actor?: any, x?: any, y?: any, ..._args: any[]): any {
		this.placeGauge(actor, "hp", x, y);
		this.placeGauge(actor, "mp", x, y + this.gaugeLineHeight());
		if ($dataSystem.optDisplayTp) {
			this.placeGauge(actor, "tp", x, y + this.gaugeLineHeight() * 2);
		}
	}

	gaugeLineHeight(..._args: any[]): any {
		return 24;
	}

	drawActorCharacter(actor?: any, x?: any, y?: any, ..._args: any[]): any {
		this.drawCharacter(actor.characterName(), actor.characterIndex(), x, y);
	}

	drawActorFace(actor?: any, x?: any, y?: any, width?: any, height?: any, ..._args: any[]): any {
		this.drawFace(actor.faceName(), actor.faceIndex(), x, y, width, height);
	}

	drawActorName(actor?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		width = width || 168;
		this.changeTextColor(ColorManager.hpColor(actor));
		this.drawText(actor.name(), x, y, width);
	}

	drawActorClass(actor?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		width = width || 168;
		this.resetTextColor();
		this.drawText(actor.currentClass().name, x, y, width);
	}

	drawActorNickname(actor?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		width = width || 270;
		this.resetTextColor();
		this.drawText(actor.nickname(), x, y, width);
	}

	drawActorLevel(actor?: any, x?: any, y?: any, ..._args: any[]): any {
		this.changeTextColor(ColorManager.systemColor());
		this.drawText(TextManager.levelA, x, y, 48);
		this.resetTextColor();
		this.drawText(actor.level, x + 84, y, 36, "right");
	}

	drawActorIcons(actor?: any, x?: any, y?: any, width?: any, ..._args: any[]): any {
		width = width || 144;
		const delta: any = ImageManager.standardIconWidth - ImageManager.iconWidth;
		const iconWidth: any = ImageManager.standardIconWidth;
		const icons: any = actor.allIcons().slice(0, Math.floor(width / iconWidth));
		let iconX: any = x + delta / 2;
		for (const icon of icons) {
			this.drawIcon(icon, iconX, y + 2);
			iconX += iconWidth;
		}
	}

	drawActorSimpleStatus(actor?: any, x?: any, y?: any, ..._args: any[]): any {
		const lineHeight: any = this.lineHeight();
		const x2: any = x + 180;
		this.drawActorName(actor, x, y);
		this.drawActorLevel(actor, x, y + lineHeight * 1);
		this.drawActorIcons(actor, x, y + lineHeight * 2);
		this.drawActorClass(actor, x2, y);
		this.placeBasicGauges(actor, x2, y + lineHeight);
	}

	actorSlotName(actor?: any, index?: any, ..._args: any[]): any {
		const slots: any = actor.equipSlots();
		return $dataSystem.equipTypes[slots[index]];
	}
}
