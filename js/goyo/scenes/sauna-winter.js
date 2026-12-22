/* 사우나 창밖 겨울 풍경. 사우나 고요 코드를 옮긴 것 */
import * as THREE from "three";
import {BufferGeometryUtils} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {rnd} from "../core/util.js";
import {renderer} from "../core/renderer.js";
import {canvasTex} from "../textures.js";
import {onNight} from "./night.js";
import {treeOn,winterOn} from "./season.js";

export const SNOW_MAX=480,SPARKLE_MAX=220,STAR_MAX=220;
const TREES=[{x:3.6,z:-7.6,h:3.3,r:1.2},{x:10,z:-4.7,h:3.2,r:1.15}];
export const TREE_BULBS=90,BULB_MAX=TREE_BULBS*TREES.length;
const CX=1.5,CZ=-1,TH0=.55,THL=3.55,GROUND=-.4;
const outside=(x,z)=>x>6.4||z<-5.4;
const inArc=(x,z)=>{let a=Math.atan2(x-CX,z-CZ);if(a<0)a+=Math.PI*2;return a>=TH0+.05&&a<=TH0+THL-.05;};
const polar=(a,d)=>[CX+Math.sin(a)*d,CZ+Math.cos(a)*d];

const FOG={wFogColor:{value:new THREE.Color(0xe3e8ee)},wFogDensity:{value:.014}};
const FOG_DAY={c:0xe3e8ee,d:.008},FOG_NIGHT={c:0x0d1428,d:.019};
function withFog(m){m.fog=true;m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,FOG);
  sh.fragmentShader="uniform vec3 wFogColor;\nuniform float wFogDensity;\n"+sh.fragmentShader.replace("#include <fog_fragment>",
    "#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,wFogColor,1.0-exp(-wFogDensity*fogDepth));\n#endif");};return m;}
const basic=(o,fog=true)=>{const m=new THREE.MeshBasicMaterial({fog:false,...o});m.toneMapped=false;return fog?withFog(m):m;};
const tinted=[];
const tint=(mat,day,night)=>{tinted.push({mat,day:new THREE.Color(day),night:new THREE.Color(night)});return mat;};

let skyDay,skyNight,groundTex,flakeTex,haloTex,poolTex,blobTex,frostTex;
function* drawTex(w,h,draw,repeat,srgb){const t=canvasTex(w,h,()=>{},repeat,srgb);yield* draw(t.image.getContext("2d"),w,h);t.needsUpdate=true;return t;}
const skyTex=(stops)=>canvasTex(4,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);stops.forEach(([p,col])=>g.addColorStop(p,col));c.fillStyle=g;c.fillRect(0,0,w,h);},false);
function ridgeFn(seed,w,h){const P=[];let x=-80;while(x<w+80){const pw=rnd(160,330);P.push({x:x+pw/2,hw:pw/2,ht:rnd(.32,.62)*h});x+=pw*rnd(.55,.8);}
  return X=>{let y=h;for(const p of P){const d=Math.abs(X-p.x)/p.hw;if(d<1){const k=(1-d);y=Math.min(y,h-p.ht*(k*.88+.12*k*k)+Math.sin(X*.09+seed)*3+Math.sin(X*.031+seed*2)*6);}}return Math.min(y,h*.86+Math.sin(X*.01+seed)*8);};}
function* mountainTex(seed){const w=2048,h=512;const top=ridgeFn(seed,w,h);
  const col=yield* drawTex(w,h,function*(c){c.fillStyle="#e4eaf1";c.fillRect(0,0,w,h);
    for(let X=0;X<w;X++){const y=top(X);const snow=y+44+Math.sin(X*.05+seed)*16+Math.sin(X*.17+seed*3)*7;
      const slope=top(X+2)-top(X-2);c.fillStyle=slope>0?"#f6f8fb":"#c3cfdf";c.fillRect(X,y,1,snow-y);
      const g=c.createLinearGradient(0,snow,0,h);g.addColorStop(0,slope>0?"#6c819b":"#55687f");g.addColorStop(1,"#8ea1b8");c.fillStyle=g;c.fillRect(X,snow,1,h-snow);
      if(X%128===127)yield;}
    for(let i=0;i<420;i++){if(i%140===139)yield;const X=rnd(0,w),y=top(X)+rnd(40,150);if(y>h*.9)continue;const lit=top(X+2)-top(X-2)>0;
      c.fillStyle=lit?"rgba(238,243,249,.9)":"rgba(196,209,226,.85)";c.beginPath();c.ellipse(X,y,rnd(4,14),rnd(1.2,3),rnd(-.3,.3),0,7);c.fill();}});
  yield;
  const alpha=canvasTex(w,h,(c)=>{c.fillStyle="#000";c.fillRect(0,0,w,h);c.fillStyle="#fff";c.beginPath();c.moveTo(0,h);for(let X=0;X<=w;X+=2)c.lineTo(X,top(X));c.lineTo(w,h);c.fill();},false,false);
  return {col,alpha};}
