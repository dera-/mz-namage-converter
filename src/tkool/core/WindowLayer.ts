import { Container } from "../PIXI";
import type { Window } from "./Window";

// export interface WindowLayerParameterObject extends ContainerParameterObject {

// }

/**
 * Graphics.width, height の大きさのオフスクリーンに子を描画し
 * それをレンダリングするクリップ役、みたい (see: _renderCanvas)。
 * とりあえず何もせず子を描画する。
 *
 * TODO: クリッピングが必要な場面が見えてきたら実装する。
 */
export class WindowLayer extends Container {
	private _tempCanvas: g.Surface | null = null;

	constructor() {
		super();
		// this.initialize();
	}

	initialize() {
		super.initialize();
		// PIXI.Container.call(this);
		// this._width = 0;
		// this._height = 0;
		// this._tempCanvas = null;
		// this._translationMatrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];
		// this._windowMask = new PIXI.Graphics();
		// this._windowMask.beginFill(0xffffff, 1);
		// this._windowMask.drawRect(0, 0, 0, 0);
		// this._windowMask.endFill();
		// this._windowRect = this._windowMask.graphicsData[0].shape;
		// this._renderSprite = null;
		// this.filterArea = new PIXI.Rectangle();
		// this.filters = [WindowLayer.voidFilter];
		// temporary fix for memory leak bug
		// this.on('removed', this.onRemoveAsAChild);
	}

	// onRemoveAsAChild() {
	// 	this.removeChildren();
	// }

	// WindowLayer.voidFilter = new PIXI.filters.VoidFilter();

	/**
	 * The width of the window layer in pixels.
	 *
	 * @property width
	 * @type Number
	 */
	// Object.defineProperty(WindowLayer.prototype, 'width', {
	// 	get: function () {
	// 		return this._width;
	// 	},
	// 	set: function (value) {
	// 		this._width = value;
	// 	},
	// 	configurable: true
	// });

	/**
	 * The height of the window layer in pixels.
	 *
	 * @property height
	 * @type Number
	 */
	// Object.defineProperty(WindowLayer.prototype, 'height', {
	// 	get: function () {
	// 		return this._height;
	// 	},
	// 	set: function (value) {
	// 		this._height = value;
	// 	},
	// 	configurable: true
	// });

	/**
	 * Sets the x, y, width, and height all at once.
	 *
	 * @method move
	 * @param {Number} x The x coordinate of the window layer
	 * @param {Number} y The y coordinate of the window layer
	 * @param {Number} width The width of the window layer
	 * @param {Number} height The height of the window layer
	 */
	move(x: number, y: number, width: number, height: number) {
		this.x = x;
		this.y = y;
		this.width = width;
		this.height = height;

		this.modified();
	}

	// NOTE: 親の Container で定義
	/**
	 * Updates the window layer for each frame.
	 *
	 * @method update
	 */
	// update() {
	// 	this.children.forEach(function (child) {
	// 		if (child.update) {
	// 			child.update();
	// 		}
	// 	});
	// }

	/**
	 * @method renderCanvas
	 * @param {Object} renderer
	 * @private
	 */
	renderCanvas(renderer: g.Renderer) {
		if (!this.visible || this.width <= 0 || this.height <= 0) return;
		if (this._tempCanvas && (this._tempCanvas.width !== this.width || this._tempCanvas.height !== this.height)) {
			this._tempCanvas.destroy();
			this._tempCanvas = null;
		}
		if (!this._tempCanvas) this._tempCanvas = g.game.resourceFactory.createSurface(this.width, this.height);
		const temporary = this._tempCanvas.renderer();
		temporary.begin();
		try {
			temporary.clear();
			for (const child of this.children) {
				const window = child as Window;
				if (window._isWindow && window.visible && window.openness > 0) {
					this._canvasClearWindowRect(temporary, window);
					window.pixiEntity.render(temporary);
				}
			}
		} finally {
			temporary.end();
		}
		// The caller already began the primary renderer. Beginning it here clears
		// the map that was just drawn. Its transform already contains the layer offset.
		renderer.save();
		try {
			renderer.setCompositeOperation("source-over");
			renderer.drawImage(this._tempCanvas, 0, 0, this.width, this.height, 0, 0);
		} finally {
			renderer.restore();
		}
		for (const child of this.children) if (!(child as Window)._isWindow) child.pixiEntity.render(renderer);
	}

	/**
	 * @method _canvasClearWindowRect
	 * @param {Object} renderSession
	 * @param {Window} window
	 * @private
	 */
	_canvasClearWindowRect(renderer: g.Renderer, window: Window) {
		renderer.save();
		try {
			renderer.setCompositeOperation("destination-out");
			renderer.setOpacity(1);
			renderer.fillRect(
				window.x,
				window.y + (window.height / 2) * (1 - window.openness / 255),
				window.width,
				(window.height * window.openness) / 255,
				"black",
			);
		} finally {
			renderer.restore();
		}
	}

	/**
	 * @method _renderWebGL
	 * @param {Object} renderSession
	 * @private
	 */
	// renderWebGL(renderer) {
	// 	if (!this.visible || !this.renderable) {
	// 		return;
	// 	}

	// 	if (this.children.length == 0) {
	// 		return;
	// 	}

	// 	renderer.flush();
	// 	this.filterArea.copy(this);
	// 	renderer.filterManager.pushFilter(this, this.filters);
	// 	renderer.currentRenderer.start();

	// 	var shift = new PIXI.Point();
	// 	var rt = renderer._activeRenderTarget;
	// 	var projectionMatrix = rt.projectionMatrix;
	// 	shift.x = Math.round((projectionMatrix.tx + 1) / 2 * rt.sourceFrame.width);
	// 	shift.y = Math.round((projectionMatrix.ty + 1) / 2 * rt.sourceFrame.height);

	// 	for (var i = 0; i < this.children.length; i++) {
	// 		var child = this.children[i];
	// 		if (child._isWindow && child.visible && child.openness > 0) {
	// 			this._maskWindow(child, shift);
	// 			renderer.maskManager.pushScissorMask(this, this._windowMask);
	// 			renderer.clear();
	// 			renderer.maskManager.popScissorMask();
	// 			renderer.currentRenderer.start();
	// 			child.renderWebGL(renderer);
	// 			renderer.currentRenderer.flush();
	// 		}
	// 	}

	// 	renderer.flush();
	// 	renderer.filterManager.popFilter();
	// 	renderer.maskManager.popScissorMask();

	// 	for (var j = 0; j < this.children.length; j++) {
	// 		if (!this.children[j]._isWindow) {
	// 			this.children[j].renderWebGL(renderer);
	// 		}
	// 	}
	// }

	renderSelf(renderer: g.Renderer, _camera?: g.Camera): boolean {
		this.renderCanvas(renderer);
		return false;
	}

	_maskWindow(_window: any, _shift: number) {
		// this._windowMask._currentBounds = null;
		// this._windowMask.boundsDirty = true;
		// var rect = this._windowRect;
		// rect.x = this.x + shift.x + window.x;
		// rect.y = this.x + shift.y + window.y + window.height / 2 * (1 - window._openness / 255);
		// rect.width = window.width;
		// rect.height = window.height * window._openness / 255;
	}
}
