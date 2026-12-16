import { createStandardBuiltinObjectExtensions } from "../../createStandardBuiltinObjectExtensions";

export interface Plugin {
	name: string;
	status: boolean;
	description: string;
	parameters: any;
}

export class PluginManager {
	static _scripts: string[] = [];

	static _errorUrls: string[] = [];

	static _parameters: { [key: string]: any } = {};

	static _commands: { [key: string]: (args: any) => void } = {};

	private static _scriptScope: any;

	/** Shared lexical environment for converted editor plugins, with live MZ bindings. */
	static createScriptScope(runtime: any): any {
		if (this._scriptScope) return this._scriptScope;
		const scope = Object.create(null);
		// ScriptAssets can execute in separate VM contexts. Plugins must see the
		// same game-local namespace instead of each asset's host global object.
		scope.globalThis = scope;
		for (const name of Object.keys(runtime)) {
			Object.defineProperty(scope, name, {
				enumerable: true,
				get: () => runtime[name]
			});
		}
		const extensions = createStandardBuiltinObjectExtensions();
		for (const [prototype, descriptors] of [
			[Number.prototype, extensions.numberExtensions],
			[String.prototype, extensions.stringExtensions],
			[Array.prototype, extensions.arrayExtensions]
		] as [any, PropertyDescriptorMap][]) {
			for (const name of Object.keys(descriptors)) {
				if (!Object.prototype.hasOwnProperty.call(prototype, name)) Object.defineProperty(prototype, name, descriptors[name]);
			}
		}
		const math = Object.create(Math);
		math.random = () => (g.game.vars.random || g.game.random).generate();
		math.randomInt = (max: number) => Math.floor(math.random() * max);
		scope.Math = math;
		scope.$plugins = g.game.assets.Plugins ? JSON.parse((g.game.assets.Plugins as g.TextAsset).data) : [];
		this._scriptScope = scope;
		return scope;
	}

	/** Publish plugin databases before onLoad. Built-in MZ globals already have live getters. */
	static publishDatabase(name: string, data: unknown): void {
		const scope = this._scriptScope;
		if (!scope) return;
		const binding = Object.getOwnPropertyDescriptor(scope, name);
		if (!binding || binding.writable || binding.set) scope[name] = data;
	}

	static setup(plugins: Plugin[]): void {
		plugins.forEach(plugin => {
			if (!plugin.status || this._scripts.indexOf(plugin.name) !== -1) {
				return;
			}
			this.setParameters(plugin.name, plugin.parameters);
			this.loadScript(plugin.name);
			this._scripts.push(plugin.name);
		});
	}

	static checkErrors(): void {
		const url = this._errorUrls.shift();
		if (url) {
			throw new Error(`Failed to load: ${url}`);
		}
	}

	static parameters(name: string): any {
		return this._parameters[name.toLowerCase()] || {};
	}

	static setParameters(name: string, parameters: any): void {
		this._parameters[name.toLowerCase()] = parameters;
	}

	static loadScript(name: string): void {
		if (!g.game.assets[name]) {
			throw new Error(`not found asset: ${name}`);
		}
		g.game._moduleManager._require(`${name}`);
	}

	static onError(e: any) {
		this._errorUrls.push(e.target._url);
	}

	static registerCommand(pluginName: string, commandName: string, func: (args: any) => void): void {
		this._commands[pluginName + ":" + commandName] = func;
	}

	static callCommand(self: any, pluginName: string, commandName: string, args: any): void {
		const func = this._commands[pluginName + ":" + commandName];
		if (typeof func === "function") func.call(self, args);
	}
}