function* hillTex(seed){const w=2048,h=512;const base=X=>h*.5+Math.sin(X*.0042+seed)*46+Math.sin(X*.013+seed*2)*18;
  const trees=[];for(let i=0;i<260;i++){const X=rnd(0,w);trees.push({X,y:base(X)+rnd(-6,40),s:rnd(14,46)});}trees.sort((a,b)=>a.y-b.y);
  for(const t of trees){t.lv=[];const n=Math.round(7+t.s/8);for(let k=0;k<n;k++){const q=k/(n-1);t.lv.push({y:t.y-t.s*(.12+.86*q),w:t.s*.36*Math.pow(1-q,.9)*rnd(.75,1.15)+t.s*.03,d:t.s*rnd(.07,.12),sl:rnd(.5,.9),sr:rnd(.5,.9)});}}
  const pine=(c,t,fill,snow)=>{c.fillStyle=fill;c.fillRect(t.X-t.s*.02,t.y-t.s*.2,t.s*.04,t.s*.22);
    for(const L of t.lv){c.beginPath();c.moveTo(t.X,L.y-L.d*1.6);c.lineTo(t.X-L.w,L.y+L.d);c.lineTo(t.X-L.w*.55,L.y+L.d*.35);c.lineTo(t.X-L.w*.35,L.y+L.d*.8);c.lineTo(t.X,L.y+L.d*.2);
      c.lineTo(t.X+L.w*.35,L.y+L.d*.8);c.lineTo(t.X+L.w*.55,L.y+L.d*.35);c.lineTo(t.X+L.w,L.y+L.d);c.closePath();c.fill();}
    c.beginPath();c.moveTo(t.X,t.y-t.s*1.08);c.lineTo(t.X-t.s*.05,t.y-t.s*.9);c.lineTo(t.X+t.s*.05,t.y-t.s*.9);c.fill();
    if(snow){c.strokeStyle=snow;c.lineCap="round";for(const L of t.lv){c.lineWidth=Math.max(1,t.s*.035);c.beginPath();
      c.moveTo(t.X-L.w*.15,L.y-L.d*.9);c.lineTo(t.X-L.w*L.sl,L.y+L.d*.55);c.moveTo(t.X+L.w*.15,L.y-L.d*.9);c.lineTo(t.X+L.w*L.sr*.8,L.y+L.d*.45);c.stroke();}c.fillStyle=fill;}};
  const col=yield* drawTex(w,h,function*(c){const g=c.createLinearGradient(0,h*.35,0,h);g.addColorStop(0,"#f3f5f8");g.addColorStop(1,"#dde5ee");c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let X=0;X<w;X+=3){const s=base(X+20)-base(X-20);if(s>2){c.fillStyle=`rgba(150,170,200,${Math.min(.35,s*.02)})`;c.fillRect(X,base(X),3,h-base(X));}}
    for(let i=0;i<trees.length;i++){if(i%40===0)yield;pine(c,trees[i],`hsl(${rnd(150,175)},${rnd(10,22)}%,${rnd(18,28)}%)`,"rgba(238,243,248,.95)");}});
  const alpha=yield* drawTex(w,h,function*(c){c.fillStyle="#000";c.fillRect(0,0,w,h);c.fillStyle="#fff";c.beginPath();c.moveTo(0,h);for(let X=0;X<=w;X+=2)c.lineTo(X,base(X));c.lineTo(w,h);c.fill();
    for(let i=0;i<trees.length;i++){if(i%90===0)yield;pine(c,trees[i],"#fff",null);}},false,false);
  return {col,alpha};}
const makeGroundTex=()=>{const t=canvasTex(256,256,(c,w,h)=>{c.fillStyle="#eef2f6";c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.fillStyle=`rgba(${rnd(0,1)<.5?200:255},${rnd(0,1)<.5?212:255},230,${rnd(.05,.14)})`;c.beginPath();c.ellipse(rnd(0,w),rnd(0,h),rnd(6,26),rnd(2,6),rnd(0,3),0,7);c.fill();}},true);
  t.repeat.set(30,30);return t;};
const dotTex=(core,mid=200)=>canvasTex(64,64,(c,w,h)=>{c.fillStyle="#000";c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,"rgb(255,255,255)");g.addColorStop(core,`rgb(${mid},${mid},${mid})`);g.addColorStop(1,"rgb(0,0,0)");c.fillStyle=g;c.fillRect(0,0,w,h);},false,false);
const makeFrostTex=()=>drawTex(512,256,function*(c,w,h){c.fillStyle="#000";c.fillRect(0,0,w,h);
  const edge=(x,y)=>Math.min(1,Math.min(x,w-x)/(w*.16),y/(h*.22),(h-y)/(h*.38));
  for(let i=0;i<2600;i++){if(i%650===649)yield;const x=rnd(0,w),y=rnd(0,h),e=edge(x,y);if(e>=1||rnd(0,1)<Math.sqrt(e))continue;
    const a=rnd(0,6.3),L=rnd(3,11)*(1-e*.7);c.strokeStyle=`rgba(255,255,255,${rnd(.3,.75)*(1-e)*(1-e)})`;c.lineWidth=rnd(.6,1.4);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c.moveTo(x+Math.cos(a)*L*.5,y+Math.sin(a)*L*.5);c.lineTo(x+Math.cos(a+.7)*L*.9,y+Math.sin(a+.7)*L*.9);c.stroke();}
  const g=c.createLinearGradient(0,h,0,h*.6);g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,w,h);},false,false);

const SUN=new THREE.Vector3(-.35,.75,.55).normalize();
function shade(geo,color,lo=.5){const n=geo.attributes.normal,cnt=n.count,arr=new Float32Array(cnt*3),c=new THREE.Color(color),v=new THREE.Vector3();
  for(let i=0;i<cnt;i++){v.fromBufferAttribute(n,i);const k=lo+(1-lo)*Math.max(0,v.dot(SUN));arr[i*3]=c.r*k;arr[i*3+1]=c.g*k;arr[i*3+2]=c.b*(k*.85+.15);}
  geo.setAttribute("color",new THREE.BufferAttribute(arr,3));if(geo.attributes.uv)geo.deleteAttribute("uv");return geo.index?geo.toNonIndexed():geo;}
const merge=parts=>BufferGeometryUtils.mergeBufferGeometries(parts);
function pineGeo({h=4,r=1.2,tiers=5,snowy=.85,green=0x243d30,snow=0xeef3f8,trunk=0x4b3526}){const parts=[];
  const tr=new THREE.CylinderGeometry(r*.09,r*.12,h*.2,6);tr.translate(0,h*.1,0);parts.push(shade(tr,trunk));
  for(let i=0;i<tiers;i++){const t=i/tiers,rr=r*(1-t*.78),hh=h*.36*(1-t*.35),y=h*.14+h*.8*t;
    const g=new THREE.ConeGeometry(rr,hh,9,1,true);g.rotateY(rnd(0,1));g.translate(0,y+hh/2,0);parts.push(shade(g,green));
    if(snowy){const s=new THREE.ConeGeometry(rr*snowy*.9,hh*.62,9,1,true);s.rotateY(rnd(0,1));s.translate(0,y+hh*.69+.01,0);parts.push(shade(s,snow));}}
  return merge(parts);}
