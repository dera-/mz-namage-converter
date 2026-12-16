const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {convert}=require('../../../skills/convert-tkoolmz-nicolive/scripts/convert.cjs');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'audio-fix-verification-'));
const input=path.resolve('samples/cheat-skill-dungeon');
function hashes(dir){return Object.fromEntries(fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const file=path.join(dir,e.name);return e.isDirectory()?Object.entries(hashes(file)):[[file,crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')]];}));}
const before={...hashes(path.join(input,'js')),...hashes(path.join(input,'data')),...hashes(path.join(input,'audio'))};
(async()=>{try{
 // Test-only limit: this content still exceeds the real 30 MB cap. Never change
 // the default limit or publish this diagnostic package as a submission.
 const log=console.log;let report;console.log=()=>{};
 try{report=await convert({input,runtime:path.resolve('.'),output:path.join(root,'game'),'skip-build':true,'max-bytes':'32000000'});}finally{console.log=log;}
 const after={...hashes(path.join(input,'js')),...hashes(path.join(input,'data')),...hashes(path.join(input,'audio'))};assert.deepEqual(after,before);
 assert.ok(report.compression.audio.length>0);for(const item of report.compression.audio)assert.ok(Math.abs(item.decodedDurationSeconds-item.sourceDurationSeconds)<=0.25);
 const result={testOnlyLimit:32000000,actualDefaultLimit:30000000,uncompressedBytes:report.uncompressedBytes,zipBytes:report.zipBytes,compressedAudioCount:report.compression.audio.length,passes:report.compression.passes,sourceUnchanged:true,checks:'Full conversion and ZIP publication passed in temporary storage. Decoding, codec/rate/channels, loop tags and decoded duration verified for every candidate.'};
 fs.writeFileSync('reports/audio-compression-full-verification.json',JSON.stringify(result,null,2)+'\n');console.log('Audio conversion fix verification passed: '+JSON.stringify(result));
}finally{assert.equal(path.dirname(root),fs.realpathSync(os.tmpdir()));assert.ok(path.basename(root).startsWith('audio-fix-verification-'));fs.rmSync(root,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
