// Generated from the 481 frames of the existing 24 fps Lithuanian mobile film.
const rate = 24, lastFrame = 480, perSheet = 12, columns = 4;
const width = 576, height = 324;
const directory = '/memocasting-homepage/v1/media/white-film-frames-e56bc6c8ddb4/';

export function phoneFilmTime(current, target, elapsed) {
 const dt = Math.min(.1, Math.max(0, elapsed));
 const distance = target-current;
 if (Math.abs(distance)<.45/rate) return target;
 return current+distance*(-Math.expm1(-dt/.1));
}

export function mountPhoneFrames(surface, onReady, onError) {
 const canvas = document.createElement('canvas');
 canvas.width=width;
 canvas.height=height;
 canvas.dataset.phoneFilm='';
 canvas.setAttribute('aria-hidden','true');
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none';
 const context=canvas.getContext('2d',{alpha:false});
 if (!context) return null;
 const sheets=new Map();
 let previous=-1, direction=1, wanted=-1, changedAt=0, fast=false, disposed=false;
 const drop=key=>{
   const image=sheets.get(key);
   image.onload=image.onerror=null;
   image.removeAttribute('src');
   sheets.delete(key);
 };
 function load(key){
   if(key<0||key>Math.floor(lastFrame/perSheet)||sheets.has(key)) return;
   const image=new Image();
   sheets.set(key,image);
   image.decoding='async';
   image.onload=()=>{if(!disposed)onReady();};
   image.onerror=()=>{if(!disposed)onError();};
   image.src=directory+'frames-'+String(key).padStart(2,'0')+'.webp';
 }
 return {
   draw(seconds){
     const frame=Math.min(lastFrame,Math.max(0,Math.round(seconds*rate)));
     const now=performance.now();
     if(wanted!==frame){
       if(wanted>=0){
         direction=Math.sign(frame-wanted);
         fast=Math.abs(frame-wanted)*1000/Math.max(1,now-changedAt)>32;
       }
       wanted=frame;
       changedAt=now;
     } else if(now-changedAt>160)fast=false;
     const key=Math.floor(frame/perSheet);
     for(const known of sheets.keys()){
       const distance=(known-key)*direction;
       if(distance < -1 || distance > (fast?2:1))drop(known);
     }
     load(key);
     if(fast){load(key+direction);load(key+2*direction);}
     const image=sheets.get(key);
     if(image.complete&&image.naturalWidth&&frame!==previous){
       const tile=frame%perSheet;
       context.drawImage(image,(tile%columns)*width,Math.floor(tile/columns)*height,width,height,0,0,width,height);
       if(previous<0){surface.append(canvas);surface.classList.add('is-ready');}
       previous=frame;
       canvas.dataset.frame=String(frame);
     }
     if(image.complete&&image.naturalWidth)load(key+direction);
     return previous<0?null:previous/rate;
   },
   dispose(){
     disposed=true;
     for(const key of sheets.keys())drop(key);
     canvas.remove();
     surface.classList.remove('is-ready');
   }
 };
}