function* branchy({h=5,R=1.5,tiers=10,snow=.8,green=0x223a2c,young=false}){const parts=[];const v=new THREE.Vector3(),nv=new THREE.Vector3();
  const paint=(geo,color,len,lo,jit)=>{const pos=geo.attributes.position,n=geo.attributes.normal,arr=new Float32Array(pos.count*3),c=new THREE.Color(color);
    for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);nv.fromBufferAttribute(n,i);const sun=lo+(1-lo)*Math.max(0,nv.dot(SUN));
      const tip=len?.62+.5*Math.min(1,Math.hypot(v.x,v.z)/len):1;const k=sun*tip*jit;arr[i*3]=c.r*k;arr[i*3+1]=c.g*k;arr[i*3+2]=c.b*(k*.85+.15);}
    geo.setAttribute("color",new THREE.BufferAttribute(arr,3));if(geo.attributes.uv)geo.deleteAttribute("uv");return geo.index?geo.toNonIndexed():geo;};
  const tr=new THREE.CylinderGeometry(R*.02,R*.055,h*.8,6);tr.translate(0,h*.4,0);parts.push(paint(tr,0x2e2a22,0,.5,1));
  for(let i=0;i<tiers;i++){yield;const t=i/(tiers-1),y=h*(.14+.78*t)+rnd(-.05,.05)*h/tiers;
    const L=Math.max(.26,R*(.12+.88*Math.pow(1-t,.9))*rnd(.85,1.08)),nb=Math.round(9+7*(1-t)),off=rnd(0,6.3);
    for(let b=0;b<nb;b++){const ang=off+b/nb*Math.PI*2+rnd(-.22,.22),len=L*rnd(.78,1.12),droop=.22+.3*(1-t)+rnd(-.08,.1),jit=rnd(.82,1.12);
      const g=new THREE.ConeGeometry(len*.36,len,4,1,true);g.scale(.5,1,1);g.translate(0,len/2,0);g.rotateZ(-Math.PI/2-droop);g.rotateY(ang);g.translate(0,y,0);
      parts.push(paint(g,green,len,.42,jit));
      if(snow&&rnd(0,1)<.92){const sl=len*rnd(.7,.95)*snow;const sg=new THREE.ConeGeometry(sl*.3,sl,4,1,true);sg.scale(.32,1,1);sg.translate(0,sl/2+len*.04,0);
        sg.rotateZ(-Math.PI/2-droop+.06);sg.translate(0,len*.07+.02,0);sg.rotateY(ang+rnd(-.08,.08));sg.translate(0,y,0);parts.push(paint(sg,0xf1f5fa,0,.62,rnd(.95,1.03)));}}}
  const top=new THREE.ConeGeometry(R*.15,h*.16,6);top.translate(0,h*.94,0);parts.push(paint(top,green,0,.45,1));
  if(snow){const tc=new THREE.ConeGeometry(R*.09,h*.07,6);tc.translate(0,h*.99,0);parts.push(paint(tc,0xf1f5fa,0,.6,1));}
  yield;return merge(parts);}
const hash=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};
function bake(geo,M,col,lo=.5){if(M)geo.applyMatrix4(M);const n=geo.attributes.normal,cnt=n.count,arr=new Float32Array(cnt*3),v=new THREE.Vector3(),c=new THREE.Color();
  for(let i=0;i<cnt;i++){v.fromBufferAttribute(n,i);c.set(typeof col==="function"?col(i):col);const k=lo+(1-lo)*Math.max(0,v.dot(SUN));arr[i*3]=c.r*k;arr[i*3+1]=c.g*k;arr[i*3+2]=c.b*(k*.85+.15);}
  geo.setAttribute("color",new THREE.BufferAttribute(arr,3));if(geo.attributes.uv)geo.deleteAttribute("uv");return geo.index?geo.toNonIndexed():geo;}
