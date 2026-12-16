const assert = require("node:assert/strict");
class Trigger {
	constructor() {
		this.handlers = [];
	}
	add(fn, owner) {
		this.handlers.push({ fn, owner });
	}
	addOnce(fn, owner) {
		this.add(fn, owner);
	}
	contains(fn) {
		return this.handlers.some(h => h.fn === fn);
	}
	remove() {}
	fire(arg) {
		for (const h of this.handlers.slice()) h.fn.call(h.owner, arg);
	}
}
const renderer = new Proxy(
	{
		context: { clearRect() {}, fillRect() {} },
		getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255) })
	},
	{ get: (o, k) => o[k] || (() => {}) }
);
class Surface {
	constructor(width, height) {
		this.width = width;
		this.height = height;
	}
	renderer() {
		return renderer;
	}
	destroy() {
		this._destroyed = true;
	}
	destroyed() {
		return !!this._destroyed;
	}
}
class Entity {
	constructor(p = {}) {
		Object.assign(
			this,
			{ x: 0, y: 0, width: 0, height: 0, scaleX: 1, scaleY: 1, angle: 0, opacity: 1, children: [], hidden: false },
			p
		);
		for (const name of ["onUpdate", "onPointDown", "onPointMove", "onPointUp"]) this[name] = new Trigger();
	}
	append(e) {
		if (e.parent) e.parent.remove(e);
		this.children.push(e);
		e.parent = this;
	}
	insertBefore(e, target) {
		this.append(e);
	}
	remove(e) {
		if (!e) {
			if (this.parent) this.parent.remove(this);
			return;
		}
		this.children.splice(this.children.indexOf(e), 1);
		e.parent = null;
	}
	modified() {}
	show() {
		this.hidden = false;
	}
	hide() {
		this.hidden = true;
	}
	visible() {
		return !this.hidden;
	}
	destroy() {
		this._destroyed = true;
	}
	destroyed() {
		return !!this._destroyed;
	}
	invalidate() {}
}
class Scene extends Entity {
	constructor(p) {
		super(p);
		this.assets = {};
		for (const name of ["onLoad", "onAssetLoad", "onMessage", "onOperation", "onPointDownCapture", "onPointMoveCapture", "onPointUpCapture"])
			this[name] = new Trigger();
	}
}
class DynamicFont {
	constructor(p) {
		Object.assign(this, p);
	}
	glyphForCharacter() {
		return {
			width: this.size / 2,
			height: this.size,
			offsetX: 0,
			offsetY: 0,
			advanceWidth: this.size / 2,
			surface: new Surface(this.size, this.size),
			isSurfaceValid: true
		};
	}
	measureText(t) {
		return { width: (t.length * this.size) / 2 };
	}
}
const random = { generate: () => 0.25 };
const initialScene = new Scene({});
global.g = {
	Trigger,
	Pane: Entity,
	AssetHolder: Entity,
	E: Entity,
	Scene,
	DynamicFont,
	Sprite: Entity,
	FilledRect: Entity,
	Surface,
	OperationPlugin: class {},
	Util: {
		charCodeAt: (text, index) => text.codePointAt(index),
		createMatrix: () => ({
			multiply() {},
			multiplyInverseForPoint(p) {
				return p;
			},
			update() {}
		}),
		asSurface: a => a.asSurface()
	},
	game: {
		vars: { random },
		random,
		width: 816,
		height: 624,
		fps: 60,
		age: 0,
		assets: {},
		scene: () => initialScene,
		resourceFactory: { createSurface: (w, h) => new Surface(w, h) },
		operationPluginManager: { plugins: { 100: { getLatestHoveredPoint: () => null } }, start() {} },
		_assetManager: {
			resolvePatternsToAssetIds: p => p,
			requestAssets(ids, holder) {
				for (const id of ids) holder._onAssetLoad({ id, width: 576, height: 576, asSurface: () => new Surface(576, 576) });
			}
		},
		audio: { music: { volume: 1 }, sound: { volume: 1 } },
		pushScene() {},
		popScene() {},
		replaceScene() {},
		_moduleManager: { _require() {} }
	}
};
const runtime = require("../src/tkool/index.ts");
// Some renderers expose _getImageData() but throw when called (WebGL).
// Verify the real colour path, the unsupported path, and error propagation.
const pixelBitmap = new runtime.Bitmap(4, 4);
let pixelReads = 0;
let rendererEnds = 0;
let rendererBegins = 0;
const pixelRenderer = {
	begin() { rendererBegins++; },
	end() {
		rendererEnds++;
	},
	_getImageData() {
		return { data: new Uint8ClampedArray([18, 52, 86, 255]) };
	}
};
pixelBitmap.surface.renderer = () => pixelRenderer;
assert.equal(pixelBitmap.getPixel(0, 0), "#123456");
assert.equal(rendererEnds, 1);
const unsupportedRenderer = {
	begin() { rendererBegins++; },
	end() {
		rendererEnds++;
	},
	_getImageData() {
		pixelReads++;
		throw new Error("WebGLRenderer#_getImageData() is not implemented");
	}
};
pixelBitmap.surface.renderer = () => unsupportedRenderer;
assert.equal(pixelBitmap.getPixel(0, 0), "#ffffff");
assert.equal(pixelBitmap.getPixel(1, 1), "#ffffff");
pixelBitmap.adjustTone(10, 20, 30);
pixelBitmap.rotateHue(60);
runtime.ColorManager._windowskin = pixelBitmap;
assert.equal(runtime.ColorManager.textColor(0), "#ffffff");
assert.equal(pixelReads, 1, "Do not repeatedly call an unsupported renderer method");
assert.equal(rendererEnds, rendererBegins, "Every begun pixel read must end, including unsupported reads");
pixelBitmap.surface.renderer = () => ({
	begin() { rendererBegins++; },
	end() {
		rendererEnds++;
	},
	_getImageData() {
		throw new Error("Pixel read failed");
	}
});
assert.throws(() => pixelBitmap.getPixel(0, 0), /Pixel read failed/);
assert.equal(rendererEnds, rendererBegins);
pixelBitmap.surface.renderer = () => ({
	begin() { rendererBegins++; },
	end() {},
	_getImageData() {
		return null;
	}
});
assert.equal(pixelBitmap.getPixel(0, 0), "#ffffff");
const { Graphics, DataManager, PluginManager, Game_Interpreter, Game_Temp, Rectangle, Window_Base, ColorManager } = runtime;
Graphics.initialize(816, 624, "canvas");
runtime.SceneManager.initInput();
const dataSystem = {
	boat: { startMapId: 0, startX: 0, startY: 0, characterName: "", characterIndex: 0, bgm: { name: "" } },
	ship: { startMapId: 0, startX: 0, startY: 0, characterName: "", characterIndex: 0, bgm: { name: "" } },
	airship: { startMapId: 0, startX: 0, startY: 0, characterName: "", characterIndex: 0, bgm: { name: "" } },
	itemCategories: [true, true, true, true],
	gameTitle: "MZ test",
	versionId: 1,
	locale: "ja",
	currencyUnit: "G",
	startMapId: 1,
	startX: 2,
	startY: 3,
	partyMembers: [1],
	variables: Array(20).fill(""),
	switches: Array(20).fill(""),
	elements: [],
	skillTypes: [],
	weaponTypes: [],
	armorTypes: [],
	equipTypes: [],
	terms: { basic: [], params: [], commands: [], messages: {} },
	advanced: {
		gameId: 1,
		screenWidth: 816,
		screenHeight: 624,
		uiAreaWidth: 816,
		uiAreaHeight: 624,
		fontSize: 26,
		mainFontFilename: "",
		numberFontFilename: "",
		fallbackFonts: "sans-serif",
		windowOpacity: 192
	},
	windowTone: [0, 0, 0, 0],
	optAutosave: true,
	optSideView: false,
	optDisplayTp: true,
	battleSystem: 0,
	tileSize: 48,
	sounds: Array.from({ length: 24 }, () => ({ name: "", volume: 0, pitch: 100, pan: 0 })),
	menuCommands: Array(6).fill(true),
	titleCommandWindow: { offsetX: 0, offsetY: 0, background: 0 },
	title1Name: "",
	title2Name: "",
	titleBgm: { name: "" },
	battleBgm: { name: "" },
	battleback1Name: "",
	battleback2Name: "",
	optDrawTitle: true
};
runtime.set$dataSystemFactory(() => dataSystem);
for (const key of ["Actors", "Classes", "Skills", "Items", "Weapons", "Armors", "Enemies", "Troops", "States", "Animations", "Tilesets"])
	runtime["set$data" + key + "Factory"](() => [null]);
