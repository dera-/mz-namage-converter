import { Input } from "./Input";

declare const document: any;

/** Send keyboard transitions as shared operations, including to headless instances. */
export class KeyboardPlugin {
	static code: number = 101;
	operationTrigger: g.Trigger<g.OperationPluginOperation> = new g.Trigger<g.OperationPluginOperation>();
	private view: any;
	private held: Set<number> = new Set();
	static isSupported(): boolean {
		return typeof document !== "undefined";
	}

	constructor(_game: g.Game, viewInfo: any) {
		this.view = viewInfo.view;
	}
	start(): void {
		this.view.tabIndex = 0;
		this.view.addEventListener("keydown", this.down);
		this.view.addEventListener("keyup", this.up);
		this.view.addEventListener("blur", this.blur);
		this.view.addEventListener("pointerdown", this.focus);
	}
	stop(): void {
		this.held.clear();
		this.view.removeEventListener("keydown", this.down);
		this.view.removeEventListener("keyup", this.up);
		this.view.removeEventListener("blur", this.blur);
		this.view.removeEventListener("pointerdown", this.focus);
	}

	private down: (event: any) => void = (event: any): void => this.key(event, true);
	private up: (event: any) => void = (event: any): void => this.key(event, false);
	private blur: () => void = (): void => {
		this.held.clear();
		this.operationTrigger.fire({ data: [0, 0] });
	};
	private focus: () => void = (): void => this.view.focus({ preventScroll: true });

	private key(event: any, pressed: boolean): void {
		const code = event.keyCode || event.which;
		if (!Input.keyMapper[code]) return;
		event.preventDefault();
		if (pressed === this.held.has(code)) return;
		if (pressed) this.held.add(code);
		else this.held.delete(code);
		this.operationTrigger.fire({ data: [code, pressed ? 1 : 0] });
	}
}
