require('./run-mz-tests.cjs');
const assert=require('assert/strict');const {KeyboardPlugin}=require('../src/tkool/core/KeyboardPlugin.ts');const {Input}=require('../src/tkool/core/Input.ts');const {readWebGLPixels,writeWebGLPixels}=require('../src/tkool/core/SurfacePixels.ts');
const listeners={};const view={addEventListener:(n,f)=>listeners[n]=f,removeEventListener:n=>delete listeners[n],focus(){}};const plugin=new KeyboardPlugin(g.game,{view});let events=0;plugin.operationTrigger.add(e=>{events++;Input.handleKeyboardOperation(e.data);});plugin.start();
listeners.keydown({keyCode:40,preventDefault(){}});Input.update();assert.equal(Input.isTriggered('down'),true);listeners.keydown({keyCode:40,preventDefault(){}});assert.equal(events,1);listeners.keyup({keyCode:40,preventDefault(){}});Input.update();assert.equal(Input.isPressed('down'),false);listeners.keydown({keyCode:13,preventDefault(){}});listeners.blur();assert.equal(Input.isPressed('ok'),false);Input.handleKeyboardOperation([40,1]);Input.handleKeyboardOperation([40,0]);Input.update();assert.equal(Input.isTriggered('down'),true);assert.equal(Input.isPressed('down'),true);Input.update();assert.equal(Input.isPressed('down'),false);plugin.stop();assert.equal(Object.keys(listeners).length,0);
const rgba=new Uint8Array([32,64,96,128,10,20,30,255]);let uploaded;const gl={RGBA:1,UNSIGNED_BYTE:2,TEXTURE_2D:3,TEXTURE_BINDING_2D:4,UNPACK_FLIP_Y_WEBGL:5,UNPACK_PREMULTIPLY_ALPHA_WEBGL:6,readPixels(x,y,w,h,f,t,out){assert.equal(y,0);out.set(rgba);},getParameter:()=>false,bindTexture(){},pixelStorei(){},texSubImage2D(...a){uploaded=a[8];}};const renderer={_shared:{_context:gl,_commit(){}},_renderTarget:{texture:{},height:2}};
const pixels=readWebGLPixels(renderer,0,0,1,2);assert.deepEqual([...pixels.data],[64,128,191,128,10,20,30,255]);assert.equal(writeWebGLPixels(renderer,pixels,0,0),true);assert.deepEqual([...uploaded],[...rgba]);
const runtime=require('../src/tkool/index.ts');const layer=new runtime.WindowLayer();layer.move(4,4,20,12);let windowDraws=0,layerDraws=0;
layer.children.push({_isWindow:true,visible:true,openness:255,x:0,y:0,width:20,height:12,pixiEntity:{render(){windowDraws++;}}});
const primary={begin(){throw new Error('Must not begin primary during rendering');},end(){throw new Error('Must not end primary during rendering');},save(){},restore(){},setCompositeOperation(){},drawImage(surface,x,y,w,h,dx,dy){layerDraws++;assert.deepEqual([x,y,w,h,dx,dy],[0,0,20,12,0,0]);assert.ok(x+w<=surface.width&&y+h<=surface.height);}};
assert.equal(layer.renderSelf(primary),false);assert.equal(layerDraws,1);assert.equal(windowDraws,1);
const bitmap=new runtime.Bitmap(32,32),sprite=new runtime.Sprite(bitmap);
sprite.setBlendColor([255,255,255,180]);
const tint=sprite.surface;
assert.notEqual(tint,bitmap.surface);
for(let alpha=179;alpha>0;alpha--) sprite.setBlendColor([255,255,255,alpha]);
assert.equal(sprite.surface,tint);
sprite.setFrame(0,0,16,16);
assert.ok(tint.destroyed());
const resized=sprite.surface;
sprite.setBlendColor([0,0,0,0]);
assert.ok(resized.destroyed());
assert.equal(sprite.surface,bitmap.surface);
sprite.setBlendColor([255,255,255,80]);
const finalTint=sprite.surface;
sprite.destroy();
assert.ok(finalTint.destroyed());
assert.ok(!bitmap.surface.destroyed());
const source=new runtime.Bitmap(4,4),destination=new runtime.Bitmap(4,4);let transforms=0;
const offscreen={begin(){},end(){},save(){},restore(){},transform(){transforms++;},setTransform(){throw new Error('Must preserve offscreen orientation');},drawImage(){}};
destination.surface.renderer=()=>offscreen;destination.blt(source,0,0,2,2,0,0,2,2);
const borrowed=source.surface;let borrowedDestroyed=0;borrowed.destroy=()=>borrowedDestroyed++;source._image={width:4,height:4,asSurface:()=>borrowed};destination.bltImage(source,0,0,2,2,0,0,2,2);assert.equal(transforms,2);
source.getPixel(0,0);source.destroy();assert.equal(borrowedDestroyed,0,'ImageAsset surfaces are borrowed, not bitmap-owned');
console.log('Keyboard, WebGL pixel/ownership, offscreen transforms and WindowLayer checks passed.');

