const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process'),assert=require('assert/strict');
const convertMovies=require('../../skills/convert-tkoolmz-nicolive/scripts/convert-movies.cjs');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'movie-conversion-test-'));
try{
 const input=path.join(root,'source.mp4');
 cp.execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=c=blue:s=64x48:r=10:d=0.5','-f','lavfi','-i','sine=frequency=440:duration=0.5','-shortest','-c:v','libx264','-c:a','aac',input],{windowsHide:true});
 const outputs={},assets={};convertMovies({movieSources:[{name:'Probe',file:input}],width:816,height:624},root,(p,b)=>outputs[p]=b,(id,a)=>assets[id]=a);
 const clips=JSON.parse(outputs['assets/movies/clips.json']),clip=clips.Probe;
 assert.equal(clip.frameCount,5);assert.equal(clip.fps,10);assert.equal(clip.width,64);assert.equal(clip.height,48);
 assert.ok(assets[clip.audioId]);assert.ok(outputs[assets[clip.audioId].path+'.ogg']);assert.ok(outputs[assets[clip.audioId].path+'.aac']);
 const sheet=assets[clip.sheets[0]];assert.equal(sheet.width,320);assert.equal(sheet.height,48);assert.equal(assets.movie_clips.global,true);
 console.log('Movie decoding, sheet dimensions, audio conversion and metadata checks passed.');
}finally{fs.rmSync(root,{recursive:true,force:true});}
