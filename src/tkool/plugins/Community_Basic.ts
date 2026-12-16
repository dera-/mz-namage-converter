import { Graphics, PluginManager, Scene_Boot } from "../index";

/* :
 * @target MZ
 * @plugindesc Akashic向けの基本設定。0はプロジェクトの画面サイズを使用します。
 * @param screenWidth
 * @type number
 * @default 0
 * @param screenHeight
 * @type number
 * @default 0
 * @param uiAreaWidth
 * @type number
 * @default 0
 * @param uiAreaHeight
 * @type number
 * @default 0
 * @help MZのシステム設定を基本に、画面サイズとUI領域を上書きします。
 */
(() => {
	const parameters = PluginManager.parameters("Community_Basic");
	const resizeScreen = Scene_Boot.prototype.resizeScreen;
	Scene_Boot.prototype.resizeScreen = function () {
		resizeScreen.call(this);
		const width = Number(parameters.screenWidth || 0);
		const height = Number(parameters.screenHeight || 0);
		if (width > 0 || height > 0) Graphics.resize(width > 0 ? width : Graphics.width, height > 0 ? height : Graphics.height);
		const uiWidth = Number(parameters.uiAreaWidth || 0);
		const uiHeight = Number(parameters.uiAreaHeight || 0);
		if (uiWidth > 0 || width > 0) Graphics.boxWidth = (uiWidth || width) - 8;
		if (uiHeight > 0 || height > 0) Graphics.boxHeight = (uiHeight || height) - 8;
	};
})();