runtime.set$dataCommonEventsFactory(() => [
	null,
	{ id: 1, list: [{ code: 0, parameters: [], indent: 0 }] },
	{ id: 2, list: [{ code: 0, parameters: [], indent: 0 }] }
]);
runtime.set$dataMap({
	width: 10,
	height: 10,
	scrollType: 0,
	data: [],
	events: [],
	tilesetId: 1,
	displayName: "test",
	parallaxName: "",
	parallaxLoopX: false,
	parallaxLoopY: false,
	parallaxSx: 0,
	parallaxSy: 0,
	encounterList: [],
	encounterStep: 30,
	note: "",
	meta: {}
});
runtime.set$dataActorsFactory(() => [
	null,
	{
		id: 1,
		name: "Actor",
		nickname: "",
		classId: 1,
		initialLevel: 1,
		maxLevel: 99,
		characterName: "",
		characterIndex: 0,
		faceName: "",
		faceIndex: 0,
		battlerName: "",
		equips: [0, 0, 0, 0, 0],
		traits: [],
		profile: ""
	}
]);
runtime.set$dataClassesFactory(() => [
	null,
	{
		id: 1,
		name: "Class",
		expParams: [30, 20, 30, 30],
		params: Array.from({ length: 8 }, (_, i) => Array(100).fill(i === 0 ? 100 : i === 1 ? 50 : 10)),
		learnings: [],
		traits: []
	}
]);
DataManager.setupNewGame();
assert.equal(runtime.$gamePlayer.newMapId(), 1);
const temp = new Game_Temp();
temp.reserveCommonEvent(1);
temp.reserveCommonEvent(2);
assert.equal(temp.retrieveCommonEvent().id, 1);
assert.equal(temp.retrieveCommonEvent().id, 2);
assert.equal(temp.isCommonEventReserved(), false);
const interpreter = new Game_Interpreter();
let observed;
PluginManager.registerCommand("Example", "Run", function (args) {
	observed = { self: this, args };
});
interpreter.setup(
	[
		{ code: 357, indent: 0, parameters: ["Example", "Run", "Run", { value: "MZ" }] },
		{ code: 0, indent: 0, parameters: [] }
	],
	0
);
interpreter.update();
assert.equal(observed.self, interpreter);
assert.equal(observed.args.value, "MZ");
interpreter.setup(
	[
		{ code: 122, indent: 0, parameters: [1, 1, 0, 0, 42] },
		{ code: 0, indent: 0, parameters: [] }
	],
	0
);
interpreter.update();
assert.equal(runtime.$gameVariables.value(1), 42);
ColorManager.loadWindowskin();
const window = new Window_Base(new Rectangle(0, 0, 360, 180));
assert.equal(window.innerWidth, 336);
assert.ok(window.contentsBack);
window.drawTextEx("MZ \\C[1]test", 0, 0, 300);
for (const name of [
	"Scene_Title",
	"Scene_Menu",
	"Scene_Item",
	"Scene_Skill",
	"Scene_Equip",
	"Scene_Status",
	"Scene_Options",
	"Scene_Save",
	"Scene_Load",
	"Scene_GameEnd",
	"Scene_Message"
]) {
	const scene = new runtime[name]();
	scene.create();
	scene.update();
	console.log("scene:", name);
}

