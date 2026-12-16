// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.
import { Graphics } from "../core/Graphics";
import { Rectangle } from "../core/Rectangle";
import { Window_ChoiceList } from "../windows/WindowChoiceList";
import { Window_EventItem } from "../windows/WindowEventItem";
import { Window_Gold } from "../windows/WindowGold";
import { Window_Message } from "../windows/WindowMessage";
import { Window_NameBox } from "../windows/WindowNameBox";
import { Window_NumberInput } from "../windows/WindowNumberInput";
import { Window_ScrollText } from "../windows/WindowScrollText";
import { Scene_Base } from "./SceneBase";
// RPG Maker MZ 1.9.0 logic, with Akashic platform adapters.

export class Scene_Message extends Scene_Base {
	[key: string]: any;

	constructor(...args: any[]) {
		super(...args);
		if (Object.getPrototypeOf(this) === Scene_Message.prototype) this.initialize(...args);
	}

	initialize(..._args: any[]): any {
		Scene_Base.prototype.initialize.call(this);
	}

	isMessageWindowClosing(..._args: any[]): any {
		return this._messageWindow.isClosing();
	}

	createAllWindows(..._args: any[]): any {
		this.createMessageWindow();
		this.createScrollTextWindow();
		this.createGoldWindow();
		this.createNameBoxWindow();
		this.createChoiceListWindow();
		this.createNumberInputWindow();
		this.createEventItemWindow();
		this.associateWindows();
	}

	createMessageWindow(..._args: any[]): any {
		const rect: any = this.messageWindowRect();
		this._messageWindow = new Window_Message(rect);
		this.addWindow(this._messageWindow);
	}

	messageWindowRect(..._args: any[]): any {
		const ww: any = Graphics.boxWidth;
		const wh: any = this.calcWindowHeight(4, false) + 8;
		const wx: any = (Graphics.boxWidth - ww) / 2;
		const wy: any = 0;
		return new Rectangle(wx, wy, ww, wh);
	}

	createScrollTextWindow(..._args: any[]): any {
		const rect: any = this.scrollTextWindowRect();
		this._scrollTextWindow = new Window_ScrollText(rect);
		this.addWindow(this._scrollTextWindow);
	}

	scrollTextWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = 0;
		const ww: any = Graphics.boxWidth;
		const wh: any = Graphics.boxHeight;
		return new Rectangle(wx, wy, ww, wh);
	}

	createGoldWindow(..._args: any[]): any {
		const rect: any = this.goldWindowRect();
		this._goldWindow = new Window_Gold(rect);
		this._goldWindow.openness = 0;
		this.addWindow(this._goldWindow);
	}

	goldWindowRect(..._args: any[]): any {
		const ww: any = this.mainCommandWidth();
		const wh: any = this.calcWindowHeight(1, true);
		const wx: any = Graphics.boxWidth - ww;
		const wy: any = 0;
		return new Rectangle(wx, wy, ww, wh);
	}

	createNameBoxWindow(..._args: any[]): any {
		this._nameBoxWindow = new Window_NameBox();
		this.addWindow(this._nameBoxWindow);
	}

	createChoiceListWindow(..._args: any[]): any {
		this._choiceListWindow = new Window_ChoiceList();
		this.addWindow(this._choiceListWindow);
	}

	createNumberInputWindow(..._args: any[]): any {
		this._numberInputWindow = new Window_NumberInput();
		this.addWindow(this._numberInputWindow);
	}

	createEventItemWindow(..._args: any[]): any {
		const rect: any = this.eventItemWindowRect();
		this._eventItemWindow = new Window_EventItem(rect);
		this.addWindow(this._eventItemWindow);
	}

	eventItemWindowRect(..._args: any[]): any {
		const wx: any = 0;
		const wy: any = 0;
		const ww: any = Graphics.boxWidth;
		const wh: any = this.calcWindowHeight(4, true);
		return new Rectangle(wx, wy, ww, wh);
	}

	associateWindows(..._args: any[]): any {
		const messageWindow: any = this._messageWindow;
		messageWindow.setGoldWindow(this._goldWindow);
		messageWindow.setNameBoxWindow(this._nameBoxWindow);
		messageWindow.setChoiceListWindow(this._choiceListWindow);
		messageWindow.setNumberInputWindow(this._numberInputWindow);
		messageWindow.setEventItemWindow(this._eventItemWindow);
		this._nameBoxWindow.setMessageWindow(messageWindow);
		this._choiceListWindow.setMessageWindow(messageWindow);
		this._numberInputWindow.setMessageWindow(messageWindow);
		this._eventItemWindow.setMessageWindow(messageWindow);
	}

	cancelMessageWait(..._args: any[]): any {
		this._messageWindow.cancelWait();
	}
}
