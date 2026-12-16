const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict');
const driver=path.join(process.env.APPDATA,'npm/node_modules/@akashic/akashic-cli/node_modules/@akashic/akashic-cli-serve/node_modules/@akashic/headless-driver');
const {RunnerV3,AMFlowClientManager}=require(driver);
const base=url.pathToFileURL(path.resolve('dist/sample_ranking')+path.sep).href;
const manager=new AMFlowClientManager(),id='ranking-runtime-verification',flow=manager.createAMFlow(id),token=manager.createPlayToken(id,{writeTick:true,readTick:true,subscribeTick:true,sendEvent:true,subscribeEvent:true,maxEventPriority:3,writeStorage:true,readStorage:true});
const runner=new RunnerV3({contentUrl:base,assetBaseUrl:base,configurationUrl:base+'game.json',playId:id,playToken:token,runnerId:id,amflow:flow,executionMode:'active',trusted:false,loopMode:'realtime',renderingMode:'none',gameArgs:{},loadFileHandler:(location,encoding,callback)=>fs.readFile(location.startsWith('file:')?url.fileURLToPath(location):location,encoding==='utf8'?'utf8':undefined,callback)});
const errors=[];runner.errorTrigger.add(e=>errors.push(String(e.stack||e)));
(async()=>{try{
 const game=await runner.start({paused:true});await runner.advanceUntil(()=>!!game.assets.index,30000);
 const r=game._moduleManager._require('./script/tkool/index.js');
 const catchException=r.SceneManager.catchException;r.SceneManager.catchException=function(e){errors.push(String(e.stack||e));return catchException.call(this,e);};
 await runner.advanceUntil(()=>r.SceneManager._scene?._hunt?.frame>60,30000);
 const scene=r.SceneManager._scene,h=scene._hunt;
 assert.equal(r.SceneManager._stopped,false);
 assert.ok(h.enemies.length>0);
 r.Input.virtualClick('shift');for(let i=0;i<5;i++)await runner.step();
 assert.ok(h.pulse>0,'Skill input should activate the pulse and draw its arc');
 // Put one enemy in attack range, then exercise the real update/kill/drop flow.
 const enemy=h.enemies[0];enemy.x=r.$gamePlayer._realX;enemy.y=r.$gamePlayer._realY;enemy.hp=1;h.attack=0;
 for(let i=0;i<10;i++)await runner.step();
 assert.ok(h.kills>0,'Auto attack should defeat an enemy');
 r.$gameTimer._frames=1;for(let i=0;i<5;i++)await runner.step();
 assert.equal(h.done,true,'Timer expiry should finish the game');
 assert.equal(r.SceneManager._stopped,false);
 assert.deepEqual(errors,[]);
 console.log('Ranking title auto-start, map, enemy spawn, skill arc, combat/drop and time-up completed without errors.');
}finally{runner.stop();manager.deleteAMFlowStore(id);}})().catch(e=>{console.error(e);process.exitCode=1;});
