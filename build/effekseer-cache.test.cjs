require('./run-mz-tests.cjs');
const assert=require('node:assert/strict'),r=require('../src/tkool/index.ts'),ea=require('@akashic-extension/effekseer-for-akashic-engine');
const create=ea.utils.createEffekseerContext,release=ea.releaseContext,scene=g.game.scene();scene.onStateChange??=new g.Trigger();scene.asset??={};const getBinary=scene.asset.getBinary;scene.asset.getBinary=()=>({});g.game.renderers=[{_shared:{}}];
let loads=0,releases=0;r.EffectManager._ready=true;
ea.utils.createEffekseerContext=()=>({loadEffectBinaryAsset(){loads++;return{isLoaded:true};},stopAll(){},releaseEffect(){},play(){return{};}});ea.releaseContext=()=>releases++;
try{
 const a=r.EffectManager.acquirePlayback('A');r.EffectManager.releasePlayback('A',a.context,a.effect);
 const reused=r.EffectManager.acquirePlayback('A');assert.equal(reused.context,a.context);assert.equal(reused.effect,a.effect);assert.equal(loads,1);
 const simultaneous=r.EffectManager.acquirePlayback('A');assert.notEqual(simultaneous.context,a.context);assert.equal(loads,2);
 r.EffectManager.releasePlayback('A',a.context,a.effect);r.EffectManager.releasePlayback('A',a.context,a.effect);assert.equal(r.EffectManager._idlePlaybacks.length,1);
 r.EffectManager.releasePlayback('A',simultaneous.context,simultaneous.effect);
 for(let i=0;i<7;i++){const p=r.EffectManager.acquirePlayback('B'+i);r.EffectManager.releasePlayback('B'+i,p.context,p.effect);assert.ok(r.EffectManager._idlePlaybacks.length<=4);}
 assert.ok(releases>=5);assert.equal(r.EffectManager._activePlaybacks.size,0);
 const cached=r.EffectManager._idlePlaybacks[0];r.EffectManager._destroyHandlers.get(cached.context).callback('before-destroyed');assert.equal(r.EffectManager._idlePlaybacks.some(p=>p.context===cached.context),false);
 r.EffectManager.clear();assert.equal(r.EffectManager._idlePlaybacks.length,0);assert.equal(r.EffectManager._contexts.size,0);
 const first=r.EffectManager.load('First'),second=r.EffectManager.load('Second'),before=loads;
 const p=r.EffectManager.acquirePlayback('First');
 assert.equal(p.effect,first);assert.equal(loads,before);
 const concurrent=r.EffectManager.acquirePlayback('Second');
 assert.notEqual(concurrent.context,p.context);assert.equal(loads,before+1);
 r.EffectManager.releasePlayback('First',p.context,p.effect);
 assert.equal(r.EffectManager._idlePlaybacks.length,0);
 const next=r.EffectManager.acquirePlayback('Second');
 assert.equal(next.effect,second);assert.equal(loads,before+1);
 r.EffectManager.clear();assert.equal(r.EffectManager._activePlaybacks.size,0);
 r.EffectManager.release(r.EffectManager._preloadContext,null);
 const count=releases;scene.asset.getBinary=()=>{throw Error('missing');};assert.throws(()=>r.EffectManager.acquirePlayback('Missing'),/missing/);assert.equal(releases,count+1);assert.equal(r.EffectManager._contexts.size,0);
 console.log('Playback cache: sequential reuse, concurrent isolation, bounded eviction, scene cleanup, clear and load-failure cleanup passed.');
}finally{ea.utils.createEffekseerContext=create;ea.releaseContext=release;scene.asset.getBinary=getBinary;}
