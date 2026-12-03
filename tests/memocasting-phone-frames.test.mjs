import assert from 'node:assert/strict';
import test from 'node:test';
import {mountPhoneFrames,phoneFilmTime} from '../lib/memocasting-phone-frames.mjs';

test('phone film eases towards either scroll target and settles on the exact pose',()=>{
 for (const [initial,goal] of [[0,20],[20,3]]){
  let time=initial;
  for(let i=0;i<120;i++){
   const next=phoneFilmTime(time,goal,1/60);
   assert.ok(Math.abs(next-goal)<=Math.abs(time-goal));time=next;
  }
  assert.equal(time,goal);
 }
});

test('draws actual available tiles, holds the previous frame until decode, and releases sheets on exit',()=>{
 const images=[],calls=[];let ready=0,errors=0;
 const canvas={dataset:{},style:{},setAttribute(){},getContext:()=>({drawImage:(...a)=>calls.push(a)}),remove(){}};
 class FakeImage {
  constructor(){this.complete=false;this.naturalWidth=0;images.push(this);}
  removeAttribute(){this.src='';}
  finish(){this.complete=true;this.naturalWidth=2304;this.onload?.();}
 }
 const priorImage=globalThis.Image,priorDoc=globalThis.document;
 globalThis.Image=FakeImage;globalThis.document={createElement:()=>canvas};
 try{
  const player=mountPhoneFrames({append(){},classList:{add(){},remove(){}}},()=>ready++,()=>errors++);
  assert.equal(player.draw(0),null);
  images[0].finish();assert.equal(player.draw(0),0);
  assert.equal(player.draw(20),0);
  const last=images.find(x=>x.src.endsWith('frames-40.webp'));assert.ok(last);last.finish();
  assert.equal(player.draw(20),20);assert.equal(canvas.dataset.frame,'480');
  assert.equal(player.draw(10/24),20);
  images.find(x=>x.src.endsWith('frames-00.webp')).finish();
  assert.equal(player.draw(10/24),10/24);
  assert.deepEqual(calls.at(-1).slice(1,5),[1152,648,576,324]);
  const count=calls.length;player.draw(10/24);assert.equal(calls.length,count);
  player.dispose();assert.ok(images.every(x=>!x.src));assert.equal(ready,3);assert.equal(errors,0);
 }finally{
  if(priorImage===undefined)delete globalThis.Image;else globalThis.Image=priorImage;
  if(priorDoc===undefined)delete globalThis.document;else globalThis.document=priorDoc;
 }
});

