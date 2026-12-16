// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { SoundManager } from "../managers/SoundManager";
import { Window_SkillList } from "../windows/WindowSkillList";
import { Window_SkillStatus } from "../windows/WindowSkillStatus";
import { Window_SkillType } from "../windows/WindowSkillType";
import { Scene_ItemBase } from "./SceneItemBase";
import { Scene_MenuBase } from "./SceneMenuBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Skill extends Scene_ItemBase {
	[key: string]: any;

	_skillTypeWindow: Window_SkillType;

	_statusWindow: Window_SkillStatus;

	_itemWindow: Window_SkillList;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Skill.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_ItemBase.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_ItemBase.prototype.create.call(this);
		this.createHelpWindow();
		this.createSkillTypeWindow();
		this.createStatusWindow();
		this.createItemWindow();
		this.createActorWindow();
	}

	start(..._args: any[]): any {
		Scene_ItemBase.prototype.start.call(this);
		this.refreshActor();
	}

	createSkillTypeWindow(..._args: any[]): any {
		const rect: any = this.skillTypeWindowRect();
		this._skillTypeWindow = new Window_SkillType(rect);
		this._skillTypeWindow.setHelpWindow(this._helpWindow);
		this._skillTypeWindow.setHandler("skill", this.commandSkill.bind(this));
		this._skillTypeWindow.setHandler("cancel", this.popScene.bind(this));
		this._skillTypeWindow.setHandler("pagedown", this.nextActor.bind(this));
		this._skillTypeWindow.setHandler("pageup", this.previousActor.bind(this));
		this.addWindow(this._skillTypeWindow);
	}

	skillTypeWindowRect(..._args: any[]): any {
		const ww: any = this.mainCommandWidth();
		const wh: any = this.calcWindowHeight(3, true);
		const wx: any = this.isRightInputMode() ? Graphics.boxWidth - ww : 0;
		const wy: any = this.mainAreaTop();
		return new Rectangle(wx, wy, ww, wh);
	}

	createStatusWindow(..._args: any[]): any {
		const rect: any = this.statusWindowRect();
		this._statusWindow = new Window_SkillStatus(rect);
		this.addWindow(this._statusWindow);
	}

	statusWindowRect(..._args: any[]): any {
		const ww: any = Graphics.boxWidth - this.mainCommandWidth();
		const wh: any = this._skillTypeWindow.height;
		const wx: any = this.isRightInputMode() ? 0 : Graphics.boxWidth - ww;
		const wy: any = this.mainAreaTop();
		return new Rectangle(wx, wy, ww, wh);
	}

	createItemWindow(..._args: any[]): any {
		const rect: any = this.itemWindowRect();
		this._itemWindow = new Window_SkillList(rect);
		this._itemWindow.setHelpWindow(this._helpWindow);
		this._itemWindow.setHandler("ok", this.onItemOk.bind(this));
		this._itemWindow.setHandler("cancel", this.onItemCancel.bind(this));
		this._skillTypeWindow.setSkillWindow(this._itemWindow);
		this.addWindow(this._itemWindow);
	}

	itemWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this._statusWindow.y + this._statusWindow.height;
		const ww: any = Graphics.boxWidth;
		const wh: any = this.mainAreaHeight() - this._statusWindow.height;
		return new Rectangle(wx, wy, ww, wh);
	}

	needsPageButtons(..._args: any[]): any {
		return true;
	}

	arePageButtonsEnabled(..._args: any[]): any {
		return !this.isActorWindowActive();
	}

	refreshActor(..._args: any[]): any {
		const actor: any = this.actor();
		this._skillTypeWindow.setActor(actor);
		this._statusWindow.setActor(actor);
		this._itemWindow.setActor(actor);
	}

	user(..._args: any[]): any {
		return this.actor();
	}

	commandSkill(..._args: any[]): any {
		this._itemWindow.activate();
		this._itemWindow.selectLast();
	}

	onItemOk(..._args: any[]): any {
		this.actor().setLastMenuSkill(this.item());
		this.determineItem();
	}

	onItemCancel(..._args: any[]): any {
		this._itemWindow.deselect();
		this._skillTypeWindow.activate();
	}

	playSeForItem(..._args: any[]): any {
		SoundManager.playUseSkill();
	}

	useItem(..._args: any[]): any {
		Scene_ItemBase.prototype.useItem.call(this);
		this._statusWindow.refresh();
		this._itemWindow.refresh();
	}

	onActorChange(..._args: any[]): any {
		Scene_MenuBase.prototype.onActorChange.call(this);
		this.refreshActor();
		this._itemWindow.deselect();
		this._skillTypeWindow.activate();
	}
}
