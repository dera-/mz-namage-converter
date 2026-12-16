require('../../../build/run-mz-tests.cjs');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {convertPlugin}=require('../../../skills/convert-tkoolmz-nicolive/scripts/convert-plugins.cjs');
const runtime=require('../../../src/tkool/index.ts');
const input=path.resolve('samples/cheat-skill-dungeon/js/plugins');
const names=['RogueContent','RogueRunCore','RogueEnhancements','RogueRevision5','RogueInput','RogueHUD'];
const sources=Object.fromEntries(names.map(name=>[name,fs.readFileSync(path.join(input,name+'.js'),'utf8')]));
const generated=Object.fromEntries(names.map(name=>[name,convertPlugin(sources[name],name,path.resolve('.')).code]));
for(const browser of [false,true]) {
 runtime.PluginManager._scriptScope=undefined;
 const loaded=new Map();
 function load(name){
  if(loaded.has(name))return loaded.get(name).exports;
  const module={exports:{}};loaded.set(name,module);
  const context={module,exports:module.exports,g,require:request=>request==='../'?runtime:load(path.basename(request,'.js'))};
  if(browser)context.document={};
  vm.runInNewContext('"use strict";\n'+generated[name],context,{filename:name+'.js'});
  return module.exports;
 }
 for(const name of names)load(name);
 const scope=runtime.PluginManager.createScriptScope(runtime);
 assert.equal(typeof scope.Rogue.Run,'function');assert.ok(scope.Rogue.content);
 assert.equal(typeof scope.Scene_Rogue,'function');
 assert.ok(scope.Rogue.Run.prototype.notify);
 console.log(`Actual dungeon plugins loaded across isolated ${browser?'browser':'headless'} contexts.`);
}
