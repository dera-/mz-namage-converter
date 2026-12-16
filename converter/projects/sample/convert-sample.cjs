/* Convert the empty MZ Project_Sample into a compact Akashic ranking project.
 * Run: node node_modules/typescript/bin/tsc && node converter/projects/sample/convert-sample.cjs
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');
const Module = require('module');
const resolve = Module._resolveFilename;
// Resolve dependencies from this checkout when Windows cannot traverse WSL node_modules links.
Module._resolveFilename = function(request, parent, isMain, options) {
 try { return resolve.call(this, request, parent, isMain, options); }
 catch (error) {
  if (request.startsWith('.') || path.isAbsolute(request)) throw error;
  return resolve.call(this, request, { paths: module.paths }, isMain, options);
 }
};
const root = path.resolve(__dirname, '../../..');
const source = path.join(root, 'Project_Sample');
const output = path.join(root, 'dist', 'Project_Sample_nicolive');
const read = name => JSON.parse(fs.readFileSync(path.join(source, 'data', name + '.json'), 'utf8'));
const system = read('System');
const actors = read('Actors');
const tilesets = read('Tilesets');
const mapNames = fs.readdirSync(path.join(source, 'data')).filter(name => /^Map\d+\.json$/.test(name));
const maps = mapNames.map(name => ({ name, data: JSON.parse(fs.readFileSync(path.join(source, 'data', name))) }));
if (maps.some(m => m.data.events.some(Boolean) || m.data.encounterList.length)) throw new Error('Asset selection must be reviewed: this converter targets the original event-free sample.');
if (system.hasEncryptedImages || system.hasEncryptedAudio) throw new Error('Export unencrypted assets before conversion.');
const imageFiles = new Set();
const audioFiles = new Set();
function image(folder, name) { if (name) imageFiles.add('img/' + folder + '/' + name + '.png'); }
function audio(folder, sound) { if (sound && sound.name) audioFiles.add('audio/' + folder + '/' + sound.name); }
for (const name of ['Window','IconSet','Balloon','Shadow1','Shadow2','States','Weapons1','Weapons2','Weapons3','ButtonSet','GameOver']) image('system',name);
image('titles1',system.title1Name); image('titles2',system.title2Name);
for (const id of system.partyMembers) { const actor=actors[id]; image('characters',actor.characterName);image('faces',actor.faceName);image('sv_actors',actor.battlerName); }
for (const vehicle of [system.boat,system.ship,system.airship]) image('characters',vehicle.characterName);
for (const map of maps) { for(const name of tilesets[map.data.tilesetId].tilesetNames) image('tilesets',name);image('parallaxes',map.data.parallaxName);image('battlebacks1',map.data.battleback1Name);image('battlebacks2',map.data.battleback2Name);audio('bgm',map.data.bgm);audio('bgs',map.data.bgs); }
for (const name of ['titleBgm','battleBgm']) audio('bgm',system[name]);
for (const name of ['victoryMe','defeatMe','gameoverMe']) audio('me',system[name]);
for (const sound of system.sounds) audio('se',sound);
const scratch = fs.mkdtempSync(path.join(os.tmpdir(),'tkoolmz-conversion-'));
const staged = path.join(scratch,'game');fs.mkdirSync(staged,{recursive:true});
const put = (relative, data) => { const filename=path.join(staged,relative);fs.mkdirSync(path.dirname(filename),{recursive:true});fs.writeFileSync(filename,data); };
const assets = {};
const add = (id,config) => { if(assets[id])throw new Error('Duplicate asset ID: '+id);assets[id]=config; };
for(const name of ['_bootstrap','main','createStandardBuiltinObjectExtensions']) { const relative='script/'+name+'.js';put(relative,fs.readFileSync(path.join(root,relative)));add(name,{type:'script',path:relative,global:true}); }
const runtimeRoot=path.join(scratch,'runtime');fs.cpSync(path.join(root,'script/tkool'),path.join(runtimeRoot,'script/tkool'),{recursive:true});
const hover=path.join(runtimeRoot,'node_modules/@akashic-extension/akashic-hover-plugin');fs.mkdirSync(hover,{recursive:true});fs.cpSync(path.join(root,'node_modules/@akashic-extension/akashic-hover-plugin/lib'),path.join(hover,'lib'),{recursive:true});fs.copyFileSync(path.join(root,'node_modules/@akashic-extension/akashic-hover-plugin/package.json'),path.join(hover,'package.json'));fs.writeFileSync(path.join(runtimeRoot,'package.json'),JSON.stringify({name:'sample-runtime-build',version:'1.0.0'}));
const plugins = [
 {name:'AkashicRankingMode',status:true,description:'ニコ生ランキング設定',parameters:{scoreVariableNumber:'1',totalTimeLimit:'75',titleTime:'5',graceTime:'10',prohibitMenu:'1',showScore:'1',scoreWidth:'200',scoreHeight:'70',scoreX:'0',scoreY:'0',scoreUnit:'pt',musicVolume:'40',soundVolume:'60',forceNamagameTimer:'1'}},
 {name:'Community_Basic',status:true,description:'MZシステム設定の画面サイズを使用',parameters:{screenWidth:'0',screenHeight:'0',uiAreaWidth:'0',uiAreaHeight:'0'}}
];
put('text/Plugins.json',JSON.stringify(plugins));add('Plugins',{type:'text',path:'text/Plugins.json',global:true});
for (const plugin of plugins) { const relative='script/tkool/plugins/'+plugin.name+'.js';put(relative,fs.readFileSync(path.join(root,relative)));add(plugin.name,{type:'script',path:relative,global:true}); }
for (const name of fs.readdirSync(path.join(source,'data')).filter(n=>n.endsWith('.json'))) {
 const data=JSON.parse(fs.readFileSync(path.join(source,'data',name)));
 if(name===`Map${String(system.startMapId).padStart(3,'0')}.json`) {
  // Begin the host-synchronised countdown without changing the original project.
  data.events=[null,{id:1,name:'NicoliveTimer',note:'Conversion-only timer; no scoring rules added.',x:0,y:0,pages:[{conditions:{actorId:1,actorValid:false,itemId:1,itemValid:false,selfSwitchCh:'A',selfSwitchValid:false,switch1Id:1,switch1Valid:false,switch2Id:1,switch2Valid:false,variableId:1,variableValid:false,variableValue:0},directionFix:false,image:{characterIndex:0,characterName:'',direction:2,pattern:1,tileId:0},list:[{code:124,indent:0,parameters:[0,60]},{code:214,indent:0,parameters:[]},{code:0,indent:0,parameters:[]}],moveFrequency:3,moveRoute:{list:[{code:0,parameters:[]}],repeat:true,skippable:false,wait:false},moveSpeed:3,moveType:0,priorityType:0,stepAnime:false,through:true,trigger:3,walkAnime:true}]}];
 }
 const relative='text/'+name;put(relative,JSON.stringify(data));add(name.slice(0,-5),{type:'text',path:relative});
}
for(const relative of imageFiles) {
 const buffer=fs.readFileSync(path.join(source,relative));if(buffer.toString('hex',0,8)!=='89504e470d0a1a0a')throw new Error('Not a PNG: '+relative);
 const target='assets/'+relative;put(target,buffer);add(relative.replace(/[/.!\-]/g,'_').replace(/_png$/,''),{type:'image',path:target,width:buffer.readUInt32BE(16),height:buffer.readUInt32BE(20)});
}
for(const relative of audioFiles) {
 const sourceFile=path.join(source,relative+'.ogg');const destination=path.join(staged,'assets',relative);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(sourceFile,destination+'.ogg');
 cp.execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',sourceFile,'-vn','-ac','2','-ar','44100','-c:a','aac','-b:a','96k','-f','adts',destination+'.aac'],{windowsHide:true});
 const duration=Number(cp.execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',sourceFile],{encoding:'utf8',windowsHide:true}).trim());
 add(relative.replace(/[/.!\-]/g,'_'),{type:'audio',path:'assets/'+relative,duration:Math.ceil(duration*1000),systemId:/audio\/(bgm|bgs)\//.test(relative)?'music':'sound',global:true});
}
(async()=>{
 const buffer=await new Promise((resolve,reject)=>require('browserify')({basedir:runtimeRoot,entries:[path.join(runtimeRoot,'script/tkool/index.js')],standalone:'MzNamageConverter'}).bundle((error,buffer)=>error?reject(error):resolve(buffer)));
 put('script/tkool/index.js',buffer);add('index',{type:'script',path:'script/tkool/index.js',global:true});
 const manifest={width:system.advanced.screenWidth,height:system.advanced.screenHeight,fps:60,renderers:['webgl','canvas'],main:'./script/_bootstrap.js',assets,environment:{'sandbox-runtime':'3',nicolive:{supportedModes:['ranking'],preferredSessionParameters:{totalTimeLimit:75}}}};
 const json=JSON.stringify(manifest);if(Buffer.byteLength(json)>100000)throw new Error('game.json exceeds 100 KB');put('game.json',json);
 const walk=dir=>fs.readdirSync(dir).flatMap(name=>{const f=path.join(dir,name);return fs.statSync(f).isDirectory()?walk(f):[f];});const files=walk(staged),bytes=files.reduce((n,f)=>n+fs.statSync(f).size,0);if(bytes>30*1024*1024)throw new Error('Game exceeds 30 MB');
 fs.mkdirSync(output,{recursive:true});fs.cpSync(staged,output,{recursive:true});
 const report={source:'Project_Sample',engine:'RPG Maker MZ',output:path.relative(root,output),imageCount:imageFiles.size,audioCount:audioFiles.size,fileCount:files.length,uncompressedBytes:bytes,gameJsonBytes:Buffer.byteLength(json),scoreVariable:1,initialScore:0,totalTimeLimit:75,changes:['Enabled AkashicRankingMode and Community_Basic','Added one self-erasing start-map event to start the 60-second play timer','Omitted unreachable default images, sounds, effects, fonts and browser engine files','Converted selected OGG audio to AAC alternatives'],images:[...imageFiles],audio:[...audioFiles]};
 fs.writeFileSync(path.join(root,'dist/Project_Sample_nicolive.conversion.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