// MZ command defaults must keep commands without an explicit enabled flag usable.
const defaultCommand = new runtime.Window_Command(new runtime.Rectangle(0, 0, 240, 180));
const clickableChild = new runtime.Sprite();
defaultCommand.addChild(clickableChild);
assert.equal(clickableChild.worldVisible, true);
defaultCommand.visible = false;
assert.equal(clickableChild.worldVisible, false);
defaultCommand.visible = true;
clickableChild.visible = false;
assert.equal(clickableChild.worldVisible, false);
clickableChild.visible = true;
assert.equal(clickableChild.worldVisible, true);
defaultCommand.clearCommandList();
defaultCommand.addCommand("default", "default");
defaultCommand.addCommand("disabled", "disabled", false);
assert.equal(defaultCommand.isCommandEnabled(0), true);
assert.equal(defaultCommand._list[0].ext, null);
assert.equal(defaultCommand.isCommandEnabled(1), false);

runtime.set$dataTilesetsFactory(() => [null, { id: 1, mode: 1, tilesetNames: Array(9).fill(""), flags: Array(8192).fill(0) }]);
runtime.set$dataTroopsFactory(() => [null, { id: 1, name: "test", members: [], pages: [] }]);
DataManager.setupNewGame();
const mapScene = new runtime.Scene_Map();
mapScene.create();
mapScene.assetLoadHandler();
mapScene.update();
runtime.SceneManager._scene = mapScene;
console.log("scene: Scene_Map");
runtime.BattleManager.setup(1, true, false);
const battleScene = new runtime.Scene_Battle();
battleScene.create();
battleScene.update();
console.log("scene: Scene_Battle");
require("../src/tkool/plugins/DTextPicture.ts");
require("../src/tkool/plugins/PictureCallCommon.ts");
PluginManager.setParameters("Community_Basic", { screenWidth: "960", screenHeight: "720" });
require("../src/tkool/plugins/Community_Basic.ts");
DataManager.setupNewGame();
const pluginInterpreter = new Game_Interpreter();
PluginManager.callCommand(pluginInterpreter, "DTextPicture", "D_TEXT_SETTING", { setting: "ALIGN", value: "CENTER" });
assert.equal(runtime.$gameScreen.dTextAlign, 1);
PluginManager.callCommand(pluginInterpreter, "DTextPicture", "D_TEXT", { text: "MZ text", fontSize: "28" });
runtime.$gameScreen.showPicture(1, "", 0, 10, 20, 100, 100, 255, 0);
const pictureSprite = new runtime.Sprite_Picture(1);
pictureSprite.update();
assert.ok(pictureSprite.bitmap.width > 0);
PluginManager.callCommand(pluginInterpreter, "PictureCallCommon", "P_CALL_CE", {
	pictureId: "1",
	commonEventId: "1",
	trigger: "1",
	transparent: "false"
});
assert.equal(runtime.$gameScreen.getPictureCid(1)[1], 1);

assert.equal(runtime.ConfigManager.readFlag({}, "touchUI", true), true);
runtime.Input.clear();
runtime.Input.virtualClick("ok");
runtime.SceneManager.updateInputData();
assert.equal(runtime.Input.isTriggered("ok"), true);
runtime.SceneManager.updateInputData();
assert.equal(runtime.Input.isTriggered("ok"), false);
new runtime.Scene_Boot().resizeScreen();
assert.equal(Graphics.width, 960);
assert.equal(Graphics.boxWidth, 952);
runtime.$gameVariables.setValue(1, 99);
DataManager.saveGame(1)
	.then(() => {
		runtime.$gameVariables.setValue(1, 123);
		return DataManager.loadGame(1);
	})
	.then(() => {
		assert.equal(runtime.$gameVariables.value(1), 99);
		assert.ok(runtime.$gameParty.leader() instanceof runtime.Game_Actor);
		console.log("MZ runtime regression tests passed");
	})
	.catch(error => {
		console.error(error);
		process.exitCode = 1;
	});