const CAB={W:3,D:2.4,r:.13,step:.235,n:8,WH:2,pitch:.55,T:.12,eave:.38,front:.5};
CAB.x0=CAB.W/2+CAB.r;CAB.k=Math.tan(CAB.pitch);CAB.E=CAB.x0+CAB.eave;CAB.zf=CAB.D/2+CAB.r;CAB.RL=CAB.D+CAB.front*2;
CAB.WIN=[-.98,.98];CAB.winY=1.05;
function* cabinGeo(M,seed){const body=[],win=[];const {W,D,r,step,n,WH,k,T,E,x0,zf,RL}=CAB;
  const C={log:0x6e4b33,end:0xc99d6c,inner:0x34241a,trim:0xe8e0d0,door:0x8a3829,shut:0x37503f,roof:0x3d2b20,gable:0x5c3e2a,batten:0x46301f,stone:0x7c756e,snow:0xf1f5fa,ice:0xd9e7f4,knob:0xd9b45c,dark:0x2a2a2e};
  const box=(w,h,d,x,y,z,col,lo=.5)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);body.push(bake(g,M,col,lo));};
  const lump=(x,y,z,sx,sy,sz,col=C.snow,lo=.6)=>{const g=new THREE.SphereGeometry(1,7,4);g.scale(sx,sy,sz);g.translate(x,y,z);body.push(bake(g,M,col,lo));};
  let li=seed*31;const log=(len,rad,axis,x,y,z)=>{const g=new THREE.CylinderGeometry(rad,rad,len,6,1);if(axis==="x")g.rotateZ(Math.PI/2);else g.rotateX(Math.PI/2);g.translate(x,y,z);
    const j=.84+.26*hash(li++),wood=new THREE.Color(C.log).multiplyScalar(j),end=new THREE.Color(C.end).multiplyScalar(.9+.15*hash(li++));body.push(bake(g,M,i=>i<14?wood:end,.42));};
  box(W,WH-.05,D,0,(WH-.05)/2,0,C.inner,.6);
  for(let i=0;i<n;i++){const y=r+i*step;log(W+.44,r,"x",0,y,D/2);log(W+.44,r,"x",0,y,-D/2);
    const ys=y+step/2;log(D+.44,r,"z",W/2,ys,0);log(D+.44,r,"z",-W/2,ys,0);if(i%3===2)yield;}
  const tri=new THREE.Shape([new THREE.Vector2(-x0,WH-.14),new THREE.Vector2(x0,WH-.14),new THREE.Vector2(0,WH+x0*k-.04)]);
  [1,-1].forEach(s=>{const g=new THREE.ExtrudeGeometry(tri,{depth:.12,bevelEnabled:false});g.translate(0,0,s*D/2-.06);body.push(bake(g,M,C.gable,.45));
    [-1.38,-.95,-.5,.5,.95,1.38].forEach(x=>{const top=WH+(x0-Math.abs(x))*k-.06;if(s<0||Math.abs(x)>.3)box(.05,top-(WH-.12),.03,x,(top+WH-.12)/2,s*(D/2+.07),C.batten,.45);});});
  yield;
  [1,-1].forEach(s=>{const L=E/Math.cos(CAB.pitch)+.06,g=new THREE.BoxGeometry(L,T,RL);g.rotateZ(-s*CAB.pitch);
    const mx=s*E/2,my=WH+(x0-E/2)*k;g.translate(mx+s*Math.sin(CAB.pitch)*T/2,my+Math.cos(CAB.pitch)*T/2,0);body.push(bake(g,M,C.roof,.45));});
  const yt=x=>WH+(x0-Math.abs(x))*k+T/Math.cos(CAB.pitch),S=.27,pts=[];
  pts.push([E,yt(E)-.03],[0,yt(0)-.03],[-E,yt(-E)-.03]);
  const lip=s=>[[s*(E+.03),yt(E)-.1],[s*(E+.11),yt(E)-.05],[s*(E+.13),yt(E)+.08],[s*(E-.02),yt(E)+.21]];
  const topSide=s=>[[s*1.45,yt(1.45)+S*.95],[s*.9,yt(.9)+S*1.05],[s*.4,yt(.4)+S]];
  pts.push(...lip(-1),...topSide(-1),[0,yt(0)+S*.6],...topSide(1).reverse(),...lip(1).reverse());
  const sg=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y))),{depth:RL-.02,bevelEnabled:true,bevelThickness:.09,bevelSize:.05,bevelSegments:2,steps:1});
  sg.translate(0,0,-(RL-.02)/2);body.push(bake(sg,M,C.snow,.55));
  yield;
  [1,-1].forEach(s=>{for(let i=0;i<9;i++){const len=.1+.22*hash(seed*7+i*3+(s>0?50:0));const g=new THREE.ConeGeometry(.032,len,4,1,true);g.rotateX(Math.PI);
    g.translate(s*(E+.02),WH-(E-x0)*k-len/2+.02,-RL/2+.25+i*(RL-.5)/8);body.push(bake(g,M,C.ice,.75));}});
  const chx=.85,chz=-.55,chTop=WH+x0*k+.55;box(.44,chTop-2.1,.44,chx,(chTop+2.1)/2,chz,C.stone,.5);box(.54,.1,.54,chx,chTop+.03,chz,0x5a544f,.5);
  {const g=new THREE.SphereGeometry(.3,8,3,0,Math.PI*2,0,Math.PI/2);g.scale(1,.5,1);g.translate(chx,chTop+.07,chz);body.push(bake(g,M,C.snow,.6));}
  const dw=.66,dh=1.3,dz=zf+.01;box(dw,dh,.05,0,.06+dh/2,dz,C.door,.5);[-.11,.11].forEach(x=>box(.02,dh-.12,.02,x,.06+dh/2,dz+.03,0x5e2219,.5));
  box(.05,.05,.04,.22,.68,dz+.04,C.knob,.6);box(.07,dh+.07,.08,-dw/2-.035,.06+dh/2,dz+.01,C.trim);box(.07,dh+.07,.08,dw/2+.035,.06+dh/2,dz+.01,C.trim);box(dw+.21,.08,.09,0,.06+dh+.04,dz+.01,C.trim);
  lump(0,0,zf+.22,.55,.13,.3);
  box(.04,.12,.08,.55,1.6,zf+.04,C.dark,.6);{const g=new THREE.BoxGeometry(.1,.15,.1);g.translate(.55,1.6,zf+.12);win.push(g);}box(.13,.03,.13,.55,1.69,zf+.12,C.dark,.6);
  yield;
  const ww=.5,wh=.56,y0=CAB.winY;
  CAB.WIN.forEach(x=>{const g=new THREE.PlaneGeometry(ww,wh);g.translate(x,y0,zf+.012);win.push(g);
    box(ww+.14,.07,.08,x,y0+wh/2+.035,zf+.03,C.trim);box(ww+.14,.07,.08,x,y0-wh/2-.035,zf+.03,C.trim);box(.07,wh,.08,x-ww/2-.035,y0,zf+.03,C.trim);box(.07,wh,.08,x+ww/2+.035,y0,zf+.03,C.trim);
    box(.035,wh,.03,x,y0,zf+.025,C.trim);box(ww,.035,.03,x,y0,zf+.025,C.trim);
    box(ww+.24,.05,.16,x,y0-wh/2-.09,zf+.07,C.trim);lump(x,y0-wh/2-.06,zf+.08,ww/2+.1,.05,.08);
    [-1,1].forEach(s=>box(.2,wh+.12,.03,x+s*(ww/2+.18),y0,zf+.02,C.shut,.5));});
  {const ay=WH+.48,aw=.3;const g=new THREE.PlaneGeometry(aw,aw);g.translate(0,ay,D/2+.075);win.push(g);
    box(aw+.12,.06,.06,0,ay+aw/2+.03,D/2+.09,C.trim);box(aw+.12,.06,.06,0,ay-aw/2-.03,D/2+.09,C.trim);box(.06,aw,.06,-aw/2-.03,ay,D/2+.09,C.trim);box(.06,aw,.06,aw/2+.03,ay,D/2+.09,C.trim);
    box(.03,aw,.03,0,ay,D/2+.085,C.trim);box(aw,.03,.03,0,ay,D/2+.085,C.trim);}
  yield;
  [[-1.86,.1],[-2.07,.1],[-2.28,.1],[-1.96,.28],[-2.17,.28],[-2.07,.46]].forEach(([x,y])=>log(.85,.1,"z",x,y,.25));lump(-2.07,.56,.25,.2,.07,.45);
  [[-1.25,zf+.08,.42,.3],[1.3,zf+.08,.45,.28],[-1.75,zf,.3,.36],[1.75,zf,.32,.38]].forEach(([x,z,sx,sz])=>lump(x,0,z,sx,.3,sz));
  [-1.1,0,1.1].forEach((x,i)=>lump(x,0,-D/2-.12,.62,[.3,.36,.3][i],.32));
  [-.75,.35,.95].forEach(z=>lump(W/2+.17,0,z,.3,.32,.55));[-.75].forEach(z=>lump(-W/2-.17,0,z,.3,.3,.5));
  [[1,-1],[-1,-1]].forEach(([sx,sz])=>lump(sx*(W/2+.1),0,sz*(D/2+.1),.4,.36,.4));
  yield;return {body:merge(body),win:merge(win.map(g=>{g.applyMatrix4(M);g.deleteAttribute("uv");return g.index?g.toNonIndexed():g;}))};}
