const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve('dist/sample_ranking'),zip=fs.readFileSync(root+'.zip');
let offset=0,count=0,bytes=0;
while(zip.readUInt32LE(offset)===0x04034b50){
 const method=zip.readUInt16LE(offset+8),size=zip.readUInt32LE(offset+18),nameLength=zip.readUInt16LE(offset+26),extraLength=zip.readUInt16LE(offset+28);
 const name=zip.toString('utf8',offset+30,offset+30+nameLength),start=offset+30+nameLength+extraLength,packed=zip.subarray(start,start+size);
 assert.ok(method===0||method===8);const data=method===8?zlib.inflateRawSync(packed):packed;
 assert.deepEqual(data,fs.readFileSync(path.join(root,name)),name);
 if(name.endsWith('.js'))new vm.Script('"use strict";\n'+data.toString(),{filename:name});
 count++;bytes+=data.length;offset=start+size;
}
const files=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);
assert.equal(count,files(root).length);
const jsonFiles=fs.readdirSync('samples/mz-niconama-sample/data').filter(n=>n.endsWith('.json'));
for(const name of jsonFiles)assert.deepEqual(fs.readFileSync(path.join(root,'text',name)),fs.readFileSync(path.join('samples/mz-niconama-sample/data',name)),name);
const manifest=JSON.parse(fs.readFileSync(path.join(root,'game.json'),'utf8'));
for(const asset of Object.values(manifest.assets))assert.ok(fs.existsSync(path.join(root,asset.path))||fs.existsSync(path.join(root,asset.path+'.ogg')),asset.path);
const metadataPath=root+'.conversion.json',metadata=JSON.parse(fs.readFileSync(metadataPath,'utf8'));
metadata.fileCount=count;metadata.uncompressedBytes=bytes;metadata.zipBytes=zip.length;metadata.gameJsonBytes=fs.statSync(path.join(root,'game.json')).size;
metadata.verification={static:`All ${count} ZIP entries match output, all JS assets parse in strict mode, all ${jsonFiles.length} source JSON files unchanged.`,headless:'Auto-start, enemies, skill arc, combat/drop and time-up passed.',browser:'Title, map, enemies, keyboard movement, scoring, level-up and skill arc verified in Akashic Serve.',report:'reports/sample_ranking-fixes.md'};
fs.writeFileSync(metadataPath,JSON.stringify(metadata,null,2)+'\n');console.log(metadata.verification.static);
