const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
const code=ts.transpileModule(fs.readFileSync('src/_bootstrap.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2018}}).outputText;
function check(fail, messageFirst) {
 let starts=0,scene;
 const trigger=()=>({handlers:[],add(f){this.handlers.push(f);},fire(e){for(const f of this.handlers)f(e);}});
 const game={random:{},pushScene(s){scene=s;},popScene(){throw Error('Must not pop initial scene');}};
 const module={exports:{}};
 let covered=false;
 vm.runInNewContext(code,{module,exports:module.exports,require:()=>({StartupScreen:{begin(){covered=true;}},main(){assert.ok(covered);starts++;if(fail)throw Error('Expected startup failure');}}),g:{game,Scene:class{constructor(){this.onMessage=trigger();this.onLoad=trigger();this.onUpdate=trigger();}}}});
 module.exports({});scene.onLoad.fire();
 const advance=()=>{for(let i=0;i<8;i++)scene.onUpdate.fire();};
 const message=()=>scene.onMessage.fire({data:{type:'start',parameters:{}}});
 if(fail) assert.throws(messageFirst?message:advance,/Expected startup failure/);
 else (messageFirst?message:advance)();
 advance();message();advance();assert.equal(starts,1);
}
for(const fail of [false,true])for(const messageFirst of [false,true])check(fail,messageFirst);
console.log('Bootstrap starts once, including failures and duplicate start messages; initial scene is retained.');