function lampGeo(){const p=[];const pole=new THREE.CylinderGeometry(.05,.07,2.6,6);pole.translate(0,1.3,0);p.push(shade(pole,0x23262c,.6));
  const cap=new THREE.ConeGeometry(.24,.22,4);cap.rotateY(Math.PI/4);cap.translate(0,2.98,0);p.push(shade(cap,0xeef3f8,.6));
  const base=new THREE.CylinderGeometry(.12,.14,.25,6);base.translate(0,.12,0);p.push(shade(base,0x23262c,.6));return merge(p);}
function fenceGeo(len){const p=[];const n=Math.max(2,Math.round(len/1.25));for(let i=0;i<=n;i++){const x=-len/2+len*i/n;
    const post=new THREE.BoxGeometry(.09,.95,.09);post.translate(x,.47,0);p.push(shade(post,0x5b4532,.5));
    const cap=new THREE.BoxGeometry(.14,.07,.14);cap.translate(x,.98,0);p.push(shade(cap,0xf1f5fa,.6));}
  [.38,.74].forEach(y=>{const r=new THREE.BoxGeometry(len,.07,.05);r.translate(0,y,0);p.push(shade(r,0x5b4532,.5));const s=new THREE.BoxGeometry(len,.04,.08);s.translate(0,y+.055,0);p.push(shade(s,0xf1f5fa,.6));});
  return merge(p);}

