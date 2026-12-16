const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {probe,decodedDuration}=require('../../skills/convert-tkoolmz-nicolive/scripts/compress-assets.cjs');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'mz-audio-timing-'));
const run=args=>cp.spawnSync('ffmpeg',args,{windowsHide:true,encoding:'utf8',maxBuffer:8*1024*1024});
const decode=file=>{const r=run(['-v','error','-xerror','-i',file,'-map','0:a:0','-af','asetpts=N/SR/TB','-progress','pipe:1','-nostats','-f','null','-']);if(r.status!==0)throw Error(r.stderr);return {seconds:decodedDuration(file),stderr:r.stderr};};
try{
 const results=[];
 for(const name of ['Battle2','Dungeon3']){
  const source=path.resolve('samples/cheat-skill-dungeon/audio/bgm/'+name+'.ogg'),info=probe(source),target=path.join(root,name+'.aac');
  const encoded=run(['-v','error','-y','-i',source,'-map','0:a:0','-vn','-ar',String(info.audio.sample_rate),'-ac','2','-c:a','aac','-b:a','80k','-f','adts',target]);if(encoded.status!==0)throw Error(encoded.stderr);
  const originalDecode=run(['-v','error','-xerror','-i',source,'-map','0:a:0','-f','null','-']);
  const ogg=path.join(root,name+'.ogg');const oggEncode=run(['-v','error','-y','-i',source,'-map','0:a:0','-c:a','libvorbis','-q:a','2',ogg]);if(oggEncode.status!==0)throw Error(oggEncode.stderr);
  const oldOggDecode=run(['-v','error','-xerror','-i',ogg,'-map','0:a:0','-f','null','-']);
  results.push({name,sourceProbe:info.duration,aacProbe:probe(target).duration,sourceDecoded:decode(source),aacDecoded:decode(target),oggDecoded:decode(ogg),encodeStderr:encoded.stderr,oldDecodeStatus:originalDecode.status,oldDecodeStderr:originalDecode.stderr,oldOggDecodeStatus:oldOggDecode.status,oldOggDecodeStderr:oldOggDecode.stderr});
 }
 fs.writeFileSync('reports/audio-timing-investigation.json',JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));
}finally{assert.equal(path.dirname(root),fs.realpathSync(os.tmpdir()));assert.ok(path.basename(root).startsWith('mz-audio-timing-'));fs.rmSync(root,{recursive:true,force:true});}
