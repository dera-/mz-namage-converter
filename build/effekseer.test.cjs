require('./run-mz-tests.cjs');
const assert=require('assert/strict');
const runtime=require('../src/tkool/index.ts');
const ea=require('@akashic-extension/effekseer-for-akashic-engine');
let updates=0,draws=0,released=0,stopped=0;
const handle={exists:true,stop(){this.exists=false;},setLocation(){},setRotation(){},setScale(){},setSpeed(){},setRandomSeed(){}};
const effect={isLoaded:true};
const context={loadEffectBinaryAsset(asset,scale){assert.equal(asset.id,'effect');assert.equal(scale,1);return effect;},play(){return handle;},update(){updates++;if(updates>5)handle.exists=false;},stopAll(){stopped++;},releaseEffect(){released++;},setProjectionOrthographic(){},setCameraLookAt(){}};
const create=ea.utils.createEffekseerContext,render=ea.utils.renderEffekseer,release=ea.releaseContext;
ea.utils.createEffekseerContext=()=>context;ea.utils.renderEffekseer=()=>draws++;ea.releaseContext=()=>{};
const scene=g.game.scene();scene.onStateChange??=new g.Trigger();scene.asset??={};const getBinary=scene.asset.getBinary;scene.asset.getBinary=()=>({id:'effect'});g.game.renderers=[{_shared:{}}];
try{
 runtime.EffectManager._ready=true;
 const target=new runtime.Sprite();target.x=300;target.y=200;
 const animation=new runtime.Sprite_Animation();
 animation.setup([target],{effectName:'SlashPhysical',soundTimings:[],flashTimings:[],rotation:{x:0,y:0,z:0},scale:100,speed:100,offsetX:0,offsetY:0,displayType:0},false,0,null);
 animation.update();animation.renderSelf(g.game.renderers[0]);assert.equal(draws,1);
 for(let i=1;i<59;i++)animation.update();
 assert.equal(animation.isPlaying(),true);
 assert.equal(updates,6,'stop native work once particles expire');
 assert.equal(runtime.EffectManager._activePlaybacks.size,0);
 animation.update();
 assert.equal(animation.isPlaying(),false);
 animation.destroy();assert.equal(released,0);assert.equal(stopped,1);assert.equal(runtime.EffectManager._idlePlaybacks.length,1);
 // Hold a visual handle open for a full second and compare the two update rates.
 const originalSe=runtime.AudioManager.playSe;
 for(const fps of [60,30]){
  const steps=[],sounds=[],flashes=[];
  handle.exists=true;
  context.update=delta=>steps.push(delta);
  runtime.EffectManager.effectFps=fps;
  const visual=new runtime.Sprite_Animation();
  runtime.AudioManager.playSe=()=>sounds.push(visual._frameIndex);
  visual.setup([{setBlendColor:color=>flashes.push(color[3])}],
   {...animation._animation,displayType:2,durationFrames:60,soundTimings:[{frame:3,se:{}}],flashTimings:[{frame:1,duration:7,color:[255,255,255,140]}]},false,0,null);
  draws=0;
  for(let i=0;i<60;i++){
   runtime.Graphics.frameCount=i;
   runtime.EffectManager.deferRedraw=false;
   visual.update();
   if(!runtime.EffectManager.deferRedraw)visual.renderSelf(g.game.renderers[0]);
   assert.equal(visual.isPlaying(),i<59);
  }
  assert.equal(steps.length,fps===30?31:60);
  assert.equal(draws,steps.length);
  assert.equal(steps.reduce((a,b)=>a+b),60);
  assert.deepEqual(sounds,[3]);
  assert.equal(flashes[0],120);
  assert.equal(flashes.at(-1),0);
  assert.equal(flashes.length,fps===30?5:7);
  visual.destroy();
 }
 runtime.EffectManager.effectFps=60;
 runtime.AudioManager.playSe=originalSe;
 runtime.EffectManager.release(context,effect);assert.equal(released,1,'release must be idempotent');
 let preloadLoads=0,preloadReleases=0;const preloadContexts=[];
 ea.utils.createEffekseerContext=()=>{const c={effects:new Set(),loadEffectBinaryAsset(asset,scale,onLoad,onError){preloadLoads++;this.onError=onError;const e={isLoaded:false};this.effects.add(e);return e;},stopAll(){},releaseEffect(e){assert.ok(this.effects.delete(e));preloadReleases++;}};preloadContexts.push(c);return c;};
 const preload=runtime.EffectManager.load('Aura');assert.equal(runtime.EffectManager.load('Aura'),preload);assert.equal(preloadLoads,1,'MZ preload should be cached');assert.equal(runtime.EffectManager.isReady(),false);
 preload.isLoaded=true;assert.equal(runtime.EffectManager.isReady(),true);assert.equal(runtime.Graphics.effekseer,preloadContexts[0]);
 const secondPreload=runtime.EffectManager.load('Fire');assert.equal(preloadContexts.length,1,'Preloads should share one native context');assert.equal(runtime.EffectManager.isReady(),false);secondPreload.isLoaded=true;
 const separate=runtime.EffectManager.createContext(),privateEffect=runtime.EffectManager.load('Aura',separate);assert.notEqual(privateEffect,preload,'Native effects must not be shared across contexts');privateEffect.isLoaded=true;
 const preloadOwner=runtime.EffectManager._destroyHandlers.get(preloadContexts[0]);preloadOwner.callback('before-destroyed');assert.equal(runtime.EffectManager._preloads.size,0,'Destroyed scene must not leave a stale preload');
 const again=runtime.EffectManager.load('Aura');assert.notEqual(again,preload);again.isLoaded=true;
 preloadContexts.at(-1).onError('decode failed','bad.efkefc');assert.throws(()=>runtime.EffectManager.isReady(),/resource load failed/);
 runtime.EffectManager.clear();assert.equal(runtime.EffectManager._preloads.size,0);assert.equal(preloadReleases,4);assert.equal(runtime.EffectManager.isReady(),true);assert.ok(runtime.Graphics.effekseer,'Clearing cached effects must keep the shared graphics context usable');
 runtime.EffectManager.release(runtime.EffectManager._preloadContext,null);
 const binary=scene.asset.getBinary;scene.asset.getBinary=()=>{throw Error('Missing effect asset');};assert.throws(()=>runtime.EffectManager.load('Missing'),/Missing effect asset/);scene.asset.getBinary=binary;assert.equal(runtime.EffectManager._contexts.get(runtime.EffectManager._preloadContext).size,0,'Failed preload must not leave a partial effect');assert.equal(runtime.EffectManager._preloads.size,0);runtime.EffectManager.release(runtime.EffectManager._preloadContext,null);
 ea.utils.createEffekseerContext=create;g.game.renderers=[];
 runtime.EffectManager._ready=false;assert.equal(runtime.EffectManager.load('Aura'),null,'MZ preload should be harmless when Effekseer is unavailable');runtime.EffectManager._ready=true;
 const nullPreload=runtime.EffectManager.load('Aura');assert.equal(nullPreload.isLoaded,true);assert.equal(runtime.EffectManager.isReady(),true);runtime.EffectManager.clear();runtime.EffectManager.release(runtime.EffectManager._preloadContext,null);
 const headless=new runtime.Sprite_Animation();headless.setup([target],{effectName:'SlashPhysical',soundTimings:[],flashTimings:[],rotation:{x:0,y:0,z:0},scale:100,speed:100,offsetX:0,offsetY:0,displayType:0},false,0,null);
 for(let i=0;i<59;i++)headless.update();assert.equal(headless.isPlaying(),true);headless.update();assert.equal(headless.isPlaying(),false);headless.destroy();
 console.log('Effekseer adapter checks passed: load/play/update/draw/end/release and matching headless duration.');
}finally{ea.utils.createEffekseerContext=create;ea.utils.renderEffekseer=render;ea.releaseContext=release;scene.asset.getBinary=getBinary;}