let root,treeRoot,oldViews=[],isNight=false,ready=false,building=false;
const frostMats=[];
const glows=[];const nightOnly=[];let snow=null,bulbs=null,sparkle=null,stars=null,starMat=null;
const LIGHTS=[];
function points(n,at,tex,size,color,{blend,fog=false}={}){const pos=new Float32Array(n*3),col=new Float32Array(n*3),c=new THREE.Color(color);
  for(let i=0;i<n;i++){const p=at(i);pos.set(p,i*3);col.set([c.r,c.g,c.b],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("color",new THREE.BufferAttribute(col,3));
  let m=new THREE.PointsMaterial({size,sizeAttenuation:true,alphaMap:tex,transparent:true,depthWrite:false,vertexColors:true,fog:false,blending:blend||THREE.NormalBlending});m.toneMapped=false;if(fog)m=withFog(m);
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;return {pts,pos,col,base:c,n};}
function decals(list,tex,color,opacity,blend,fog){const m=basic({color,alphaMap:tex,transparent:true,depthWrite:false,opacity,blending:blend||THREE.NormalBlending},fog);
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const im=new THREE.InstancedMesh(g,m,list.length);const o=new THREE.Object3D();
  list.forEach(([x,z,sx,sz,ry],i)=>{o.position.set(x,GROUND+.015+i*.0004,z);o.rotation.set(0,ry||0,0);o.scale.set(sx,1,sz);o.updateMatrix();im.setMatrixAt(i,o.matrix);});im.renderOrder=1;return im;}

export function buildWinterView(add,old){
  oldViews=old;root=new THREE.Group();root.name="winterView";root.visible=false;add(root);
  setWinterView({winter:winterOn(),tree:treeOn()});
  return root;}
export function* winterJob(){if(building||ready||!root)return;building=true;
  yield* winterSteps();building=false;ready=true;onNight(setWinterNight);setWinterView({});}
function* winterSteps(){
  skyDay=skyTex([[0,"#7f95b0"],[.3,"#b7c4d3"],[.46,"#dfe5ec"],[.52,"#e3e8ee"],[1,"#e3e8ee"]]);
  skyNight=skyTex([[0,"#03060f"],[.3,"#08102a"],[.46,"#111b38"],[.52,"#0d1428"],[1,"#0d1428"]]);
  flakeTex=dotTex(.35);haloTex=dotTex(.08,150);poolTex=dotTex(.3,120);blobTex=dotTex(.45,170);yield;
  groundTex=makeGroundTex();yield;
  frostTex=yield* makeFrostTex();yield;
  const skyMat=basic({map:skyDay,side:THREE.BackSide,depthWrite:false},false);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(95,24,16),skyMat);sky.position.set(CX,0,CZ);sky.renderOrder=-2;root.add(sky);tinted.push({mat:skyMat,skyDay,skyNight});
  stars=points(STAR_MAX,()=>{const a=TH0+rnd(0,THL),e=rnd(.12,1.1),r=90;return [CX+Math.sin(a)*Math.cos(e)*r,Math.sin(e)*r,CZ+Math.cos(a)*Math.cos(e)*r];},flakeTex,.55,0xdfe8ff);
  for(let i=0;i<STAR_MAX;i++){const k=rnd(.25,1);stars.col[i*3]*=k;stars.col[i*3+1]*=k;stars.col[i*3+2]*=k;}root.add(stars.pts);nightOnly.push(stars.pts);
  const arc=(r,hgt,y,tex,day,night)=>{const m=tint(basic({map:tex.col,alphaMap:tex.alpha,alphaTest:.5,side:THREE.BackSide}),day,night);
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,hgt,64,1,true,TH0,THL),m);mesh.position.set(CX,y,CZ);root.add(mesh);return mesh;};
  yield;arc(88,52,GROUND+22,yield* mountainTex(1.7),0xdfe6f0,0x6a7aa4);
  yield;arc(70,34,GROUND+13,yield* mountainTex(4.3),0xffffff,0x5b6c94);
  yield;arc(46,15,GROUND+5.6,yield* hillTex(2.2),0xffffff,0x5d6c94);yield;
  const gm=tint(basic({map:groundTex}),0xffffff,0x56648c);const gr=new THREE.Mesh(new THREE.CircleGeometry(92,48),gm);gr.rotation.x=-Math.PI/2;gr.position.set(CX,GROUND,CZ);root.add(gr);

  const CABINS=[{x:-4.2,z:-23,ry:.25,s:.9},{x:21,z:3.5,ry:-1.25},{x:15,z:-17,ry:-.5,s:.8}];
  const LAMPS=[[-.6,-9.4],[-4.6,-14.5],[9.6,-1.2],[13.4,-6.2],[16,2.6]];
  const FENCES=[{x:-.8,z:-6.6,len:5,ry:0},{x:8.2,z:.6,len:4.6,ry:Math.PI/2},{x:8.6,z:-6.4,len:3.4,ry:.7}];
  const busy=[...CABINS.map(c=>[c.x,c.z,3.6]),...LAMPS.map(([x,z])=>[x,z,1.2]),...FENCES.map(f=>[f.x,f.z,f.len/2+.6]),...TREES.map(t=>[t.x,t.z,3])];
  const ang=(x,z)=>Math.atan2(x-CX,z-CZ),dist=(x,z)=>Math.hypot(x-CX,z-CZ);
  const sights=[...CABINS.map(c=>[ang(c.x,c.z),dist(c.x,c.z),.16]),...TREES.map(t=>[ang(t.x,t.z),dist(t.x,t.z)+2,.14])];
  const lanes=TREES.filter(t=>t.x>6).map(t=>[-4.5,-1,t.x,t.z]);
  const offLane=(x,z)=>lanes.every(([ax,az,bx,bz])=>{const dx=bx-ax,dz=bz-az,q=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-dx*q,z-az-dz*q)>1.6||q>=1;});
  const clearSight=(x,z)=>offLane(x,z)&&sights.every(([a,d,w])=>{let da=Math.abs(ang(x,z)-a);if(da>Math.PI)da=Math.PI*2-da;return da>w||dist(x,z)>d;});
  const free=(x,z,pad=0)=>clearSight(x,z)&&busy.every(([bx,bz,r])=>Math.hypot(x-bx,z-bz)>r+pad);
  const tall=yield* branchy({h:6.2,R:1.6,tiers:20,snow:.95}),mid=yield* branchy({h:4.6,R:1.7,tiers:16,snow:1,green:0x26402f}),young=yield* branchy({h:2.6,R:1.1,tiers:11,snow:.7,green:0x2a4632});
  const pineMat=tint(basic({vertexColors:true}),0xffffff,0x5a6a92);
  const spots=[];const tryAdd=(x,z,s)=>{if(outside(x,z)&&inArc(x,z)&&free(x,z,s*1.2)&&spots.every(p=>Math.hypot(p[0]-x,p[1]-z)>(p[2]+s)*.9))spots.push([x,z,s]);};
  for(let c=0;c<7;c++){const [cx,cz]=polar(TH0+rnd(.1,THL-.1),rnd(11,32));const n=Math.round(rnd(2,5));for(let k=0;k<n;k++)tryAdd(cx+rnd(-3.4,3.4),cz+rnd(-3.4,3.4),rnd(.6,1.35));}
  for(let k=0;k<10;k++){const [x,z]=polar(TH0+rnd(.05,THL-.05),rnd(8,34));tryAdd(x,z,rnd(.5,1.1));}
  const inst=(geo,list)=>{const im=new THREE.InstancedMesh(geo,pineMat,Math.max(1,list.length));const o=new THREE.Object3D();
    list.forEach(([x,z,s],i)=>{o.position.set(x,GROUND,z);o.rotation.set(0,rnd(0,6.3),0);o.scale.set(s,s*rnd(.85,1.2),s);o.updateMatrix();im.setMatrixAt(i,o.matrix);});im.count=list.length;root.add(im);};
  inst(young,spots.filter(p=>p[2]<.75).map(([x,z,k])=>[x,z,k*1.6]));const big=spots.filter(p=>p[2]>=.75);inst(tall,big.filter((_,i)=>i%2===0));inst(mid,big.filter((_,i)=>i%2===1));
  const sh=spots.map(([x,z,s])=>[x+.9*s,z-1.2*s,2.4*s,4.2*s,-.55]).concat(CABINS.map(c=>[c.x+.8,c.z-1.6,4.6*(c.s||1),5.2*(c.s||1),-.5]));
  const shadows=decals(sh,blobTex,0x7d8cab,.5,THREE.NormalBlending,true);root.add(shadows);tinted.push({mat:shadows.material,day:new THREE.Color(0x7d8cab),night:new THREE.Color(0x05080f),op:[.5,.35]});
  const cm=tint(basic({vertexColors:true}),0xffffff,0x56648a),winMat=tint(basic({color:0xffc070},false),0x8a7a66,0xffae5c);const winPos=[],cBody=[],cWin=[];
  for(let ci=0;ci<CABINS.length;ci++){const c=CABINS[ci],M=new THREE.Matrix4().compose(new THREE.Vector3(c.x,GROUND,c.z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),c.ry),new THREE.Vector3().setScalar(c.s||1));
    const g=yield* cabinGeo(M,ci+1);cBody.push(g.body);cWin.push(g.win);
    CAB.WIN.forEach(wx=>winPos.push(new THREE.Vector3(wx,CAB.winY,CAB.zf+.15).applyMatrix4(M)));
    const front=new THREE.Vector3(0,0,2.4).applyMatrix4(M);LIGHTS.push([front.x,front.z,3.2]);}
  root.add(new THREE.Mesh(merge(cBody),cm),new THREE.Mesh(merge(cWin),winMat));yield;
  const lg=lampGeo(),lm=tint(basic({vertexColors:true}),0xffffff,0x56648a);const lamps=new THREE.InstancedMesh(lg,lm,LAMPS.length);const o=new THREE.Object3D();
  LAMPS.forEach(([x,z],i)=>{o.position.set(x,GROUND,z);o.rotation.set(0,0,0);o.scale.setScalar(1);o.updateMatrix();lamps.setMatrixAt(i,o.matrix);LIGHTS.push([x,z,3.4]);});root.add(lamps);
  const lampBulb=new THREE.InstancedMesh(new THREE.BoxGeometry(.26,.32,.26),tint(basic({color:0xffd9a0},false),0x9a8f80,0xffcf8a),LAMPS.length);
  LAMPS.forEach(([x,z],i)=>{o.position.set(x,GROUND+2.72,z);o.updateMatrix();lampBulb.setMatrixAt(i,o.matrix);});root.add(lampBulb);
  const lampHalo=points(LAMPS.length,i=>[LAMPS[i][0],GROUND+2.72,LAMPS[i][1]],haloTex,2.2,0xff9d4a,{blend:THREE.AdditiveBlending});
  const winHalo=points(winPos.length,i=>winPos[i].toArray(),haloTex,1.5,0xff8f3a,{blend:THREE.AdditiveBlending});
  root.add(lampHalo.pts,winHalo.pts);glows.push({pts:lampHalo.pts,day:.5,night:2.2,op:[.2,.9]},{pts:winHalo.pts,day:.4,night:1.8,op:[.15,.8]});
  const pools=decals(LIGHTS.map(([x,z,r])=>[x,z,r*2,r*2,0]),poolTex,0xffb46a,.85,THREE.AdditiveBlending,false);root.add(pools);nightOnly.push(pools);
  const fm=tint(basic({vertexColors:true}),0xffffff,0x56648a);
  FENCES.forEach(f=>{const m=new THREE.Mesh(fenceGeo(f.len),fm);m.position.set(f.x,GROUND,f.z);m.rotation.y=f.ry;root.add(m);});
  const spk=[];for(let guard=0;spk.length<SPARKLE_MAX&&guard<20000;guard++){const [x,z]=polar(TH0+rnd(0,THL),rnd(6.6,26));if(outside(x,z)&&inArc(x,z))spk.push([x,GROUND+.03,z]);}
  sparkle=points(spk.length,i=>spk[i],flakeTex,.07,0xffffff);yield;
  buildTrees(TREES);yield;
  sparkle.lit=spk.map(([x,,z])=>Math.max(0,...LIGHTS.map(([lx,lz,r])=>1-Math.hypot(x-lx,z-lz)/(r*1.1))));sparkle.ph=spk.map(()=>rnd(0,6.3));sparkle.sp=spk.map(()=>rnd(.6,1.6));root.add(sparkle.pts);
  buildSnow();buildFrost();yield;
  const texs=new Set();root.traverse(o=>{const m=o.material;if(m){if(m.map)texs.add(m.map);if(m.alphaMap)texs.add(m.alphaMap);}});texs.add(skyNight);
  for(const t of texs){renderer.initTexture(t);yield;}
}

