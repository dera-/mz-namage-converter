// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { $gameParty, $gameTemp } from "../managers/globals";
import { SceneManager } from "../managers/SceneManager";
import { SoundManager } from "../managers/SoundManager";
import { Game_Action } from "../objects/GameAction";
import { Window_MenuActor } from "../windows/WindowMenuActor";
import type { Window_Selectable } from "../windows/WindowSelectable";
import { Scene_Map } from "./SceneMap";
import { Scene_MenuBase } from "./SceneMenuBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_ItemBase extends Scene_MenuBase {
	[key: string]: any;

	_itemWindow: Window_Selectable;

	_actorWindow: Window_MenuActor;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_ItemBase.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
	}

	createActorWindow(..._args: any[]): any {
		const rect: any = this.actorWindowRect();
		this._actorWindow = new Window_MenuActor(rect);
		this._actorWindow.setHandler("ok", this.onActorOk.bind(this));
		this._actorWindow.setHandler("cancel", this.onActorCancel.bind(this));
		this.addWindow(this._actorWindow);
	}

	actorWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = Math.min(this.mainAreaTop(), this.helpAreaTop());
		const ww: any = Graphics.boxWidth - this.mainCommandWidth();
		const wh: any = this.mainAreaHeight() + this.helpAreaHeight();
		return new Rectangle(wx, wy, ww, wh);
	}

	item(..._args: any[]): any {
		return this._itemWindow.item();
	}

	user(..._args: any[]): any {
		return null;
	}

	isCursorLeft(..._args: any[]): any {
		return this._itemWindow.index() % 2 === 0;
	}

	showActorWindow(..._args: any[]): any {
		if (this.isCursorLeft()) {
			this._actorWindow.x = Graphics.boxWidth - this._actorWindow.width;
		} else {
			this._actorWindow.x = 0;
		}
		this._actorWindow.show();
		this._actorWindow.activate();
	}

	hideActorWindow(..._args: any[]): any {
		this._actorWindow.hide();
		this._actorWindow.deactivate();
	}

	isActorWindowActive(..._args: any[]): any {
		return this._actorWindow && this._actorWindow.active;
	}

	onActorOk(..._args: any[]): any {
		if (this.canUse()) {
			this.useItem();
		} else {
			SoundManager.playBuzzer();
		}
	}

	onActorCancel(..._args: any[]): any {
		this.hideActorWindow();
		this.activateItemWindow();
	}

	determineItem(..._args: any[]): any {
		const action: any = new Game_Action(this.user());
		const item: any = this.item();
		action.setItemObject(item);
		if (action.isForFriend()) {
			this.showActorWindow();
			this._actorWindow.selectForItem(this.item());
		} else {
			this.useItem();
			this.activateItemWindow();
		}
	}

	useItem(..._args: any[]): any {
		this.playSeForItem();
		this.user().useItem(this.item());
		this.applyItem();
		this.checkCommonEvent();
		this.checkGameover();
		this._actorWindow.refresh();
	}

	activateItemWindow(..._args: any[]): any {
		this._itemWindow.refresh();
		this._itemWindow.activate();
	}

	itemTargetActors(..._args: any[]): any {
		const action: any = new Game_Action(this.user());
		action.setItemObject(this.item());
		if (!action.isForFriend()) {
			return [];
		} else if (action.isForAll()) {
			return $gameParty.members();
		} else {
			return [$gameParty.members()[this._actorWindow.index()]];
		}
	}

	canUse(..._args: any[]): any {
		const user: any = this.user();
		return user && user.canUse(this.item()) && this.isItemEffectsValid();
	}

	isItemEffectsValid(..._args: any[]): any {
		const action: any = new Game_Action(this.user());
		action.setItemObject(this.item());
		return this.itemTargetActors().some((target: any) => action.testApply(target));
	}

	applyItem(..._args: any[]): any {
		const action: any = new Game_Action(this.user());
		action.setItemObject(this.item());
		for (const target of this.itemTargetActors()) {
			for (let i: any = 0; i < action.numRepeats(); i++) {
				action.apply(target);
			}
		}
		action.applyGlobal();
	}

	checkCommonEvent(..._args: any[]): any {
		if ($gameTemp.isCommonEventReserved()) {
			SceneManager.goto(Scene_Map);
		}
	}
}
