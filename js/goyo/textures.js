import * as THREE from "three";
import {renderer} from "./core/renderer.js";
import {rnd} from "./core/util.js";
export function canvasTex(w,h,draw,repeat,srgb){
  const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);
  const t=new THREE.CanvasTexture(c);if(srgb!==false)t.encoding=THREE.sRGBEncoding;
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
export function panoTex(cols){const t=canvasTex(2048,512,(c,w,h)=>{c.clearRect(0,0,w,h);
  const layer=(base,amps,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=4){let y=base;amps.forEach(a=>{y+=a[0]*Math.sin(Math.PI*2*a[1]*x/w+a[2]);});c.lineTo(x,y);}c.lineTo(w,h);c.fill();};
  layer(h*.42,[[38,3,1],[20,7,2],[6,23,.5]],cols[0]);layer(h*.55,[[30,4,3],[14,9,1],[5,31,2]],cols[1]);layer(h*.7,[[22,5,2],[10,13,4]],cols[2]);
  for(let i=0;i<260;i++){const x=rnd(0,w),b=h*.78+rnd(0,h*.2),ht=rnd(18,48);c.fillStyle=cols[3];c.beginPath();c.moveTo(x-ht*.28,b);c.lineTo(x,b-ht);c.lineTo(x+ht*.28,b);c.fill();}
  c.fillStyle=cols[3];c.fillRect(0,h*.92,w,h*.08);
},true);t.wrapT=THREE.ClampToEdgeWrapping;return t;}
export function skyTex(stops){return canvasTex(4,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);stops.forEach(s=>g.addColorStop(s[0],s[1]));c.fillStyle=g;c.fillRect(0,0,w,h);});}
export const skyNightTex=()=>canvasTex(2048,1024,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#070c22");g.addColorStop(.32,"#111b3e");g.addColorStop(.47,"#24305a");g.addColorStop(.5,"#2c3860");g.addColorStop(1,"#121829");c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<1600;i++){const y=rnd(0,h*.48),fade=Math.min(1,(h*.5-y)/(h*.14)),r=rnd(.5,1.4);c.fillStyle=`rgba(255,250,235,${rnd(.3,1)*fade})`;c.beginPath();c.arc(rnd(0,w),y,r,0,7);c.fill();}
  for(let i=0;i<40;i++){const x=rnd(0,w),y=rnd(h*.04,h*.38),gl=c.createRadialGradient(x,y,0,x,y,7);gl.addColorStop(0,"rgba(255,252,240,.95)");gl.addColorStop(1,"rgba(255,252,240,0)");c.fillStyle=gl;c.fillRect(x-7,y-7,14,14);}
});
export const grassTexture=()=>canvasTex(512,512,(c,w,h)=>{c.fillStyle="#4a5a34";c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.fillStyle=`hsla(${rnd(70,105)},${rnd(25,45)}%,${rnd(18,40)}%,.7)`;c.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(2,6));}
  for(let i=0;i<120;i++){c.fillStyle=`hsla(30,25%,${rnd(25,40)}%,.5)`;c.beginPath();c.ellipse(rnd(0,w),rnd(0,h),rnd(3,10),rnd(2,6),rnd(0,3),0,7);c.fill();}},true);