function buildTrees(list){treeRoot=new THREE.Group();root.add(treeRoot);
  const tm=tint(basic({vertexColors:true}),0xffffff,0x56669a),NB=28;
  const ballGeo=shade(new THREE.SphereGeometry(.065,10,8),0xffffff,.35);const bm=tint(basic({vertexColors:true}),0xffffff,0x8a93b8);
  const balls=new THREE.InstancedMesh(ballGeo,bm,NB*list.length);const o=new THREE.Object3D(),cols=[0xc8283a,0xd9a441,0xc8283a,0xdfe5ee,0x9e1f2e];
  const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=i%2?.08:.2;i?sh.lineTo(Math.sin(a)*r,Math.cos(a)*r):sh.moveTo(Math.sin(a)*r,Math.cos(a)*r);}
  const starGeo=new THREE.ShapeGeometry(sh);starMat=basic({color:0xffd66b,side:THREE.DoubleSide},false);
  const tops=[],P=[],ph=[];let bi=0;
  list.forEach(T=>{const g=new THREE.Group();g.position.set(T.x,GROUND,T.z);treeRoot.add(g);
    g.add(new THREE.Mesh(pineGeo({h:T.h,r:T.r,tiers:7,snowy:.55,green:0x1f4a35,snow:0xf2f6fa}),tm));
    const surf=(t,a,out)=>{const y=T.h*.16+T.h*.78*t,r=T.r*(1-t*.86)*(out||1.04);return [T.x+Math.sin(a)*r,GROUND+y,T.z+Math.cos(a)*r];};
    for(let i=0;i<NB;i++){o.position.set(...surf(rnd(.04,.86),rnd(0,6.3),1.08));o.updateMatrix();balls.setMatrixAt(bi,o.matrix);balls.setColorAt(bi++,new THREE.Color(cols[i%cols.length]));}
    const star=new THREE.Mesh(starGeo,starMat);star.position.set(0,T.h*.97+.1,0);g.add(star);star.lookAt(new THREE.Vector3(CX,GROUND+T.h,CZ));tops.push([T.x,GROUND+T.h*.97+.1,T.z]);
    for(let i=0;i<TREE_BULBS;i++){const t=i/TREE_BULBS;P.push(surf(Math.min(.97,t*1.02),t*Math.PI*2*6+(i%2)*Math.PI+rnd(-.2,.2),1.1));ph.push(rnd(0,6.3));}
    LIGHTS.push([T.x,T.z,2.1]);});
  treeRoot.add(balls);
  const starHalo=points(tops.length,i=>tops[i],haloTex,1,0xffd27a,{blend:THREE.AdditiveBlending});treeRoot.add(starHalo.pts);glows.push({pts:starHalo.pts,day:.5,night:1.5,op:[.3,1]});
  const core=points(BULB_MAX,i=>P[i],flakeTex,.06,0xffe2a6),halo=points(BULB_MAX,i=>P[i],haloTex,.2,0xffb860,{blend:THREE.AdditiveBlending});
  treeRoot.add(core.pts,halo.pts);bulbs={core,halo,ph,speed:P.map(()=>rnd(1.2,2.6))};glows.push({pts:halo.pts,day:.16,night:.32,op:[.3,.85]});
  const pool=decals(list.map(T=>[T.x,T.z,4.2,4.2,0]),poolTex,0xffb867,.6,THREE.AdditiveBlending,false);treeRoot.add(pool);nightOnly.push(pool);}
