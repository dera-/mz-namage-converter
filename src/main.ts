import type { GameMainParameterObject } from "./parameterObject";
import * as mz from "./tkool";

export function main(param: GameMainParameterObject): void {
	if (param.sessionParameter.totalTimeLimit) {
		g.game.vars.totalTimeLimit = param.sessionParameter.totalTimeLimit;
	}
	g.game.vars.random = param.random ?? g.game.random;

	const plugins = (g.game.assets.Plugins as g.TextAsset) || undefined;
	if (plugins) {
		mz.PluginManager.setup(JSON.parse(plugins.data));
	}
	mz.EffectManager.initialize(() => {
		mz.SceneManager.run(mz.Scene_Boot);
		mz.SceneManager.update();
	});
}
