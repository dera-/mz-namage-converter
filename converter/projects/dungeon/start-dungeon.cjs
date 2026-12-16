const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

module.exports = async function startDungeon(runner, runtime, root) {
 const manager = runtime.SceneManager;
 await runner.advanceUntil(() => manager._scene?.constructor.name === 'Scene_Rogue' && manager._sceneStarted && !!manager._scene.run, 30000);
 const run = manager._scene.run;
 const settings = path.join(root, 'text/RogueSettings.json');
 if (fs.existsSync(settings)) {
  const expected = JSON.parse(fs.readFileSync(settings, 'utf8'));
  const scope = runtime.PluginManager.createScriptScope(runtime);
  assert.deepEqual(scope.$dataRogueSettings?.debugNoTimeLimit, expected.debugNoTimeLimit, 'Plugin must see the loaded settings');
  assert.equal(run.debugNoTimeLimit, expected.debugNoTimeLimit === true);
 }
 if (run.debugNoTimeLimit) {
  const intro = run.introLeft;
  for (let i = 0; i < 60; i++) await runner.step();
  assert.equal(run.introLeft, intro);
  assert.equal(run.start(), true);
  const remaining = run.remaining;
  for (let i = 0; i < 60; i++) await runner.step();
  assert.equal(run.remaining, remaining);
  console.log('Debug mode: intro and exploration timers stayed paused.');
 } else {
  await runner.advanceUntil(() => run.phase === 'playing', 30000);
 }
};
