require('./run-mz-tests.cjs');
const assert=require('node:assert/strict');
const {Scene_Boot,ImageManager,Bitmap}=require('../src/tkool/index.ts');
const {BitmapContext}=require('../src/tkool/core/BitmapContext.ts');
const resolve=g.game._assetManager.resolvePatternsToAssetIds, reserve=ImageManager.reserveSystem;
const requested=[];
g.game._assetManager.resolvePatternsToAssetIds=patterns=>patterns[0].includes('/Shadow1.png')?['shadow']:[];
ImageManager.reserveSystem=name=>requested.push(name);
try{Scene_Boot.loadSystemImages();assert.deepEqual(requested,['Shadow1']);}finally{g.game._assetManager.resolvePatternsToAssetIds=resolve;ImageManager.reserveSystem=reserve;}
let begins=0,ends=0,rects=0;
const renderer={begin(){begins++;},end(){ends++;},save(){},restore(){},opacity(){},transform(matrix){assert.equal(matrix.length,6);},fillRect(x,y,w,h){assert.ok(w>=0&&h>0);rects++;}};
const context=new BitmapContext(()=>({renderer:()=>renderer}));
context.save();context.strokeStyle='#fff';context.lineWidth=4;context.beginPath();context.arc(10,10,8,0,Math.PI);context.stroke();context.restore();
assert.ok(rects>0);assert.equal(begins,ends);assert.equal(context.lineWidth,1);
const bitmap=new Bitmap(24,24);bitmap.surface.renderer=()=>renderer;
assert.ok(bitmap.context instanceof BitmapContext);assert.doesNotThrow(()=>bitmap.baseTexture.update());
bitmap.surface.renderer=()=>({context:{save(){},restore(){},clearRect(){}}});assert.ok(bitmap.context instanceof BitmapContext);
const native={arc(){},beginPath(){},stroke(){}};bitmap.surface.renderer=()=>({context:native});assert.equal(bitmap.context,native);
// A radius is measured from the center, with transparent corners and smooth edges.
const circle=new Bitmap(816,624);let alpha=1,area=0;const pixels=new Map();
const circleRenderer={begin(){},end(){},save(){},restore(){},opacity(v){alpha=v;},setOpacity(v){alpha=v;},fillRect(x,y,w,h){area+=w*h*alpha;for(let col=x;col<x+w;col++)pixels.set(col+','+y,alpha);}};
circle.surface.renderer=()=>circleRenderer;circle.drawCircle(742,541,48,'#356d60');
assert.equal(pixels.get('742,541'),1);assert.equal(pixels.has('694,493'),false);
assert.ok(pixels.has('742,493'));assert.ok(pixels.has('694,541'));
assert.ok([...pixels.values()].some(a=>a>0&&a<1),'Circle boundary must be antialiased');
assert.ok(Math.abs(area-Math.PI*48*48)<2,'Circle area must match the requested radius');
assert.ok([...pixels.keys()].every(key=>{const [x,y]=key.split(',').map(Number);return x>=694&&x<790&&y>=493&&y<589;}));
pixels.clear();circle.paintOpacity=128;circle.drawCircle(8,8,3,'#fff');assert.equal(pixels.get('8,8'),128/255);
let arcArgs,filled=false;circle.surface.renderer=()=>({...circleRenderer,context:{beginPath(){},arc(...args){arcArgs=args;},fill(){filled=true;}}});circle.drawCircle(6,7,4,'red');assert.deepEqual(arcArgs,[6,7,4,0,Math.PI*2]);assert.equal(filled,true);
console.log('Optional system-image preload and native/portable bitmap drawing checks passed.');

// WebGL back surfaces flip Y on begin(). Re-entering a batched target mirrors the draw.
const {Utils}=require('../src/tkool/index.ts');
assert.deepEqual(Utils.cssToRGBColor('#102d36'),[16,45,54,1]);
assert.deepEqual(Utils.cssToRGBColor('rgba(1,2,3,0.25)'),[1,2,3,0.25]);
const hud=new Bitmap(320,240), factory=g.game.resourceFactory, create=factory.createSurface;
let active=null, allocations=0;
const colors=[],copies=[];
function target(){
 return {
  _shared:{_context:{}},_renderTarget:{texture:{}},
  begin(){assert.equal(active,null,'Nested framebuffer');active=this;},
  end(){assert.equal(active,this);active=null;},
  opacity(){},setOpacity(){},save(){},restore(){},transform(){},
  fillRect(x,y,w,h,color){assert.equal(active,this);if(this===dest)colors.push(color);},
  drawImage(surface,sx,sy,w,h,x,y){assert.equal(active,this);copies.push([x+w/2,y+h/2]);}
 };
}
const dest=target();
hud.surface.renderer=()=>dest;
factory.createSurface=(width,height)=>{
 allocations++;
 const r=target();
 return {width,height,renderer:()=>r,destroy(){}};
};
try{
 Bitmap.batchDraw(()=>{
  hud.fillRect(0,0,1,1,'black');
  hud.gradientFillRect(0,0,1,1,'#102d36','#315c43',true);
  hud.drawCircle(282,204,24,'#123456');
  hud.drawCircle(101,128,24,'#123456');
  const ctx=hud.context;
  for(const x of [40,60]){
   ctx.beginPath();ctx.arc(x,50,20,0,Math.PI);ctx.stroke();
  }
 });
 assert.equal(active,null);
 assert.equal(allocations,2);
 assert.deepEqual(copies,[[282,204],[101,128],[40,50],[60,50]]);
 assert.deepEqual(colors,['black','rgba(16,45,54,1)']);
}finally{factory.createSurface=create;}
