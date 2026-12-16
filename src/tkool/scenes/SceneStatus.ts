// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { Window_Help } from "../windows/WindowHelp";
import { Window_Status } from "../windows/WindowStatus";
import { Window_StatusEquip } from "../windows/WindowStatusEquip";
import { Window_StatusParams } from "../windows/WindowStatusParams";
import { Scene_MenuBase } from "./SceneMenuBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Status extends Scene_MenuBase {
	[key: string]: any;

	_statusWindow: Window_Status;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Status.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_MenuBase.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_MenuBase.prototype.create.call(this);
		this.createProfileWindow();
		this.createStatusWindow();
		this.createStatusParamsWindow();
		this.createStatusEquipWindow();
	}

	helpAreaHeight(..._args: any[]): any {
		return 0;
	}

	createProfileWindow(..._args: any[]): any {
		const rect: any = this.profileWindowRect();
		this._profileWindow = new Window_Help(rect);
		this.addWindow(this._profileWindow);
	}

	profileWindowRect(..._args: any[]): any {
		const ww: any = Graphics.boxWidth;
		const wh: any = this.profileHeight();
		const wx: any = 0;
		const wy: any = this.mainAreaBottom() - wh;
		return new Rectangle(wx, wy, ww, wh);
	}

	createStatusWindow(..._args: any[]): any {
		const rect: any = this.statusWindowRect();
		this._statusWindow = new Window_Status(rect);
		this._statusWindow.setHandler("cancel", this.popScene.bind(this));
		this._statusWindow.setHandler("pagedown", this.nextActor.bind(this));
		this._statusWindow.setHandler("pageup", this.previousActor.bind(this));
		this.addWindow(this._statusWindow);
	}

	statusWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this.mainAreaTop();
		const ww: any = Graphics.boxWidth;
		const wh: any = this.statusParamsWindowRect().y - wy;
		return new Rectangle(wx, wy, ww, wh);
	}

	createStatusParamsWindow(..._args: any[]): any {
		const rect: any = this.statusParamsWindowRect();
		this._statusParamsWindow = new Window_StatusParams(rect);
		this.addWindow(this._statusParamsWindow);
	}

	statusParamsWindowRect(..._args: any[]): any {
		const ww: any = this.statusParamsWidth();
		const wh: any = this.statusParamsHeight();
		const wx: any = 0;
		const wy: any = this.mainAreaBottom() - this.profileHeight() - wh;
		return new Rectangle(wx, wy, ww, wh);
	}

	createStatusEquipWindow(..._args: any[]): any {
		const rect: any = this.statusEquipWindowRect();
		this._statusEquipWindow = new Window_StatusEquip(rect);
		this.addWindow(this._statusEquipWindow);
	}

	statusEquipWindowRect(..._args: any[]): any {
		const ww: any = Graphics.boxWidth - this.statusParamsWidth();
		const wh: any = this.statusParamsHeight();
		const wx: any = this.statusParamsWidth();
		const wy: any = this.mainAreaBottom() - this.profileHeight() - wh;
		return new Rectangle(wx, wy, ww, wh);
	}

	statusParamsWidth(..._args: any[]): any {
		return 300;
	}

	statusParamsHeight(..._args: any[]): any {
		return this.calcWindowHeight(6, false);
	}

	profileHeight(..._args: any[]): any {
		return this.calcWindowHeight(2, false);
	}

	start(..._args: any[]): any {
		Scene_MenuBase.prototype.start.call(this);
		this.refreshActor();
	}

	needsPageButtons(..._args: any[]): any {
		return true;
	}

	refreshActor(..._args: any[]): any {
		const actor: any = this.actor();
		this._profileWindow.setText(actor.profile());
		this._statusWindow.setActor(actor);
		this._statusParamsWindow.setActor(actor);
		this._statusEquipWindow.setActor(actor);
	}

	onActorChange(..._args: any[]): any {
		Scene_MenuBase.prototype.onActorChange.call(this);
		this.refreshActor();
		this._statusWindow.activate();
	}
}