const calls=[];
function drawingTarget(id, webgl=true){
 const target=new runtime.Bitmap(10,10);
 const renderer={begin(){calls.push('+'+id)},end(){calls.push('-'+id)},opacity(){},save(){},restore(){},fillRect(){},transform(){},drawImage(){}};
 if(webgl) Object.assign(renderer,{_shared:{_context:{}},_renderTarget:{texture:{}}});
 target.surface.renderer=()=>renderer;
 return target;
}
const a=drawingTarget('a'),b=drawingTarget('b'),canvas=drawingTarget('c',false);
runtime.Bitmap.batchDraw(()=>{
 for(let i=0;i<1000;i++)a.fillRect(0,0,1,1,'black');
 a.blt(b,0,0,5,5,0,0);b.blt(a,0,0,5,5,0,0);
 canvas.fillAll('black');canvas.fillAll('black');
});
assert.deepEqual(calls,['+a','-a','+b','-b','+c','-c','+c','-c']);
calls.length=0;
assert.throws(()=>runtime.Bitmap.batchDraw(()=>{a.fillAll('black');throw Error('fixture');}),/fixture/);
b.fillAll('black');assert.deepEqual(calls,['+a','-a','+b','-b']);
console.log('WebGL batch reuse, switching, Canvas and error cleanup passed.');

const hud=drawingTarget('hud'),overlay=drawingTarget('overlay');
const operations=[];
for(const layer of [hud,overlay]){
 const renderer=layer.surface.renderer();
 renderer.clear=()=>operations.push('clear');
 renderer.fillRect=(...args)=>operations.push(args);
 renderer.drawImage=()=>operations.push('image');
 layer._drawTextBody=text=>operations.push([text,layer.textColor,layer.paintOpacity]);
}
const icon=new runtime.Bitmap(8,8);
icon._image={width:8,height:8,asSurface:()=>icon.surface};
let label='HP',color='#fff';
function redraw(){
 runtime.Bitmap.redrawHud([hud,overlay],()=>{
  hud.clear();overlay.clear();
  hud.paintOpacity=160;hud.fillRect(0,0,2,2,'black');
  hud.textColor=color;hud.paintOpacity=230;hud.drawText(label,0,0,8,8);
  hud.paintOpacity=255;hud.textColor='red';
  overlay.blt(icon,0,0,4,4,1,1);
 });
}
redraw();
assert.deepEqual(operations,['clear',[0,0,2,2,'black'],['HP','#fff',230],'clear','image']);
assert.equal(hud.paintOpacity,255);assert.equal(hud.textColor,'red');
operations.length=0;redraw();assert.equal(operations.length,0);
label='SP';color='#ddd';redraw();
assert.deepEqual(operations,['clear',[0,0,2,2,'black'],['SP','#ddd',230]]);
operations.length=0;overlay.clear();redraw();assert.deepEqual(operations,['clear','clear','image']);
operations.length=0;icon._image=null;redraw();redraw();
assert.deepEqual(operations,['clear','image','clear','image']);
assert.throws(()=>runtime.Bitmap.redrawHud([hud],()=>{hud.clear();throw Error('cancel');}),/cancel/);
operations.length=0;hud.clear();assert.deepEqual(operations,['clear']);

const enemy=new runtime.Sprite(new runtime.Bitmap(32,32));
const flash=(...alphas)=>runtime.Sprite.batchEnemyFlashes([enemy],()=>{
 for(const alpha of alphas)enemy.setBlendColor([255,255,255,alpha]);
},()=>true);
flash(180);const cached=enemy.surface;
flash(110,0);assert.equal(enemy.surface,enemy.bitmap.surface);assert.ok(!cached.destroyed());
flash(180);assert.equal(enemy.surface,cached);
flash(0);runtime.Sprite.batchEnemyFlashes([enemy],()=>{},()=>false);
assert.ok(cached.destroyed());enemy.destroy();
console.log('HUD replay, layer invalidation and enemy flash reuse passed.');
