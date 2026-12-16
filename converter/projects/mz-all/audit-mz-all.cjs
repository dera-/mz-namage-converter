const fs=require('fs'),path=require('path'),url=require('url');
const driver=path.join(process.env.APPDATA,'npm/node_modules/@akashic/akashic-cli/node_modules/@akashic/akashic-cli-serve/node_modules/@akashic/headless-driver');
const {RunnerV3,AMFlowClientManager}=require(driver);const root=path.resolve('dist/test_contens_for_all');const base=url.pathToFileURL(root+path.sep).href;
const results=[];
async function scenario(name,action){
 const manager=new AMFlowClientManager(),id='audit-'+results.length,flow=manager.createAMFlow(id),token=manager.createPlayToken(id,{writeTick:true,readTick:true,subscribeTick:true,sendEvent:true,subscribeEvent:true,maxEventPriority:3,writeStorage:true,readStorage:true});
 const runner=new RunnerV3({contentUrl:base,assetBaseUrl:base,configurationUrl:base+'game.json',playId:id,playToken:token,runnerId:'audit',amflow:flow,executionMode:'active',trusted:false,loopMode:'realtime',renderingMode:'none',gameArgs:{},loadFileHandler:(location,encoding,callback)=>fs.readFile(location.startsWith('file:')?url.fileURLToPath(location):location,encoding==='utf8'?'utf8':undefined,callback)});
 const faults=[];let r;const result={name};runner.errorTrigger.add(e=>faults.push(String(e.stack||e)));
 try{const game=await runner.start({paused:true});await runner.advanceUntil(()=>!!game.assets.index,15000);r=game._moduleManager._require('./script/tkool/index.js');const original=r.SceneManager.catchException;r.SceneManager.catchException=function(e){faults.push(String(e.stack||e));return original.call(this,e);};
 await runner.advanceUntil(()=>r.SceneManager._scene?.constructor.name==='Scene_Title',15000);r.SceneManager._scene.commandNewGame();
 await runner.advanceUntil(()=>!!r.SceneManager._scene?._spriteset&&r.SceneManager._scene.constructor.name==='Scene_Map'&&r.SceneManager._sceneStarted,15000);
 let autoAbort=false;const handledScenes=new WeakSet();function pump(){const m=r.$gameMessage,s=r.SceneManager._scene;if(!s)return;if(autoAbort&&s.constructor.name==='Scene_Battle'&&r.SceneManager._sceneStarted&&!handledScenes.has(s)){handledScenes.add(s);r.BattleManager.abort();}if(m.isChoice()){m.onChoice(m.choiceDefaultType());m.clear();}else if(m.isNumberInput()){r.$gameVariables.setValue(m.numInputVariableId(),1);m.clear();}else if(m.isItemChoice()){r.$gameVariables.setValue(m.itemChoiceVariableId(),1);m.clear();}else if(m.hasText()){m.clear();const w=s._messageWindow;if(w){w._textState=null;w.pause=false;w.close();}}if(r.SceneManager._sceneStarted&&!r.SceneManager.isSceneChanging()&&!handledScenes.has(s)){if(s.constructor.name==='Scene_Name'){handledScenes.add(s);s.onInputOk();}if(name!=='menu-item-use'&&['Scene_Menu','Scene_Save','Scene_Shop'].includes(s.constructor.name)&&s.isActive()){handledScenes.add(s);r.SceneManager.pop();}}}
 const step=async(n=1)=>{for(let i=0;i<n;i++){pump();await runner.step();if(faults.length||r.SceneManager._stopped)throw new Error('Runtime stopped: '+faults[0]);}};
 const until=async(predicate,max=2400)=>{for(let i=0;i<max;i++){if(predicate())return;await step();if(i%30===0)await new Promise(resolve=>setTimeout(resolve,1));}throw new Error('Frame budget exceeded');};
 await until(()=>r.$gameSwitches.value(1)&&!r.$gameMap.isEventRunning());
 await action({r,game,runner,step,until,setAutoAbort:value=>autoAbort=value});result.status='passed';
 }catch(e){result.status=faults.length?'runtime-error':'failure';result.error=String(e.stack||e);result.faults=faults;result.scene=r?.SceneManager._scene?.constructor.name;result.interpreter=r?.$gameMap?._interpreter&&{index:r.$gameMap._interpreter._index,waitMode:r.$gameMap._interpreter._waitMode,code:r.$gameMap._interpreter.currentCommand()?.code};}
 finally{runner.stop();manager.deleteAMFlowStore(id);results.push(result);fs.writeFileSync(process.env.AUDIT_RESULTS_FILE||'converter/projects/mz-all/results/mz-all-audit-results.json',JSON.stringify(results,null,2)+'\n');console.log('AUDIT',name,result.status,result.error?.split('\n')[0]||'');}
}
(async()=>{
 const subset=process.argv.slice(2);
 const run=(name,fn)=>!subset.length||subset.includes(name)?scenario(name,fn):Promise.resolve();
 for(const id of [4,5,6,7,8,9,16,17])await run('event-'+id,async({r,until,step,setAutoAbort})=>{if(id===17)setAutoAbort(true);r.$gameMap._interpreter.setup(r.$dataMap.events[id].pages[0].list,id);await step();await until(()=>!r.$gameMap.isEventRunning() || (id===17 && r.SceneManager._scene?.constructor.name==='Scene_Battle' && r.SceneManager._sceneStarted),5000);if(id===17&&r.SceneManager._scene?.constructor.name==='Scene_Battle'){r.BattleManager.abort();await until(()=>!r.$gameMap.isEventRunning()&&r.SceneManager._scene?.constructor.name==='Scene_Map',5000);}});
 for(const id of [2,3,4,5,6])await run('map-'+id,async({r,until,step})=>{r.$gamePlayer.reserveTransfer(id,8,9,2,2);await until(()=>r.$gameMap.mapId()===id&&r.SceneManager._scene.constructor.name==='Scene_Map'&&r.SceneManager._sceneStarted&&!!r.SceneManager._scene._spriteset);await step(120);});
 for(const side of [false,true])for(const system of [0,1,2])await run('battle-'+side+'-'+system,async({r,until,step})=>{r.$dataSystem.optSideView=side;r.$dataSystem.battleSystem=system;r.$gameParty.members().forEach(a=>a.recoverAll());r.BattleManager.setup(1,true,true);r.SceneManager.push(r.Scene_Battle);await until(()=>r.SceneManager._scene.constructor.name==='Scene_Battle'&&r.SceneManager._sceneStarted);await step(240);r.BattleManager.abort();await until(()=>r.SceneManager._scene.constructor.name==='Scene_Map'&&r.SceneManager._sceneStarted);});

 await run('battle-actions',async({r,until,step})=>{
  r.$dataSystem.battleSystem=0;r.BattleManager.setup(1,true,true);r.SceneManager.push(r.Scene_Battle);
  await until(()=>r.SceneManager._scene?.constructor.name==='Scene_Battle'&&r.SceneManager._sceneStarted&&r.BattleManager.isInputting());
  const scene=r.SceneManager._scene;scene.commandFight();const before=r.$gameTroop.members().map(e=>e.hp);
  for(let n=0;n<r.$gameParty.members().length;n++){
   await until(()=>scene._actorCommandWindow.active||!r.BattleManager.isInputting());if(!r.BattleManager.isInputting())break;
   scene._actorCommandWindow.selectSymbol('attack');scene._actorCommandWindow.processOk();
   if(scene._enemyWindow.active){scene._enemyWindow.select(0);scene._enemyWindow.processOk();}
   await step();
  }
  await until(()=>r.$gameTroop.members().some((e,i)=>e.hp<before[i]),1800);
 });
 await run('menu-item-use',async({r,until,step})=>{
  r.$gameParty.members()[0].setHp(1);r.SceneManager.push(r.Scene_Menu);
  await until(()=>r.SceneManager._scene?.constructor.name==='Scene_Menu'&&r.SceneManager._sceneStarted);
  const menu=r.SceneManager._scene;menu._commandWindow.selectSymbol('item');menu._commandWindow.processOk();
  await until(()=>r.SceneManager._scene?.constructor.name==='Scene_Item'&&r.SceneManager._sceneStarted);
  const scene=r.SceneManager._scene;scene._categoryWindow.selectSymbol('item');scene._categoryWindow.processOk();
  scene._itemWindow.select(0);scene._itemWindow.processOk();if(scene._actorWindow.active){scene._actorWindow.select(0);scene._actorWindow.processOk();}await step(10);
 });
 await run('save-load',async({r})=>{r.$gameVariables.setValue(42,12345);r.$gameSystem.onBeforeSave();await r.DataManager.saveGame(1);r.$gameVariables.setValue(42,-1);await r.DataManager.loadGame(1);if(r.$gameVariables.value(42)!==12345)throw new Error('Save/load mismatch');});
 console.log('AUDIT COMPLETE',results.length);
})().catch(e=>{console.error(e);process.exitCode=1;});
