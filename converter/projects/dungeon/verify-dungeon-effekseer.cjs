const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict');
const globalModules=process.platform==='win32'?path.join(process.env.APPDATA,'npm/node_modules'):path.resolve(path.dirname(process.execPath),'../lib/node_modules');
const {RunnerV3,AMFlowClientManager}=require(path.join(globalModules,'@akashic/akashic-cli/node_modules/@akashic/akashic-cli-serve/node_modules/@akashic/headless-driver'));
const root=path.resolve(process.argv[2]||'dist/output_dungeon_converter'),base=url.pathToFileURL(root+path.sep).href;
const manager=new AMFlowClientManager(),id='effekseer-api-check',flow=manager.createAMFlow(id),token=manager.createPlayToken(id,{writeTick:true,readTick:true,subscribeTick:true,sendEvent:true,subscribeEvent:true,maxEventPriority:3,writeStorage:true,readStorage:true});
const runner=new RunnerV3({contentUrl:base,assetBaseUrl:base,configurationUrl:base+'game.json',playId:id,playToken:token,runnerId:id,amflow:flow,executionMode:'active',trusted:false,loopMode:'realtime',renderingMode:'none',gameArgs:{},loadFileHandler:(location,encoding,callback)=>fs.readFile(location.startsWith('file:')?url.fileURLToPath(location):location,encoding==='utf8'?'utf8':undefined,callback)});
const errors=[];runner.errorTrigger.add(e=>errors.push(String(e.stack||e)));
(async()=>{try{
 const game=await runner.start({paused:true});await runner.advanceUntil(()=>!!game.assets.index,30000);
 const r=game._moduleManager._require('./script/tkool/index.js');
 const battleReplay=process.argv.includes('--battle-replay');
 if(battleReplay)game.random.generate=()=>0.123456;
 r.SceneManager.catchException=function(e){throw e;};
 await require('./start-dungeon.cjs')(runner,r,root);
 const scene=r.SceneManager._scene;assert.ok(r.Graphics.effekseer);if(game.assets.baked_effects){
  assert.ok(r.EffectManager.baked.size>0);
  assert.equal(game.assets.effekseer_wasm,undefined);
  assert.equal(r.EffectManager._contexts.size,0);
 }else assert.ok(r.EffectManager._preloads.size>0);assert.equal(r.EffectManager.isReady(),true);
 if (r.Graphics.width > game.width || r.Graphics.height > game.height) {
  assert.equal(scene.snapshotRoot.scaleX,game.width/r.Graphics.width);
  assert.equal(scene.snapshotRoot.scaleY,game.height/r.Graphics.height);
  assert.equal(scene.touchEntity.width,game.width);
  assert.equal(scene.touchEntity.height,game.height);
  assert.equal(r.Graphics.pageToCanvasX(game.width/2),r.Graphics.width/2);
  assert.equal(r.Graphics.pageToCanvasY(game.height/2),r.Graphics.height/2);
 }
 if(battleReplay){
  await require('./dungeon-battle-replay.cjs')(scene,runner,errors);
  return;
 }
 const preloadedContexts=r.EffectManager._contexts.size,name=r.$dataAnimations.find(a=>a?.effectName).effectName;
 if(game.assets.baked_effects){
  for(const data of r.$dataAnimations.filter(a=>a?.effectName)){
   const clip=r.EffectManager.baked.get(data.effectName);
   assert.ok(clip && clip.frames.some(Boolean),data.effectName);
   let draws=0,transform;
   const renderer={save(){},restore(){},setTransform(t){transform=t;},drawImage(surface,x,y,w,h){
    assert.ok(surface && x>=0 && y>=0 && x+w<=surface.width && y+h<=surface.height);
    assert.equal(transform[4],game.width/2);assert.equal(transform[5],game.height/2);
    assert.ok(transform[0]<0 && transform[3]>0);draws++;
   }};
   const anim=new r.Sprite_Animation();
   anim.setup([scene.worldSprite],{...data,displayType:2,offsetX:0,offsetY:0,flashTimings:[],soundTimings:[]},true,0,null);
   for(let i=0;i<60;i++){anim.update();anim.renderSelf(renderer);}
   assert.ok(draws>0,data.effectName);assert.equal(anim.isPlaying(),false);anim.destroy();
  }
  assert.equal(r.EffectManager._contexts.size,0);
  console.log('Baked playback checked',r.EffectManager.baked.size);
 }
 const factor=scene.layoutScale||1;
 assert.equal(scene.scale.x,factor);assert.equal(scene.scale.y,factor);
 if(factor!==1){
  assert.equal(scene.displayRoot.scaleX,factor);assert.equal(scene.displayRoot.scaleY,factor);
  assert.equal(scene.hudSprite.bitmap.width*factor,r.Graphics.width);
  assert.equal(scene.hudSprite.bitmap.height*factor,r.Graphics.height);
  assert.equal(scene.touchEntity.parent,scene.scene);
 }
 scene.playStandardEffect(name,r.Graphics.width/(2*factor),r.Graphics.height/(2*factor),scene.worldSprite,55);assert.equal(scene.lastStandardEffect,name);assert.ok(scene.standardEffects.length);
 assert.equal(r.EffectManager._contexts.size,preloadedContexts);
 const sprite=scene.standardEffects[0].sprite;
 assert.equal(sprite._hasPlayback,true);
 // RogueHUD starts playback immediately. NullContext has no live particles.
 if(sprite._effectContext)assert.equal(sprite._effect,r.EffectManager._preloads.get(name).effect);
 else assert.equal(r.EffectManager._activePlaybacks.size,0);
 for(let i=0;i<5;i++)await runner.step();assert.equal(scene.standardEffects[0].sprite._started,true);assert.equal(scene.standardEffects[0].sprite.targetPosition().x,r.Graphics.width/2);
 for(let i=0;i<180&&scene.standardEffects.length;i++)await runner.step();assert.equal(scene.standardEffects.length,0);assert.equal(r.EffectManager._activePlaybacks.size,0);assert.ok(r.EffectManager._idlePlaybacks.length<=4);assert.equal(r.SceneManager._stopped,false);assert.deepEqual(errors,[]);
 console.log('Actual dungeon: preload, readiness, Graphics.effekseer capability, playback, animation cleanup and headless gameplay passed.');
}finally{runner.stop();manager.deleteAMFlowStore(id);}})().catch(e=>{console.error(e);process.exitCode=1;});

