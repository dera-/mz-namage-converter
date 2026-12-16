// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { $gameParty } from "../managers/globals";
import { SoundManager } from "../managers/SoundManager";
import { Window_ItemCategory } from "../windows/WindowItemCategory";
import { Window_ItemList } from "../windows/WindowItemList";
import { Scene_ItemBase } from "./SceneItemBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Item extends Scene_ItemBase {
	[key: string]: any;

	_categoryWindow: Window_ItemCategory;

	_itemWindow: Window_ItemList;

	constructor(..._args: any[]) {
		super();
		if (Object.getPrototypeOf(this) === Scene_Item.prototype) {
			this.initialize();
		}
	}

	initialize(..._args: any[]): any {
		Scene_ItemBase.prototype.initialize.call(this);
	}

	create(..._args: any[]): any {
		Scene_ItemBase.prototype.create.call(this);
		this.createHelpWindow();
		this.createCategoryWindow();
		this.createItemWindow();
		this.createActorWindow();
	}

	createCategoryWindow(..._args: any[]): any {
		const rect: any = this.categoryWindowRect();
		this._categoryWindow = new Window_ItemCategory(rect);
		this._categoryWindow.setHelpWindow(this._helpWindow);
		this._categoryWindow.setHandler("ok", this.onCategoryOk.bind(this));
		this._categoryWindow.setHandler("cancel", this.popScene.bind(this));
		this.addWindow(this._categoryWindow);
	}

	categoryWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this.mainAreaTop();
		const ww: any = Graphics.boxWidth;
		const wh: any = this.calcWindowHeight(1, true);
		return new Rectangle(wx, wy, ww, wh);
	}

	createItemWindow(..._args: any[]): any {
		const rect: any = this.itemWindowRect();
		this._itemWindow = new Window_ItemList(rect);
		this._itemWindow.setHelpWindow(this._helpWindow);
		this._itemWindow.setHandler("ok", this.onItemOk.bind(this));
		this._itemWindow.setHandler("cancel", this.onItemCancel.bind(this));
		this.addWindow(this._itemWindow);
		this._categoryWindow.setItemWindow(this._itemWindow);
		if (!this._categoryWindow.needsSelection()) {
			this._itemWindow.y -= this._categoryWindow.height;
			this._itemWindow.height += this._categoryWindow.height;
			this._itemWindow.createContents();
			this._categoryWindow.update();
			this._categoryWindow.hide();
			this._categoryWindow.deactivate();
			this.onCategoryOk();
		}
	}

	itemWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = this._categoryWindow.y + this._categoryWindow.height;
		const ww: any = Graphics.boxWidth;
		const wh: any = this.mainAreaBottom() - wy;
		return new Rectangle(wx, wy, ww, wh);
	}

	user(..._args: any[]): any {
		const members: any = $gameParty.movableMembers();
		const bestPha: any = Math.max(...members.map((member: any) => member.pha));
		return members.find((member: any) => member.pha === bestPha);
	}

	onCategoryOk(..._args: any[]): any {
		this._itemWindow.activate();
		this._itemWindow.selectLast();
	}

	onItemOk(..._args: any[]): any {
		$gameParty.setLastItem(this.item());
		this.determineItem();
	}

	onItemCancel(..._args: any[]): any {
		if (this._categoryWindow.needsSelection()) {
			this._itemWindow.deselect();
			this._categoryWindow.activate();
		} else {
			this.popScene();
		}
	}

	playSeForItem(..._args: any[]): any {
		SoundManager.playUseItem();
	}

	useItem(..._args: any[]): any {
		Scene_ItemBase.prototype.useItem.call(this);
		this._itemWindow.redrawCurrentItem();
	}
}
