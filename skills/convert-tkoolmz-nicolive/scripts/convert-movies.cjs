const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const run=(bin,args)=>cp.execFileSync(bin,args,{windowsHide:true,encoding:'utf8'});
module.exports=function convertMovies(state,scratch,put,add){
 if(!state.movieSources.length)return;
 const clips={};
 for(const {name,file} of state.movieSources){
  const info=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file]));
  const stream=info.streams.find(s=>s.codec_type==='video');
  const duration=Number(stream?.duration)>0?Number(stream.duration):Number(info.format?.duration);
  if(!stream||!Number.isFinite(duration)||duration<=0)throw new Error('Invalid movie: '+name);
  const rate=(stream.avg_frame_rate||stream.r_frame_rate||'30/1').split('/').map(Number);
  const fps=Math.min(30,rate[0]/rate[1]||30);
  const scale=Math.min(1,state.width/stream.width,state.height/stream.height,2048/stream.width,2048/stream.height);
  const width=Math.max(1,Math.floor(stream.width*scale)),height=Math.max(1,Math.floor(stream.height*scale));
  if(duration*fps>3000)throw new Error('Movie exceeds 3000 converted frames; shorten or split it: '+name);
  const id='movie_'+crypto.createHash('sha256').update(name).digest('hex').slice(0,16);
  const dir=path.join(scratch,id);fs.mkdirSync(dir);
  run('ffmpeg',['-v','error','-i',file,'-an','-vf',`fps=${fps},scale=${width}:${height}`,'-frames:v','3001',path.join(dir,'frame-%06d.png')]);
  const frames=fs.readdirSync(dir).filter(n=>/^frame-\d+\.png$/.test(n));
  if(!frames.length||frames.length>3000)throw new Error('Invalid converted movie frame count: '+name);
  const columns=Math.min(frames.length,Math.floor(2048/width));
  const rows=Math.min(Math.ceil(frames.length/columns),Math.floor(2048/height));
  const framesPerSheet=columns*rows,sheets=[];
  for(let start=0;start<frames.length;start+=framesPerSheet){
   const sheetId=id+'_'+sheets.length,target=path.join(dir,sheetId+'.png');
   run('ffmpeg',['-v','error','-framerate',String(fps),'-start_number',String(start+1),'-i',path.join(dir,'frame-%06d.png'),'-vf',`tile=${columns}x${rows}`,'-frames:v','1',target]);
   const buffer=fs.readFileSync(target),relative='assets/movies/'+sheetId+'.png';put(relative,buffer);
   add(sheetId,{type:'image',path:relative,width:buffer.readUInt32BE(16),height:buffer.readUInt32BE(20),global:true});sheets.push(sheetId);
  }
  const clip={width,height,fps,duration,frameCount:frames.length,columns,framesPerSheet,sheets};
  if(info.streams.some(s=>s.codec_type==='audio')){
   const stem='assets/movies/'+id;
   for(const ext of ['ogg','aac']){
    const target=path.join(dir,'audio.'+ext);run('ffmpeg',['-v','error','-i',file,'-vn','-c:a',ext==='ogg'?'libvorbis':'aac',...(ext==='ogg'?['-q:a','4']:['-b:a','96k','-f','adts']),target]);put(stem+'.'+ext,fs.readFileSync(target));
   }
   clip.audioId=id+'_audio';add(clip.audioId,{type:'audio',path:stem,duration:Math.ceil(duration*1000),systemId:'sound',global:true,hint:{extensions:['.ogg','.aac']}});
  }
  clips[name]=clip;
 }
 put('assets/movies/clips.json',JSON.stringify(clips));add('movie_clips',{type:'text',path:'assets/movies/clips.json',global:true});
};
