import { Input } from "./Input";
import { KeyboardPlugin } from "./KeyboardPlugin";
import * as hover from "@akashic-extension/akashic-hover-plugin";
import { Container, ObservablePoint } from "../PIXI";
import { Graphics } from "./Graphics";
import { TouchInput } from "./TouchInput";
import { Utils } from "./Utils";

let hoverPlugin = g.game.operationPluginManager.plugins[Utils._akashicHoverPluginId];
if (!hoverPlugin) {
	hoverPlugin = g.game.operationPluginManager.register(hover.HoverPlugin, Utils._akashicHoverPluginId);
	g.game.operationPluginManager.start(Utils._akashicHoverPluginId);
}

export class Stage {
	scene: g.Scene;

	touchEntity: g.E;

	// MZ keeps its logical coordinates even when the submission viewport is smaller.
	displayRoot: g.Scene | g.E;
	snapshotRoot: g.Scene | g.E;
	private _scale: ObservablePoint;

	protected _root: Container;

	get children(): Container[] {
		return this._root.children;
	}

	get scale(): ObservablePoint {
		return this._scale;
	}

	set scale(value: { x: number; y: number }) {
		this._scale.set(value.x, value.y);
	}

	constructor() {
		if (Object.getPrototypeOf(this) === Stage.prototype) {
			this.initialize();
		}
	}

	initialize() {
		this.scene = new g.Scene({ game: g.game, name: this.constructor.name });
		this.scene.onOperation.add((event) => {
			if (event.code === KeyboardPlugin.code) Input.handleKeyboardOperation(event.data);
		});
		this._root = new Container();
		this.displayRoot = this.scene;
		if (Graphics.width > g.game.width || Graphics.height > g.game.height) {
			const viewport = new g.E({
				scene: this.scene,
				anchorX: 0,
				anchorY: 0,
				scaleX: g.game.width / Graphics.width,
				scaleY: g.game.height / Graphics.height,
			});
			this.scene.append(viewport);
			this.displayRoot = viewport;
		}
		// Snapshots include the plugin's transform, but not the output viewport scale.
		this.snapshotRoot = this.displayRoot;
		this._scale = new ObservablePoint(point => this.applyStageScale(point), 1, 1);
		this.touchEntity = new g.E({
			scene: this.scene,
			width: g.game.width,
			height: g.game.height,
			touchable: true,
		});
		// 互換性を保つためカーソルの見た目は従来と同じ見た目(default)にする
		const hoverableE = hover.Converter.asHoverable(this.touchEntity, { cursor: "default" });
		let isHovered = false;
		let latestHoveredPoint: g.CommonOffset = null;
		hoverableE.hovered.add(() => {
			isHovered = true;
		});
		hoverableE.unhovered.add(() => {
			isHovered = false;
		});
		hoverableE.onUpdate.add(() => {
			if (!isHovered) {
				return;
			}
			// HoverPlugin は OperationPlugin のサブクラスだがそれ自体の型が公開されていないので、独自のメソッドにアクセスするためにはanyにする必要がある
			// TODO: ここのanyをなくすために、HoverPlugin側で型を用意するなどの対応が必要
			const p = (hoverPlugin as any).getLatestHoveredPoint();
			if (p && (p.x !== latestHoveredPoint?.x || p.y !== latestHoveredPoint?.y)) {
				TouchInput._onMove(Graphics.pageToCanvasX(p.x), Graphics.pageToCanvasY(p.y));
				latestHoveredPoint = p;
			}
		});
		this.scene.append(this.touchEntity);
	}

	private applyStageScale(point: ObservablePoint): void {
		// Keep the input layer in screen coordinates. Existing children must also
		// follow a scale change made after the scene has been populated.
		if (this.displayRoot === this.snapshotRoot) {
			const group = new g.E({ scene: this.scene, anchorX: 0, anchorY: 0 });
			if (this.displayRoot === this.scene) this.scene.insertBefore(group, this.touchEntity);
			else this.displayRoot.append(group);
			for (const child of this.children) group.append(child.pixiEntity);
			this.displayRoot = group;
		}
		this._root.scale.set(point.x, point.y);
		const group = this.displayRoot as g.E;
		group.scaleX = point.x;
		group.scaleY = point.y;
		group.modified();
	}

	addChild(child: Container) {
		return this.addChildAt(child, this.children.length);
	}

	addChildAt(child: Container, index: number): Container {
		if (!Number.isInteger(index) || index < 0 || index > this.children.length) {
			throw new RangeError("Stage.addChildAt: index out of bounds");
		}
		this._root.addChild(child);
		this.children.pop();
		this.children.splice(index, 0, child);
		const next = this.children[index + 1];
		if (next) this.displayRoot.insertBefore(child.pixiEntity, next.pixiEntity);
		else if (this.displayRoot === this.scene) this.scene.insertBefore(child.pixiEntity, this.touchEntity);
		else this.displayRoot.append(child.pixiEntity);
		return child;
	}

	removeChild(child: Container): boolean {
		return !!this._root.removeChild(child);
	}
}
