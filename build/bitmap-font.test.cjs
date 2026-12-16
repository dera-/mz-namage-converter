require('./run-mz-tests.cjs');
const assert=require('node:assert/strict'),r=require('../src/tkool/index.ts');
const NativeFont=g.DynamicFont,created=[];
g.DynamicFont=class extends NativeFont{constructor(p){super(p);created.push(this);}};
try{
 const b=new r.Bitmap(240,70);b.fontSize=23;b.textColor='#12abcd';b.outlineColor='#121212';b.outlineWidth=0;
 b.measureTextWidth('検証ABC');b.drawText('検証ABC',0,0,230,40);
 const plain=created.filter(f=>f.size===23&&f.fontColor==='#12abcd');assert.equal(plain.length,1);assert.equal(plain[0].strokeWidth,0);
 b.outlineWidth=2;b.drawText('検証ABC',0,0,230,40);assert.equal(created.at(-1).strokeWidth,2);assert.equal(created.at(-1).size,23);
 b.fontSize=20;b.drawText('小文字',0,0,230,35);assert.equal(created.at(-1).size,20,'Do not shrink larger cached glyphs');
 console.log('Font fidelity: requested raster size, zero/nonzero outline width and shared measurement/drawing cache passed.');
}finally{g.DynamicFont=NativeFont;}
