const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'tkoolmz-preview-'));fs.cpSync(path.resolve('dist/Project_Sample_nicolive'),folder,{recursive:true});console.log('Preview folder:',folder);
const cli=path.join(process.env.APPDATA,'npm/node_modules/@akashic/akashic-cli/bin/akashic.js');
const child=cp.spawn(process.execPath,[cli,'serve','-B','-s','nicolive','-p',(process.argv[2] || '3300'),folder],{cwd:folder,stdio:'inherit',windowsHide:true});child.on('exit',code=>{process.exitCode=code;});

