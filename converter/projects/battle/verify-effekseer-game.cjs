const fs=require('fs'),path=require('path'),url=require('url'),assert=require('assert/strict');
const driverPath=path.join(process.env.APPDATA,'npm/node_modules/@akashic/akashic-cli/node_modules/@akashic/akashic-cli-serve/node_modules/@akashic/headless-driver');
const {RunnerV3,AMFlowClientManager}=require(driverPath);
const root=path.resolve('dist/Project_Sample_Battle_effekseer');const base=url.pathToFileURL(root+path.sep).href;
const manager=new AMFlowClientManager();const playId='sample-conversion-test';const amflow=manager.createAMFlow(playId);const token=manager.createPlayToken(playId,{writeTick:true,readTick:true,subscribeTick:true,sendEvent:true,subscribeEvent:true,maxEventPriority:3,writeStorage:true,readStorage:true});
const runner=new RunnerV3({contentUrl:base,assetBaseUrl:base,configurationUrl:base+'game.json',playId,playToken:token,runnerId:'verification',amflow,executionMode:'active',trusted: !!process.env.SAMPLE_RENDER_MODE,loopMode:'realtime',renderingMode:process.env.SAMPLE_RENDER_MODE||'none',gameArgs:{},loadFileHandler:(location,encoding,callback)=>{let file=location.startsWith('file:')?url.fileURLToPath(location):location;fs.readFile(file,encoding==='utf8'?'utf8':undefined,callback);}});
const errors=[];runner.errorTrigger.add(error=>{errors.push(String(error.stack||error));console.error(error);});
(async()=>{try{
 const game=await runner.start({paused:true});
 await runner.advanceUntil(()=>!!game.assets.index,30000);
 console.log('Runtime loaded'); const runtime=game._moduleManager._require('./script/tkool/index.js');
 await runner.advanceUntil(()=>runtime.SceneManager._scene?.constructor.name==='Scene_Title',30000);
 console.log('Title reached'); for(let i=0;i<120;i++)await runner.step();

 async function clickItem(index){const w=runtime.SceneManager._scene._commandWindow,rect=w.itemRect(index);let point={x:w.padding+rect.x+rect.width/2,y:w.padding+rect.y+rect.height/2};for(let n=w;n;n=n.parent){point.x+=n.x;point.y+=n.y;}runner.firePointEvent({type:'down',identifier:1,offset:point});for(let i=0;i<2;i++)await runner.step();runner.firePointEvent({type:'up',identifier:1,offset:point});for(let i=0;i<2;i++)await runner.step();}
 await clickItem(2); await clickItem(2);
 await runner.advanceUntil(()=>runtime.SceneManager._scene?.constructor.name==='Scene_Options',30000);
 console.log('Options opened by point input');
 runtime.SceneManager.pop();
 await runner.advanceUntil(()=>runtime.SceneManager._scene?.constructor.name==='Scene_Title',30000);
 for(let i=0;i<120;i++)await runner.step();
 await clickItem(0); await clickItem(0);

 await runner.advanceUntil(()=>runtime.SceneManager._scene?.constructor.name==='Scene_Map'&&runtime.$gameMap?.mapId()===1,30000);
 for(let i=0;i<120;i++)await runner.step();
 assert.equal(runtime.SceneManager._stopped,false);
 assert.equal(game.assets.AkashicRankingMode,undefined);
 console.log('Map reached'); const enemyEvent=runtime.$gameMap.event(1);assert.equal(enemyEvent._pageIndex,0);assert.equal(enemyEvent.characterName(),'Monster');assert.equal(runtime.$gameSelfSwitches.value([1,1,'A']),false);
 runtime.$gamePlayer.locate(8,3);runtime.$gamePlayer.setDirection(8);
 runtime.Input._currentState.ok=true;for(let i=0;i<90;i++)await runner.step();runtime.Input._currentState.ok=false;
 assert.ok(runtime.$gameMap.isEventRunning(),'Enemy event must run from player action input');
 runtime.Input._currentState.ok=true;for(let i=0;i<90;i++)await runner.step();runtime.Input._currentState.ok=false;
 await runner.advanceUntil(()=>runtime.SceneManager._scene._choiceListWindow?.active,30000);
 const choices=runtime.SceneManager._scene._choiceListWindow;choices.select(0);choices.processOk();
 console.log('Enemy event dialogue and battle choice reached');
 
 runtime.Input._currentState.ok=true;
 await runner.advanceUntil(()=>runtime.SceneManager._scene?.constructor.name==='Scene_Battle'&&runtime.BattleManager._phase==='input',30000);
 runtime.Input._currentState.ok=false;
 for(let i=0;i<120;i++)await runner.step();
 console.log('Battle input reached'); const target=runtime.$gameTroop.members()[0];
 runtime.$gameTemp.requestAnimation([target],6,false);
 for(let i=0;i<360;i++)await runner.step();
 assert.equal(runtime.SceneManager._stopped,false);
 assert.equal(runtime.SceneManager._scene._spriteset.isAnimationPlaying(),false);
 const actor=runtime.$gameParty.members()[0]; actor.forceAction(1,0); runtime.BattleManager.forceAction(actor);
 for(let i=0;i<480;i++)await runner.step(); assert.equal(runtime.SceneManager._stopped,false);
 console.log('Forced attack completed; enemy HP:',target.hp);
 for(const enemy of runtime.$gameTroop.members())enemy.setHp(0);
 console.log('Animation completed'); runtime.BattleManager.processVictory();
 for(let i=0;i<180;i++)await runner.step();
 runtime.Input._currentState.ok=true; for(let i=0;i<180;i++)await runner.step(); runtime.Input._currentState.ok=false;
 await runner.advanceUntil(()=>runtime.SceneManager._scene?.constructor.name==='Scene_Map',30000);
 assert.equal(errors.length,0); assert.equal(runtime.SceneManager._stopped,false);
 console.log(JSON.stringify({scene:runtime.SceneManager._scene.constructor.name,ranking:false,battleStarted:true,animationCompleted:true,victoryReturnedToMap:true,errors},null,2));
}finally{runner.stop();manager.deleteAMFlowStore(playId);}})().catch(error=>{console.error(error);process.exitCode=1;});
