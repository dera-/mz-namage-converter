import { Bitmap } from "./Bitmap";
import { Sprite } from "./Sprite";

// The converted RogueHUD draws these independent layers from scratch. Never skip
// the plugin code: it also builds hit regions, tracks HP and schedules effects.
export function installRogueHudRendering(scene: any): void {
	const proto = scene?.prototype;
	if (!proto?.draw || !proto.drawDynamicFeedback || !proto.drawEnemySprites) return;
	const draw = proto.draw;
	proto.draw = function () {
		const layers = [this.hudSprite?.bitmap, this.partyOverlaySprite?.bitmap, this.feedbackSprite?.bitmap];
		if (!this.run?.battle) return draw.call(this);
		Bitmap.redrawHud(layers, () => draw.call(this));
	};
	const update = proto.update;
	proto.update = function () {
		if (!this.run?.battle || !this.enemies?.length) return update.call(this);
		Sprite.batchEnemyFlashes(
			this.enemies,
			() => update.call(this),
			() => !!this.run?.battle
		);
	};
}
