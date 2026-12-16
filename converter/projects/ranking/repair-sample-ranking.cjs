const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {convert}=require('../../../skills/convert-tkoolmz-nicolive/scripts/convert.cjs');
const input=path.resolve('samples/mz-niconama-sample'),output=path.resolve('dist/sample_ranking'),stage=path.resolve('dist/.sample_ranking_fixed');
(async()=>{
 const report=await convert({input,runtime:path.resolve('.'),output:stage,'skip-build':true});
 const files=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);
 for(const file of files(stage).filter(f=>f.endsWith('.js')))new vm.Script('"use strict";\n'+fs.readFileSync(file,'utf8'),{filename:file});
 for(const name of fs.readdirSync(path.join(input,'data')).filter(n=>n.endsWith('.json')))assert.deepEqual(fs.readFileSync(path.join(input,'data',name)),fs.readFileSync(path.join(stage,'text',name)),name);
 fs.cpSync(stage,output,{recursive:true});fs.copyFileSync(stage+'.zip',output+'.zip');
 fs.writeFileSync(output+'.conversion.json',JSON.stringify({...report,output,zip:output+'.zip',verification:'Rebuilt with strict-safe plugin, guarded bootstrap and bitmap drawing compatibility. Source JSON unchanged. Playback verification recorded separately.'},null,2)+'\n');
 // Only remove the exact disposable staging directory under this workspace's dist.
 assert.equal(path.dirname(stage),path.resolve('dist'));assert.equal(path.basename(stage),'.sample_ranking_fixed');
 fs.rmSync(stage,{recursive:true,force:true});fs.unlinkSync(stage+'.zip');fs.unlinkSync(stage+'.conversion.json');
 console.log('Rebuilt sample_ranking and ZIP. All JavaScript parses in strict mode; all source JSON preserved.');
})().catch(error=>{console.error(error);process.exitCode=1;});
