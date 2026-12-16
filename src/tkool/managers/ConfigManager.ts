import { Utils } from "../core/Utils";
import { AudioManager } from "./AudioManager";
import { StorageManager } from "./StorageManager";

export class ConfigManager {
	static _isLoaded: boolean = false;
	static alwaysDash: boolean = false;

	static commandRemember: boolean = false;

	static touchUI: boolean = true;

	static get bgmVolume(): number {
		return AudioManager.bgmVolume;
	}

	static set bgmVolume(value: number) {
		AudioManager.bgmVolume = value;
	}

	static get bgsVolume(): number {
		return AudioManager.bgsVolume;
	}

	static set bgsVolume(value: number) {
		AudioManager.bgsVolume = value;
	}

	static get meVolume(): number {
		return AudioManager.meVolume;
	}

	static set meVolume(value: number) {
		AudioManager.meVolume = value;
	}

	static get seVolume(): number {
		return AudioManager.seVolume;
	}

	static set seVolume(value: number) {
		AudioManager.seVolume = value;
	}

	static load(): void {
		StorageManager.loadObject("config")
			.then(config => this.applyData(config || {}))
			.catch(() => 0)
			.then(() => {
				this._isLoaded = true;
				return 0;
			})
			.catch(() => 0);
	}

	static save(): void {
		StorageManager.saveObject("config", this.makeData());
	}

	static makeData(): any {
		const config: any = {};
		config.alwaysDash = this.alwaysDash;
		config.commandRemember = this.commandRemember;
		config.touchUI = this.touchUI;
		config.bgmVolume = this.bgmVolume;
		config.bgsVolume = this.bgsVolume;
		config.meVolume = this.meVolume;
		config.seVolume = this.seVolume;
		return config;
	}

	static applyData(config: any): void {
		this.alwaysDash = this.readFlag(config, "alwaysDash", false);
		this.commandRemember = this.readFlag(config, "commandRemember", false);
		this.touchUI = this.readFlag(config, "touchUI", true);
		this.bgmVolume = this.readVolume(config, "bgmVolume");
		this.bgsVolume = this.readVolume(config, "bgsVolume");
		this.meVolume = this.readVolume(config, "meVolume");
		this.seVolume = this.readVolume(config, "seVolume");
	}

	static readFlag(config: any, name: string, defaultValue?: boolean): boolean {
		return name in config ? !!config[name] : defaultValue;
	}

	static readVolume(config: any, name: string): number {
		return name in config ? Utils.clamp(Number(config[name]), 0, 100) : 100;
	}

	static isLoaded(): boolean {
		return this._isLoaded;
	}
}