function buildSnow(){const data=[];
  const spot=()=>{for(;;){const [x,z]=polar(TH0+rnd(0,THL),rnd(6.5,26));if(outside(x,z)&&inArc(x,z))return [x,z];}};
  const s=points(SNOW_MAX,()=>{const [x,z]=spot();data.push({x,z,v:rnd(.35,.75),sw:rnd(.15,.45),ph:rnd(0,6.3)});return [x,rnd(GROUND,9),z];},flakeTex,.11,0xffffff,{fog:true});
  snow={...s,data};root.add(s.pts);}
function buildFrost(){const mk=(w,pos,ry)=>{const m=basic({color:0xffffff,alphaMap:frostTex,transparent:true,depthWrite:false,opacity:.7},false);frostMats.push(m);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(w,3.15),m);p.position.copy(pos);p.rotation.y=ry;p.renderOrder=20;root.add(p);};
  mk(8.2,new THREE.Vector3(5.97,2.275,-.9),-Math.PI/2);mk(9,new THREE.Vector3(1.5,2.275,-4.97),0);}

let state={winter:false,tree:false};
export function setWinterView(v){state={...state,...v};const w=!!state.winter&&ready;
  if(root)root.visible=w;oldViews.forEach(m=>m.visible=!w);if(treeRoot)treeRoot.visible=w&&!!state.tree;
}
export const winterState=()=>({...state,night:isNight,ready});
export function setWinterNight(night){isNight=!!night;
  tinted.forEach(t=>{if(t.skyDay){t.mat.map=night?t.skyNight:t.skyDay;t.mat.needsUpdate=true;return;}t.mat.color.copy(night?t.night:t.day);if(t.op)t.mat.opacity=t.op[night?1:0];});
  const f=night?FOG_NIGHT:FOG_DAY;FOG.wFogColor.value.set(f.c);FOG.wFogDensity.value=f.d;
  nightOnly.forEach(o=>o.visible=night);
  glows.forEach(g=>{g.pts.material.size=night?g.night:g.day;g.pts.material.opacity=g.op[night?1:0];});
  if(snow)snow.pts.material.color.set(night?0x9fb0d4:0xffffff);
  if(bulbs)bulbs.core.pts.material.color.set(night?0xffffff:0xd8c8a8);
  if(starMat)starMat.color.set(night?0xffe28a:0xe0b850);
  frostMats.forEach(m=>{m.color.set(night?0x9fb0d8:0xffffff);m.opacity=night?.45:.7;});}

export function updateWinterView(dt,clock){
  if(!ready||!root||!root.visible)return;
  if(snow){const p=snow.pos;for(let i=0;i<snow.n;i++){const d=snow.data[i];let y=p[i*3+1]-d.v*dt;if(y<GROUND)y=9;p[i*3+1]=y;
      p[i*3]=d.x+Math.sin(clock*.6+d.ph)*d.sw;p[i*3+2]=d.z+Math.cos(clock*.45+d.ph)*d.sw*.6;}
    snow.pts.geometry.attributes.position.needsUpdate=true;}
  if(bulbs&&treeRoot.visible){const {core,halo,ph,speed}=bulbs;
    for(let i=0;i<BULB_MAX;i++){const k=.55+.45*(.5+.5*Math.sin(clock*speed[i]+ph[i]));
      core.col[i*3]=core.base.r*k;core.col[i*3+1]=core.base.g*k;core.col[i*3+2]=core.base.b*k;
      halo.col[i*3]=halo.base.r*k;halo.col[i*3+1]=halo.base.g*k;halo.col[i*3+2]=halo.base.b*k;}
    core.pts.geometry.attributes.color.needsUpdate=true;halo.pts.geometry.attributes.color.needsUpdate=true;}
  if(sparkle){const c=sparkle.col;for(let i=0;i<sparkle.n;i++){const s=Math.sin(clock*sparkle.sp[i]+sparkle.ph[i]),glint=s>.94?(s-.94)/.06:0;
      const k=(isNight?sparkle.lit[i]:.9)*glint;c[i*3]=k;c[i*3+1]=k*(isNight?.92:1);c[i*3+2]=k*(isNight?.8:1);}
    sparkle.pts.geometry.attributes.color.needsUpdate=true;}
}
