require('./run-mz-tests.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require('typescript');
const {SceneManager,Graphics}=require('../src/tkool/index.ts');
const {StartupScreen:realScreen}=require('../src/tkool/StartupScreen.ts');
const code=ts.transpileModule(fs.readFileSync('src/tkool/StartupScreen.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2018}}).outputText;
const trigger=()=>({handlers:[],add(f){this.handlers.push(f);},fire(v){this.handlers.forEach(f=>f(v));}});
class Entity{constructor(){this.onUpdate=trigger();this.dead=false;this.dirty=0;}modified(){this.dirty++;}destroy(){this.dead=true;}destroyed(){return this.dead;}}
const moduleObject={exports:{}};
vm.runInNewContext(code,{exports:moduleObject.exports,g:{game:{width:816,height:624},E:Entity}});
const Screen=moduleObject.exports.StartupScreen;
const scene=()=>({onStateChange:trigger(),children:[],append(e){this.children=this.children.filter(v=>v!==e);this.children.push(e);}});
const bootstrap=scene(),boot=scene();Screen.begin(bootstrap);assert.equal(Screen.active,true);
const cover=bootstrap.children[0],draws=[];cover.renderSelf({fillRect(...args){draws.push(args);}});
assert.deepEqual(draws[0].slice(0,4),[0,0,816,624]);assert.equal(draws[0][4],'#333333');cover.onUpdate.fire();assert.equal(cover.dirty,1);
Screen.show(boot);const gameEntity={};boot.children.push(gameEntity);Screen.show(boot);assert.equal(typeof boot.children.at(-1).renderSelf,"function");assert.equal(boot.children.length,2);
Screen.finish();assert.equal(Screen.active,false);assert.equal(cover.dead,true);Screen.show(scene());
// Release only after a non-boot scene has started without another transition.
class Boot{} class Game{}
const saved={show:realScreen.show,finish:realScreen.finish,render:Graphics.render,loading:SceneManager.onSceneLoading};
let finishes=0,covers=0;realScreen.show=()=>covers++;realScreen.finish=()=>{finishes++;realScreen.active=false;};Graphics.render=()=>{};SceneManager.onSceneLoading=()=>{};
try{
 realScreen.active=true;SceneManager._startupSceneClass=Boot;SceneManager._scene=new Boot();SceneManager._sceneStarted=true;SceneManager._nextScene=null;SceneManager.renderScene();assert.equal(finishes,0);
 SceneManager._scene=new Game();SceneManager._sceneStarted=false;SceneManager.renderScene();assert.equal(finishes,0);
 SceneManager._sceneStarted=true;SceneManager._nextScene={};SceneManager.renderScene();assert.equal(finishes,0);
 SceneManager._nextScene=null;SceneManager.renderScene();assert.equal(finishes,1);assert.equal(covers,3);
}finally{Object.assign(realScreen,{show:saved.show,finish:saved.finish,active:false});Graphics.render=saved.render;SceneManager.onSceneLoading=saved.loading;}
console.log('Startup cover: full-screen redraw, front ordering, bootstrap/boot/readiness/transition gating and release passed.');

