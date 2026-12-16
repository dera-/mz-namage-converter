// Optional end-to-end packaging check; requires an already compiled runtime.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const {chunk}=require('../../skills/convert-tkoolmz-nicolive/scripts/compress-assets.cjs');
const { convert } = require('../../skills/convert-tkoolmz-nicolive/scripts/convert.cjs');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mz-plugin-package-test-'));
const input = path.join(root, 'input'), output = path.join(root, 'output');
function put(name, data) {
 const file = path.join(input, name);
 fs.mkdirSync(path.dirname(file), {recursive:true});
 fs.writeFileSync(file, typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data));
}
put('data/System.json', {advanced:{screenWidth:816,screenHeight:624}, gameTitle:'Plugin packaging fixture'});
put('js/rmmz_core.js', '// Fixture');
const plugins = [{name:'GeneratedFixture',status:true,parameters:{value:'kept'}},{name:'DisabledFixture',status:false,parameters:{}}];
put('js/plugins.js', 'var $plugins = ' + JSON.stringify(plugins) + ';');
const source = 'PluginManager.registerCommand("GeneratedFixture", "set", function(args){ $gameVariables.setValue(1, Number(args.value)); });';
put('js/plugins/GeneratedFixture.js', source);
// The raw PNG alone exceeds the fixture budget. Lossless optimization must run
// before deciding whether the complete package fits, including the runtime.
const header=Buffer.alloc(13);header.writeUInt32BE(1024);header.writeUInt32BE(1024,4);header[8]=8;header[9]=6;
const pixels=Buffer.alloc((1024*4+1)*1024,0);for(let y=0;y<1024;y++)for(let x=0;x<1024;x++)pixels[y*(1024*4+1)+1+x*4+3]=255;
const image=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(pixels,{level:0})),chunk('IEND',Buffer.alloc(0))]);
put('img/pictures/Large.png',image);
put('img/pictures/Preview.png',image);
const limits=path.join(root,'limits.json');
fs.writeFileSync(limits,JSON.stringify({'img/pictures/Preview.png':128}));
(async () => {
 try {
  const report = await convert({input,runtime:path.resolve('.'),output,'skip-build':true,'max-bytes':'3000000','image-limits':limits});
  const manifest = JSON.parse(fs.readFileSync(path.join(output,'game.json'),'utf8'));
  assert.ok(manifest.assets.GeneratedFixture.global);
  const preview=Object.values(manifest.assets).find(a=>a.path==='assets/img/pictures/Preview.png');
  assert.deepEqual([preview.width,preview.height],[128,128]);
  assert.equal(fs.readFileSync(path.join(output,preview.path)).readUInt32BE(16),128);
  assert.equal(report.resizedImages.length,1);
  assert.deepEqual(fs.readFileSync(path.join(input,'img/pictures/Preview.png')),image);
  assert.equal(manifest.assets.DisabledFixture, undefined);
  assert.match(fs.readFileSync(path.join(output,manifest.assets.GeneratedFixture.path),'utf8'), /createScriptScope/);
  assert.match(fs.readFileSync(path.join(output,'script/tkool/index.js'),'utf8'), /createScriptScope/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(output,'text/Plugins.json'),'utf8')),plugins);
  assert.equal(fs.readFileSync(path.join(input,'js/plugins/GeneratedFixture.js'),'utf8'),source);
  assert.equal(report.rankingEnabled,false);
  assert.deepEqual(report.supportedModes,['single']);
  assert.equal(report.exporter,'akashic export zip --nicolive');
  assert.ok(report.akashicRuntime);
  assert.ok(report.warnings.some(s=>s.includes('Generated plugin adapter: GeneratedFixture')));
  assert.ok(fs.statSync(output+'.zip').size>0);
  assert.ok(report.compression.beforeBytes>3000000);assert.ok(report.uncompressedBytes<=3000000);
  assert.ok(report.compression.savedBytes>image.length/2);
  assert.deepEqual(fs.readFileSync(path.join(input,'img/pictures/Large.png')),image);
  console.log('Generated plugin packaged with runtime, manifest, settings and ZIP; source unchanged.');
 } finally {
  assert.equal(path.dirname(root),fs.realpathSync(os.tmpdir()));
  assert.ok(path.basename(root).startsWith('mz-plugin-package-test-'));
  fs.rmSync(root,{recursive:true,force:true});
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
