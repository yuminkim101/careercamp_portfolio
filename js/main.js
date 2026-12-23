/* 김유민 포트폴리오: 사우나 고요 로비에서 시작해 사우나 안 문으로 프로젝트에 들어간다.
   3D 장면(로비·사우나·캐릭터·겨울 창밖)은 사우나 고요 코드를 옮긴 것(three 0.128). */
import * as THREE from 'three';
import {PLACES,OPEN,byId,PROFILE,HOW,HOW_HEAD,COVER,TOC,DETAIL_NOTE,PDF,ZOOM,CASE_SECTIONS,CAFE,LOBBY_SAY} from './content.js';
import {MENU,menuItem,heldIn,holdsAny,holdItem,dropItem,useItem} from './goyo/cafe-hold.js';
/* 피그마 장표를 그대로 옮긴 화면(js/pages.js). 없으면 예전 화면으로 */
let PAGES={}; try{ PAGES=(await import('./pages.js')).PAGES||{}; }catch(e){}
try{ const {DETAIL}=await import('./detail.js'); PLACES.forEach(p=>{ if(DETAIL&&DETAIL[p.id]&&p.slides) p.slides=[p.slides[0],...DETAIL[p.id]]; }); }catch(e){}
const stage=(html,cls='')=>html?`<div class="stage ${cls}"><div class="stage-in">${html}</div><button class="zoom-btn" type="button">${ZOOM.open}</button></div>`:'';
const noteStage=p=>stage(`<div class="pg pg-ov pg-ov_${p.id} pg-framed pg-note"><div class="ab hd" style="left:119px;top:75px;width:1680px"><p class="hd-l">${DETAIL_NOTE.label}</p><p class="hd-r">${p.name}</p></div><div class="note-body">${DETAIL_NOTE.lines.map(l=>`<p>${l}</p>`).join('')}</div></div>`);
/* 프로젝트 하나의 장표 묶음: 개요 + (사우나 고요는 PDF 장표, 나머지는 안내 장표) */
const placeStages=p=>{ const rest=(p.slides||[]).filter(x=>typeof x!=='string'&&x.img&&x.name!=='개요'); return stage(PAGES['ov_'+p.id])+(rest.length?rest.map(x=>`<img class="q-slide" src="${x.img}" alt="${x.name}" loading="lazy">`).join(''):noteStage(p)); };
/* 휴대폰: 장표를 화면 높이에 맞춰 크게 띄우고 옆으로 밀어 보기 */
function openZoom(st){
  let ov=document.getElementById('zoomOv');
  if(!ov){ ov=document.createElement('div'); ov.id='zoomOv'; document.body.appendChild(ov); }
  const s=Math.min((innerHeight-90)/1080,1);
  ov.innerHTML=`<div class="zoom-top"><span>${ZOOM.hint}</span><button type="button">${ZOOM.close}</button></div><div class="zoom-scroll"><div class="zoom-box" style="width:${1920*s}px;height:${1080*s}px"><div class="stage-in" style="transform:scale(${s})">${st.querySelector('.stage-in').innerHTML}</div></div></div>`;
  ov.classList.add('open'); ov.querySelector('.zoom-top button').onclick=()=>ov.classList.remove('open');
}
document.addEventListener('click',e=>{const b=e.target.closest('.zoom-btn'); if(b){e.stopPropagation(); openZoom(b.closest('.stage'));}},true);
function fitStages(root=document){ root.querySelectorAll('.stage').forEach(s=>s.style.setProperty('--s',s.clientWidth/1920)); }
addEventListener('resize',()=>fitStages());
/* PDF 받기 버튼: url이 있으면 켜고, 없으면 흐리게 */
const pdfBtnHTML=(cls,label)=>PDF.url?`<a class="${cls}" href="${PDF.url}" download>${label}</a>`:`<button class="${cls}" disabled title="${PDF.off}">${label}</button>`;
{ const b=document.getElementById('pdfBtn'); if(b){ b.textContent=PDF.short; b.title=PDF.off; if(PDF.url){ b.disabled=false; b.onclick=()=>{ const a=document.createElement('a'); a.href=PDF.url; a.download=''; a.click(); }; } } }

/* ---------- 내용 (피그마 목차·개요에서 가져옴, 상세는 시안이라 비움) ---------- */

/* ---------- 로비 배너 내용 (피그마 프로필 · 소개 장표) ---------- */

/* ---------- 도장 ---------- */
let stamps=new Set();
try{ stamps=new Set(JSON.parse(localStorage.getItem('pf-stamps')||'[]')); }catch(e){}
let doneShown=false;
function saveStamps(){ try{ localStorage.setItem('pf-stamps',JSON.stringify([...stamps])); }catch(e){} }
function refreshStamps(){
  document.getElementById('stampBtn').textContent=`도장 ${stamps.size}/${OPEN.length}`;
  document.getElementById('stampGrid').innerHTML=OPEN.map(p=>`<div class="st ${stamps.has(p.id)?'on':''}" style="--c:${p.color}">${p.short.replace('\n','<br>')}</div>`).join('');
  renderDock();
}

/* ================= 사우나 고요 코드에서 옮긴 부분 (three 0.128 그대로) ================= */
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const rnd=(a,b)=>a+Math.random()*(b-a);
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angLerp=(a,b,t)=>{const d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*t;};

const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:fine)').matches?1.5:2));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=.92;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x1d120b);
scene.fog=new THREE.FogExp2(0xd29a6a,.006);
const camera=new THREE.PerspectiveCamera(56,1,.05,160);

function canvasTex(w,h,draw,repeat,srgb){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);if(srgb!==false)t.encoding=THREE.sRGBEncoding;
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function texFor(base,rx,ry){const t=base.clone();t.needsUpdate=true;t.repeat.set(rx,ry);return t;}
function drawPlanks(ctx,w,h,rows,base,gap){
  const ph=h/rows;
  for(let i=0;i<rows;i++){
    const hu=base[0]+rnd(-3,3),sa=base[1]+rnd(-6,6),li=base[2]+rnd(-5,5);
    ctx.fillStyle=`hsl(${hu},${sa}%,${li}%)`;ctx.fillRect(0,i*ph,w,ph);
    for(let g=0;g<16;g++){ctx.strokeStyle=`hsla(${hu-5},${sa}%,${li-14}%,${rnd(.06,.2)})`;ctx.lineWidth=rnd(.6,1.6);ctx.beginPath();
      const y=i*ph+rnd(2,ph-2),amp=rnd(.4,2.4),f=rnd(.004,.018),p0=rnd(0,6);
      for(let x=0;x<=w;x+=8){const yy=y+Math.sin(x*f+p0)*amp;x?ctx.lineTo(x,yy):ctx.moveTo(x,yy);}ctx.stroke();}
    if(Math.random()<.22){ctx.fillStyle=`hsla(${hu-8},${sa}%,${li-24}%,.4)`;ctx.beginPath();ctx.ellipse(rnd(20,w-20),i*ph+ph/2,rnd(4,8),rnd(2,3.5),0,0,7);ctx.fill();}
    ctx.fillStyle=`rgba(70,34,12,${gap})`;ctx.fillRect(0,i*ph,w,2);ctx.fillRect(rnd(0,w),i*ph,1.5,ph);
  }
}
const wallTex=canvasTex(512,512,(c,w,h)=>drawPlanks(c,w,h,8,[34,48,66],.55),true);
const benchTex=canvasTex(512,256,(c,w,h)=>drawPlanks(c,w,h,4,[37,52,70],.35),true);
const floorTex=canvasTex(512,512,(c,w,h)=>drawPlanks(c,w,h,6,[30,40,50],.7),true);
const ceilTex=canvasTex(512,512,(c,w,h)=>drawPlanks(c,w,h,8,[35,40,62],.45),true);
const skirtTex=canvasTex(256,512,(c,w,h)=>{c.save();c.translate(w,0);c.rotate(Math.PI/2);drawPlanks(c,h,w,5,[33,50,62],.6);c.restore();},true);
function makeView(v){return canvasTex(1024,512,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"#9fbcd6");g.addColorStop(.5,"#e6dccd");g.addColorStop(1,"#f2d3aa");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const sx=v?.22:.78;const sun=ctx.createRadialGradient(w*sx,h*.42,4,w*sx,h*.42,180);sun.addColorStop(0,v?"rgba(255,236,200,.35)":"rgba(255,236,200,.9)");sun.addColorStop(1,"rgba(255,236,200,0)");ctx.fillStyle=sun;ctx.fillRect(0,0,w,h);
  const layer=(base,amp,col,seed)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w;x+=6){ctx.lineTo(x,base+Math.sin(x*.004+seed)*amp+Math.sin(x*.012+seed*2)*amp*.45+Math.sin(x*.035+seed)*amp*.1);}ctx.lineTo(w,h);ctx.fill();};
  const sd=v*2.3;layer(h*.47,36,"#93a9bf",1+sd);layer(h*.56,28,"#7690a0",3+sd);layer(h*.66,22,"#557566",5+sd);layer(h*.78,16,"#3e5d42",7+sd);
  const pine=(x,base,ht,col)=>{ctx.fillStyle=col;for(let i=0;i<5;i++){const t=i/5,y=base-ht*t,wd=ht*.3*(1-t*.75);ctx.beginPath();ctx.moveTo(x-wd,y);ctx.lineTo(x,y-ht*.3);ctx.lineTo(x+wd,y);ctx.fill();}};
  for(let i=0;i<46;i++)pine(rnd(0,w),h*.86+rnd(0,40),rnd(26,62),`hsl(${rnd(118,145)},${rnd(18,30)}%,${rnd(17,25)}%)`);
  ctx.save();if(v){ctx.translate(w*.5,h*.22);ctx.scale(.78,.78);}
  ctx.strokeStyle="#4a3424";ctx.lineCap="round";ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(w*.32,h);ctx.bezierCurveTo(w*.30,h*.75,w*.36,h*.55,w*.33,h*.32);ctx.stroke();
  ctx.lineWidth=6;[[.335,.45,.25,.36],[.335,.4,.43,.3],[.33,.33,.27,.22],[.333,.36,.4,.2]].forEach(b=>{ctx.beginPath();ctx.moveTo(w*b[0],h*b[1]);ctx.quadraticCurveTo(w*(b[0]+b[2])/2,h*(b[1]-.06),w*b[2],h*b[3]);ctx.stroke();});
  const blob=(x,y,rx,ry)=>{for(let i=0;i<9;i++){ctx.fillStyle=`hsla(${rnd(125,140)},${rnd(22,32)}%,${rnd(16,24)}%,.95)`;ctx.beginPath();ctx.ellipse(w*x+rnd(-rx,rx)*.6,h*y+rnd(-ry,ry)*.4,rx*rnd(.5,.9),ry*rnd(.5,.9),0,0,7);ctx.fill();}};
  blob(.25,.34,70,24);blob(.43,.28,80,26);blob(.27,.2,62,22);blob(.4,.18,56,20);blob(.33,.27,50,20);ctx.restore();
});}
const viewTex=makeView(0),viewTex2=makeView(1);
const glowTop=canvasTex(8,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.3,"rgba(255,255,255,.35)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,w,h);},false,false);
const glowMid=canvasTex(8,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.55,"rgba(255,255,255,1)");g.addColorStop(.62,"rgba(255,255,255,.7)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,w,h);},false,false);
const blobTex=canvasTex(64,64,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,"rgba(30,12,4,.55)");g.addColorStop(1,"rgba(30,12,4,0)");c.fillStyle=g;c.fillRect(0,0,w,h);},false,false);
const towelTex=canvasTex(256,128,(c,w,h)=>{c.fillStyle="#f2e8d4";c.fillRect(0,0,w,h);
  for(let i=0;i<1400;i++){c.fillStyle=`rgba(${rnd(0,1)<.5?255:200},${rnd(0,1)<.5?250:190},235,${rnd(.05,.18)})`;c.fillRect(rnd(0,w),rnd(0,h),1.5,1.5);}
  c.fillStyle="#e8781f";[.12,.84].forEach(u=>c.fillRect(w*u,0,w*.045,h));});
const FONT='Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
function signTex(text,sub,locked){return canvasTex(512,170,(c,w,h)=>{
  c.fillStyle=locked?"#3e2c20":"#5b3a22";c.fillRect(0,0,w,h);c.fillStyle=locked?"#4c392b":"#6e4a2e";c.fillRect(8,8,w-16,h-16);
  c.fillStyle="#fbeedd";c.textAlign="center";c.textBaseline="middle";
  const fit=(t,wt,px,y)=>{let s=px;c.font=wt+' '+s+'px '+FONT;while(s>12&&c.measureText(t).width>w-40){s-=2;c.font=wt+' '+s+'px '+FONT;}c.fillText(t,w/2,y);};
  fit(text,700,58,sub?h*.4:h/2);
  if(sub){c.fillStyle="#e7c9a6";fit(sub,500,30,h*.78);}
});}
function nameTagTexture(text,goyo){return canvasTex(512,72,(c,w,h)=>{
  c.font=(goyo?"600 36px ":"500 32px ")+FONT;
  const tw=Math.min(w-8,c.measureText(text).width+(goyo?44:36)),x0=(w-tw)/2,r=h/2-3;
  c.fillStyle=goyo?"rgba(24,14,8,.72)":"rgba(255,246,232,.82)";
  c.beginPath();c.moveTo(x0+r,3);c.lineTo(x0+tw-r,3);c.arc(x0+tw-r,h/2,r,-Math.PI/2,Math.PI/2);c.lineTo(x0+r,h-3);c.arc(x0+r,h/2,r,Math.PI/2,Math.PI*1.5);c.fill();
  if(!goyo){c.strokeStyle="rgba(120,70,30,.35)";c.lineWidth=2;c.stroke();}
  c.fillStyle=goyo?"#fbeedd":"#3a2416";c.textAlign="center";c.textBaseline="middle";c.fillText(text,w/2,h/2+1);
});}

const std=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));
const M={
  frame:std({color:0xb9874f,map:texFor(benchTex,1,1),roughness:.75}),
  bench:std({map:texFor(benchTex,2,1),roughness:.75}),
  skirt:std({map:texFor(skirtTex,4,1),roughness:.85}),
  led:Object.assign(new THREE.MeshBasicMaterial({color:0xffd29a}),{toneMapped:false}),
  metal:std({color:0x2a2622,roughness:.55,metalness:.6}),
  doorGlass:std({color:0x3a2416,roughness:.2,metalness:.1}),
  doorWood:std({map:texFor(skirtTex,1,1),roughness:.8}),
};
function glowMat(tex,op,color){const m=new THREE.MeshBasicMaterial({map:tex,color:color||0xffa24a,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});m.toneMapped=false;return m;}

const srgb=h=>new THREE.Color(h).convertSRGBToLinear();

/* ================= 공간 틀 ================= */
let B=null; const SPACES={};
function beginSpace(id,o){B=Object.assign({id,group:new THREE.Group(),click:[],obst:[],seats:[]},o);SPACES[id]=B;scene.add(B.group);return B;}
function add(m,kind,data){B.group.add(m);if(kind){m.userData.kind=kind;if(data)Object.assign(m.userData,data);B.click.push(m);}return m;}
function plane(w,h,mat,pos,ry,kind,data){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.copy(pos);m.rotation.y=ry||0;return add(m,kind,data);}
function box(w,h,d,mat,x,y,z,kind,data){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);return add(m,kind,data);}
function plight(color,int,dist,x,y,z){const l=new THREE.PointLight(color,int,dist,2);l.position.set(x,y,z);B.group.add(l);return l;}
function flat(w,d,mat,x,y,z,kind){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);return add(m,kind);}
const mesh=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);return m;};
function bake(g,kind){g.updateMatrix();[...g.children].forEach(m=>{m.applyMatrix4(g.matrix);add(m,kind);});}
function fitText(c,text,x,y,wt,px,maxW){let s=px;c.font=`${wt} ${s}px ${FONT}`;while(s>12&&c.measureText(text).width>maxW){s-=2;c.font=`${wt} ${s}px ${FONT}`;}c.fillText(text,x,y);}

/* ================= 로비 (배너 내용만 포트폴리오) ================= */
const LX=7,ZB=-5,ZF=6,LH=4.6;
function drawProfileBanner(c,w,h){
  c.fillStyle="#f6efe0";c.fillRect(0,0,w,h);c.fillStyle="#27405e";c.fillRect(0,0,w,330);
  c.textAlign="center";c.textBaseline="middle";c.fillStyle="#f1e8d6";c.font=`600 34px ${FONT}`;c.fillText("PROFILE",w/2,110);fitText(c,"김유민",w/2,220,700,96,w-48);
  c.fillStyle="#27405e";fitText(c,"PRODUCT MANAGER",w/2,410,700,40,w-48);
  c.fillStyle="#2a1a10";fitText(c,"알리는 일에서",w/2,520,700,58,w-48);fitText(c,"만드는 일로",w/2,592,700,58,w-48);
  c.fillStyle="#c9a45a";c.fillRect(w/2-40,660,80,3);
  [['사우나 고요','2026.10 - 현재'],['원티드 AI Native 커리어캠프 2기','2026.10 - 현재'],['스파르타 내일배움캠프 PM 5기','2025.11 - 2026.04'],['온라인 쇼핑몰 1인 운영','2023.06 - 2025.10'],['하이버(브랜디) CRM','2021.09 - 2023.04'],['세리박스 CRM','2020.11 - 2021.05']].forEach(([n,d],i)=>{
    const y=730+i*108;c.fillStyle="#2a1a10";fitText(c,n,w/2,y,700,40,w-48);c.fillStyle="#8a6a4c";fitText(c,d,w/2,y+44,500,28,w-48);});
  c.fillStyle="#6b4426";fitText(c,"눌러서 자세히 보기",w/2,1420,600,34,w-48);
}
function drawHowBanner(c,w,h){
  c.fillStyle="#f6efe0";c.fillRect(0,0,w,h);c.fillStyle="#27405e";c.fillRect(0,0,w,26);c.fillRect(0,h-26,w,26);
  c.textAlign="center";c.textBaseline="middle";c.fillStyle="#27405e";fitText(c,"STRENGTHS",w/2,160,600,36,w-48);
  fitText(c,HOW_HEAD.title,w/2,355,700,110,w-48);
  HOW.forEach(([n,t],i)=>{const y=620+i*230;c.strokeStyle="#c9a45a";c.lineWidth=5;c.beginPath();c.arc(w/2,y-40,34,0,7);c.stroke();
    c.fillStyle="#c9a45a";c.font=`700 30px ${FONT}`;c.fillText(n,w/2,y-38);
    const lines=[['깊이 있는','관찰과 탐구'],['구조적 사고와','근거 기반 판단'],['협업과 소통']][i];
    c.fillStyle="#2a1a10";lines.forEach((l,k)=>fitText(c,l,w/2,y+30+k*54+(lines.length===1?27:0),700,44,w-48));});
  c.fillStyle="#6b4426";fitText(c,"눌러서 피드백 보기",w/2,1380,600,34,w-48);
}
let lobbyGoyo, lobbySay, entryCues=[];
function buildLobby(){
  beginSpace("lobby",{name:'로비',bg:0x15100c,fog:0x15100c,fogBase:.012,
    bounds:{x0:-6.7,x1:6.7,z0:-4.55,z1:5.7},cam:{x0:-6.75,x1:6.75,z0:-4.75,z1:5.75,y0:.35,y1:4.3}});
  const walnut=std({map:texFor(wallTex,1,1),color:srgb("#5a3c29"),roughness:.5}),walnutDark=std({color:srgb("#2e2119"),roughness:.6}),
    stone=std({color:srgb("#e9dfcc"),roughness:.55}),stoneDark=std({color:srgb("#9c8f80"),roughness:.3,metalness:.06}),
    marble=std({color:srgb("#f1ebe0"),roughness:.18,metalness:.05}),runner=std({color:srgb("#8a735e"),roughness:.95}),
    brass=std({color:srgb("#c9a45a"),roughness:.3,metalness:.85}),plaster=std({color:srgb("#d9ccb4"),roughness:.95}),
    glow=new THREE.MeshBasicMaterial({color:0xffd9a0});
  glow.toneMapped=false;
  const flatAt=(m,kind)=>{m.rotation.x=-Math.PI/2;return add(m,kind);};
  flatAt(mesh(new THREE.PlaneGeometry(LX*2,ZF-ZB),stoneDark,0,0,(ZF+ZB)/2),"floor");
  flatAt(mesh(new THREE.PlaneGeometry(2.6,ZF-ZB),runner,0,.004,(ZF+ZB)/2),"floor");
  [-1.36,1.36].forEach(x=>flatAt(mesh(new THREE.PlaneGeometry(.035,ZF-ZB),brass,x,.006,(ZF+ZB)/2)));
  box(LX*2,LH,.2,plaster,0,LH/2,ZB-.1);box(.2,LH,ZF-ZB,plaster,-LX-.1,LH/2,(ZF+ZB)/2);box(.2,LH,ZF-ZB,plaster,LX+.1,LH/2,(ZF+ZB)/2);box(LX*2,LH,.2,plaster,0,LH/2,ZF+.1);
  box(LX*2,.16,.04,walnutDark,0,.08,ZF-.02);box(.04,.16,ZF-ZB,walnutDark,-LX+.02,.08,(ZF+ZB)/2);box(.04,.16,ZF-ZB,walnutDark,LX-.02,.08,(ZF+ZB)/2);
  box(LX*2,.2,ZF-ZB,walnutDark,0,LH+.1,(ZF+ZB)/2);
  box(.05,1.1,ZF-ZB,walnut,-LX+.03,.55,(ZF+ZB)/2);box(.05,1.1,ZF-ZB,walnut,LX-.03,.55,(ZF+ZB)/2);box(LX*2,1.1,.05,walnut,0,.55,ZF-.03);
  [1.12,LH-.34].forEach(y=>{box(.03,.035,ZF-ZB,brass,-LX+.06,y,(ZF+ZB)/2);box(.03,.035,ZF-ZB,brass,LX-.06,y,(ZF+ZB)/2);box(LX*2,.035,.03,brass,0,y,ZF-.06);});
  [-1,1].forEach(s=>add(mesh(new THREE.PlaneGeometry(.06,ZF-ZB),glow,s*(LX-.12),LH-.06,(ZF+ZB)/2)).rotation.x=Math.PI/2);
  for(let z=ZB+1.2;z<ZF;z+=1.8)box(LX*2,.22,.26,walnut,0,LH-.11,z);
  for(let x=-LX+.12;x<LX;x+=.24){if(Math.abs(x)<1.55)continue;box(.11,LH-.5,.09,walnut,x,(LH-.5)/2,ZB+.12);}
  [-1,1].forEach(s=>{add(mesh(new THREE.PlaneGeometry(LX-1.6,.07),glow,s*(LX+1.55)/2,LH-.42,ZB+.2));add(mesh(new THREE.PlaneGeometry(LX-1.6,.05),glow,s*(LX+1.55)/2,.06,ZB+.2));});
  /* 입구: 돌 문틀 + 따뜻한 빛 + 쪽빛 발 (누르거나 걸어 들어가면 사우나) */
  box(.3,3.3,.5,stone,-1.5,1.65,ZB+.2);box(.3,3.3,.5,stone,1.5,1.65,ZB+.2);box(3.3,.36,.5,stone,0,3.38,ZB+.2);
  const inner=mesh(new THREE.PlaneGeometry(2.7,3.2),new THREE.MeshBasicMaterial({color:srgb("#7a4a22")}),0,1.6,ZB+.03);
  const light=mesh(new THREE.PlaneGeometry(1.6,2.4),new THREE.MeshBasicMaterial({map:canvasTex(64,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h*.55,2,w/2,h*.55,h*.6);g.addColorStop(0,"#ffd596");g.addColorStop(1,"#7a4a22");c.fillStyle=g;c.fillRect(0,0,w,h);})}),0,1.5,ZB+.04);
  const noren=canvasTex(256,256,(c,w,h)=>{c.fillStyle="#27405e";c.fillRect(0,0,w,h);c.strokeStyle="#f1e8d6";c.lineWidth=7;c.beginPath();c.arc(w/2,h*.52,62,0,7);c.stroke();
    c.beginPath();[-26,0,26].forEach(dx=>{c.moveTo(w/2+dx,h*.62);c.bezierCurveTo(w/2+dx-12,h*.52,w/2+dx+12,h*.48,w/2+dx,h*.38);});c.lineWidth=6;c.stroke();});
  const cloth=std({map:noren,roughness:.95,side:THREE.DoubleSide});
  [inner,light,...[-.68,.68].map(x=>mesh(new THREE.PlaneGeometry(1.3,1.25),cloth,x,2.56,ZB+.5))].forEach(m=>add(m,"door",{to:"sauna"}));
  add(mesh(new THREE.BoxGeometry(2.9,.05,.05),brass,0,3.2,ZB+.5));
  const signT=canvasTex(1024,200,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle="#e7c781";c.textAlign="center";c.textBaseline="middle";fitText(c,"포트폴리오",w/2,84,700,110,w-60);c.font=`600 34px ${FONT}`;c.fillStyle="#c9a45a";c.fillText("P O R T F O L I O",w/2,170);});
  box(3.3,.8,.08,walnutDark,0,3.98,ZB+.2);add(mesh(new THREE.PlaneGeometry(2.7,.53),new THREE.MeshBasicMaterial({map:signT,transparent:true}),0,3.98,ZB+.26));
  B.obst.push({x0:-1.7,x1:-1.3,z0:-5,z1:-4.5},{x0:1.3,x1:1.7,z0:-5,z1:-4.5});
  const chevTex=canvasTex(128,128,(c,w,h)=>{c.strokeStyle="#fff";c.lineWidth=14;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(24,84);c.lineTo(64,44);c.lineTo(104,84);c.stroke();},false,false);
  entryCues=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.85,.85),new THREE.MeshBasicMaterial({map:chevTex,color:srgb('#c9a45a'),transparent:true,opacity:0,depthWrite:false}));
    m.material.toneMapped=false;m.rotation.x=-Math.PI/2;m.position.set(0,.012,-.6-i*.9);B.group.add(m);return m;});
  /* 배너 두 장: 왼쪽 프로필, 오른쪽 이렇게 일합니다 */
  [{slot:"profile",x:-2.75,draw:drawProfileBanner},{slot:"how",x:2.75,draw:drawHowBanner}].forEach(b=>{
    const mat=std({map:canvasTex(512,1536,b.draw),roughness:.9,side:THREE.DoubleSide});
    box(1.5,.05,.05,brass,b.x,4.12,ZB+.75);add(mesh(new THREE.PlaneGeometry(1.36,4.08*.86),mat,b.x,4.1-4.08*.43,ZB+.75),"banner",{slot:b.slot});box(1.4,.05,.05,brass,b.x,4.1-4.08*.86,ZB+.75);
    B.obst.push({x0:b.x-.7,x1:b.x+.7,z0:ZB+.65,z1:ZB+.85});});
  /* 안내 데스크 (누르면 표지와 목차) */
  const DX=-4.3,DZ=-1.6,DR=.5,dk=new THREE.Group();dk.position.set(DX,0,DZ);dk.rotation.y=DR;
  [mesh(new THREE.BoxGeometry(2.8,.86,.8),walnutDark,0,.43,0),mesh(new THREE.BoxGeometry(3.0,.07,.95),marble,0,.895,0),mesh(new THREE.BoxGeometry(2.8,.04,.02),brass,0,.7,.41),mesh(new THREE.BoxGeometry(2.8,.04,.02),brass,0,.2,.41),
    mesh(new THREE.CylinderGeometry(.03,.09,.3,12),brass,1.05,1.08,.05),mesh(new THREE.SphereGeometry(.13,16,12),glow,1.05,1.31,.05)].forEach(m=>dk.add(m));
  bake(dk,"desk");
  const cr=Math.cos(DR),sr=Math.sin(DR),ex=cr*.465+sr*.4,ez=sr*.465+cr*.4;
  [-.93,0,.93].forEach(lx=>{const cx=DX+lx*cr,cz=DZ-lx*sr;B.obst.push({x0:cx-ex,x1:cx+ex,z0:cz-ez,z1:cz+ez});});
  B.obst.push({x0:-7,x1:-5.6,z0:-2.6,z1:-.9});
  /* 입장료 입간판 */
  {const SX=-2,SZ=-.9,SR=.3,A=.18,L=.78,TOP=.75,ply=std({map:texFor(benchTex,.5,.5),color:srgb("#e0c49c"),roughness:.7});
    const sh=new THREE.Shape();sh.moveTo(-.23,-L/2);sh.lineTo(-.1,-L/2);sh.absarc(0,-L/2,.1,Math.PI,0,true);sh.lineTo(.23,-L/2);sh.lineTo(.23,L/2);sh.lineTo(-.23,L/2);sh.lineTo(-.23,-L/2);
    const boardGeo=new THREE.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:false});boardGeo.translate(0,0,-.011);
    const sg=new THREE.Group();sg.position.set(SX,0,SZ);sg.rotation.y=SR;
    const cy=TOP-L/2*Math.cos(A),cz=L/2*Math.sin(A);
    [1,-1].forEach(s=>{const b=new THREE.Mesh(boardGeo.clone(),ply);b.position.set(0,cy,s*cz);b.rotation.x=-s*A;sg.add(b);});
    const hinge=mesh(new THREE.CylinderGeometry(.018,.018,.48,10),brass,0,TOP-.01,0);hinge.rotation.z=Math.PI/2;sg.add(hinge);
    const signFree=canvasTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle="#f6efe0";c.beginPath();c.roundRect?c.roundRect(8,8,w-16,h-16,22):c.rect(8,8,w-16,h-16);c.fill();
      c.textAlign="center";c.textBaseline="middle";c.fillStyle="#4a2e1c";fitText(c,"입장료",w/2,74,600,40,w-40);c.fillStyle="#c9a45a";c.fillRect(w/2-34,104,68,3);
      c.fillStyle="#4a2e1c";fitText(c,"무료",w/2,170,700,96,w-40);});
    const nY=Math.sin(A),nZ=Math.cos(A),uY=Math.cos(A),uZ=-Math.sin(A),paper=mesh(new THREE.PlaneGeometry(.36,.36),new THREE.MeshStandardMaterial({map:signFree,transparent:true,roughness:.9}),0,cy+uY*.12+nY*.013,cz+uZ*.12+nZ*.013);
    paper.rotation.x=-A;sg.add(paper);bake(sg);
    const ex2=Math.cos(SR)*.23+Math.sin(SR)*.15,ez2=Math.sin(SR)*.23+Math.cos(SR)*.15;B.obst.push({x0:SX-ex2,x1:SX+ex2,z0:SZ-ez2,z1:SZ+ez2});}
  /* 열쇠 보관함 */
  const cab=new THREE.Group();cab.position.set(-6.1,0,-3.4);cab.rotation.y=.5;cab.add(mesh(new THREE.BoxGeometry(3.0,2.5,.3),walnutDark,0,1.25,0));
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){cab.add(mesh(new THREE.BoxGeometry(.42,.4,.04),walnut,-1.2+i*.48,.42+j*.44,.17));const k=mesh(new THREE.CylinderGeometry(.03,.03,.02,10),brass,-1.2+i*.48,.42+j*.44,.2);k.rotation.x=Math.PI/2;cab.add(k);}
  bake(cab);B.obst.push({x0:-7,x1:-4.75,z0:-4.6,z1:-2.6});
  /* 쉼 자리 */
  box(2.6,.1,.7,walnut,4.6,.42,-2.2,"bench");[-1,1].forEach(s=>box(.1,.42,.6,walnutDark,4.6+s*1.1,.21,-2.2));box(2.4,.1,.6,runner,4.6,.52,-2.2,"bench");
  B.obst.push({x0:3.25,x1:5.95,z0:-2.6,z1:-1.85});
  [3.8,4.6,5.4].forEach(x=>B.seats.push({x,z:-2.15,top:.53,yaw:0,front:V(x,0,-1.5),occ:null}));
  add(mesh(new THREE.CylinderGeometry(.4,.4,.05,24),stone,5.2,.55,-.6));add(mesh(new THREE.CylinderGeometry(.05,.2,.55,12),brass,5.2,.275,-.6));
  B.obst.push({x0:4.75,x1:5.65,z0:-1.05,z1:-.15});
  box(.7,.9,.7,marble,6.1,.45,-3.9);box(.74,.03,.74,brass,6.1,.915,-3.9);
  add(mesh(new THREE.CylinderGeometry(.3,.22,.14,20),std({color:srgb("#2f2b28"),roughness:.4}),6.1,1,-3.9));
  add(mesh(new THREE.CylinderGeometry(.03,.05,.5,6),walnutDark,6.08,1.3,-3.9)).rotation.z=-.25;
  const pine=std({color:srgb("#3f5a3a"),roughness:.95});[[-.2,1.42,0,.26],[.18,1.55,.05,.22],[-.02,1.68,-.05,.18]].forEach(([x,y,z,r])=>{const p=add(mesh(new THREE.SphereGeometry(r,10,8),pine,6.1+x,y,-3.9+z));p.scale.y=.4;});
  B.obst.push({x0:5.6,x1:6.7,z0:-4.55,z1:-3.4});
  /* 빛 */
  B.group.add(new THREE.HemisphereLight(0xffe6c4,0x2a1c12,.36));const dl=new THREE.DirectionalLight(0xffe2b8,.3);dl.position.set(2,8,7);B.group.add(dl);
  /* 가운데 등(0,2.6)은 입구 간판을 가려 모양은 빼고 빛만 둔다 */
  plight(0xffc98a,1.05,11,0,3.3,2.6);
  [[-3.2,1.2],[3.2,1.2]].forEach(([x,z])=>{add(mesh(new THREE.CylinderGeometry(.13,.13,.52,20,1,true),glow,x,3.45,z));
    add(mesh(new THREE.CylinderGeometry(.15,.15,.03,20),brass,x,3.72,z));add(mesh(new THREE.CylinderGeometry(.15,.15,.03,20),brass,x,3.18,z));
    add(mesh(new THREE.CylinderGeometry(.006,.006,.9,4),brass,x,4.17,z));plight(0xffc98a,1.05,11,x,3.3,z);});
  [-1,1].forEach(s=>[-.6,2.6].forEach(z=>{add(mesh(new THREE.BoxGeometry(.04,.36,.12),brass,s*(LX-.04),2.35,z));add(mesh(new THREE.BoxGeometry(.06,.26,.08),glow,s*(LX-.08),2.35,z));}));
  plight(0xffb870,.8,6,0,2.2,ZB+1.2);plight(0xfff0d8,.9,6,-2.75,2.6,-2.6);
  /* 고요지기: 데스크 뒤 */
  lobbyGoyo=newAgent('goyo','고요지기',true,B.group);lobbyGoyo.pos.set(-4.66,0,-2.26);lobbyGoyo.yaw=lobbyGoyo.yawTarget=.5;
  const hit=box(.8,1.8,.7,new THREE.MeshBasicMaterial(),-4.66,.9,-2.26,"desk");hit.visible=false;
  lobbySay=sayBubble(LOBBY_SAY);lobbySay.position.set(1,2.18,0);lobbyGoyo.av.root.add(lobbySay);
}

/* ================= 건식 사우나 (앞벽에 프로젝트 문) ================= */
const H=4.2, HEATER=V(-5.2,0,-4.25);
const doors={};
let saunaGoyo, saunaSay, saunaViews=[], W=null;
function tier(x0,x1,z0,z1,top,axis,dir,from){
  const n=4,t=.045,gap=.028;
  const d=x1-x0,sw=(d-gap*(n-1))/n,cz=(z0+z1)/2,fx=dir>0?x1:x0;
  for(let i=0;i<n;i++)box(sw,t,z1-z0,M.bench,x0+sw/2+i*(sw+gap),top-t/2,cz,"bench");
  box(.04,top-t,z1-z0,M.skirt,fx-dir*.02,(top-t)/2,cz,"bench");box(.03,.02,z1-z0,M.led,fx+dir*.012,top-.075,cz);
  const gh=top-t-.06-from;plane(z1-z0,gh,glowMat(glowTop,.55),V(fx+dir*.006,from+gh/2,cz),dir>0?Math.PI/2:-Math.PI/2);
}
const wallMat=(w,h)=>std({map:texFor(wallTex,w/3,h/1.6),roughness:.8});
function buildSauna(){
  beginSpace("sauna",{name:'건식 사우나',bg:0x1d120b,fog:0xd29a6a,fogBase:.006,
    bounds:{x0:-5.72,x1:5.72,z0:-4.72,z1:4.72},cam:{x0:-5.75,x1:5.75,z0:-4.8,z1:4.8,y0:.35,y1:3.95}});
  B.obst.push({x0:-6,x1:-4.6,z0:-3.4,z1:5},{x0:-5.75,x1:-4.65,z0:-4.8,z1:-3.7});
  flat(12,10,std({map:texFor(floorTex,6,5),roughness:.9}),0,0,0,"floor");
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(12,10),std({map:texFor(ceilTex,3,2.5)}));ce.rotation.x=Math.PI/2;ce.position.y=H;add(ce);
  plane(12,H,wallMat(12,H),V(0,H/2,5),Math.PI);
  plane(10,H,wallMat(10,H),V(-6,H/2,0),Math.PI/2);
  plane(10,.7,wallMat(10,.7),V(6,.35,0),-Math.PI/2);plane(10,.35,wallMat(10,.35),V(6,4.025,0),-Math.PI/2);plane(1.8,3.15,wallMat(1.8,3.15),V(6,2.275,4.1),-Math.PI/2);
  plane(12,.7,wallMat(12,.7),V(0,.35,-5),0);plane(12,.35,wallMat(12,.35),V(0,4.025,-5),0);plane(3,3.15,wallMat(3,3.15),V(-4.5,2.275,-5),0);
  box(.34,.06,8.3,M.frame,6.17,.7,-.9);box(.34,.06,8.3,M.frame,6.17,3.85,-.9);box(.34,3.21,.06,M.frame,6.17,2.275,3.23);
  box(9.1,.06,.34,M.frame,1.5,.7,-5.17);box(9.1,.06,.34,M.frame,1.5,3.85,-5.17);box(.06,3.21,.34,M.frame,-3.03,2.275,-5.17);box(.1,3.21,.1,M.frame,6.0,2.275,-5.0);
  const v1=new THREE.MeshBasicMaterial({map:viewTex});v1.toneMapped=false;const pv1=plane(8.8,3.6,v1,V(6.42,2.275,-.9),-Math.PI/2);
  const v2=new THREE.MeshBasicMaterial({map:viewTex2});v2.toneMapped=false;const pv2=plane(9.9,3.6,v2,V(1.5,2.275,-5.42),0);
  saunaViews=[pv1,pv2];
  tier(-6,-5.3,-3.4,4.3,1.0,"z",1,.5);tier(-5.3,-4.6,-3.4,4.3,.5,"z",1,0);
  box(.7,1.0,.04,M.skirt,-5.65,.5,-3.4,"bench");box(.7,.5,.04,M.skirt,-4.95,.25,-3.4,"bench");
  [-2.8,-1.6,-.4,.8,2.0,3.2].forEach(z=>B.seats.push({x:-5.65,z,top:1.045,yaw:Math.PI/2,front:V(-4.22,0,z),occ:null}));
  [-2.2,-1.0,.2,1.4,2.6].forEach(z=>B.seats.push({x:-4.95,z,top:.545,yaw:Math.PI/2,front:V(-4.22,0,z),occ:null}));
  box(.05,.1,8.4,M.bench,-5.95,1.38,.8);box(.05,.1,8.4,M.bench,-5.95,1.66,.8);plane(8.4,.9,glowMat(glowMid,.5),V(-5.985,1.45,.8),Math.PI/2);
  box(.8,.7,.8,M.metal,HEATER.x,.45,HEATER.z);
  const guard=std({map:texFor(benchTex,.3,1),roughness:.8});
  for(let i=0;i<9;i++){const o=-.48+i*.12;box(.05,.95,.05,guard,HEATER.x+o,.475,HEATER.z+.53);box(.05,.95,.05,guard,HEATER.x+.53,.475,HEATER.z+o);box(.05,.95,.05,guard,HEATER.x+o,.475,HEATER.z-.53);}
  for(let i=0;i<46;i++){const r=rnd(.07,.12);const s=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),std({color:new THREE.Color().setHSL(.07,rnd(.02,.08),rnd(.12,.24)),roughness:.95}));
    const a=rnd(0,Math.PI*2),d=Math.sqrt(Math.random())*.36;s.position.set(HEATER.x+Math.cos(a)*d,.82+rnd(0,.18)*(1-d*1.6)+(i>30?.1:0),HEATER.z+Math.sin(a)*d);s.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));add(s);}
  plight(0xff7a2a,.7,2.4,HEATER.x,.95,HEATER.z);
  const xs=[3.75,2.25,.75,-.75,-2.25,-3.75];
  PLACES.forEach((p,i)=>projectDoor(p,xs[i],4.99,Math.PI));
  /* 로비로 가는 문 (원래 자리: 오른벽 창 옆) */
  roomDoor('로비','',5.99,4.1,-Math.PI/2,'lobby');
  B.group.add(new THREE.HemisphereLight(0xffd9b0,0x5a3218,.55));B.group.add(new THREE.AmbientLight(0xffe2c4,.12));
  const s1=new THREE.DirectionalLight(0xfff0de,.7);s1.position.set(12,7,1);B.group.add(s1);const s2=new THREE.DirectionalLight(0xe6eefa,.4);s2.position.set(2,6,-12);B.group.add(s2);
  [[-4.3,.3,-1.5],[-4.3,.3,1.8],[-5.6,1.75,-1.5],[-5.6,1.75,1.8],[-3,2.6,4.3],[0,2.6,4.3],[3,2.6,4.3]].forEach(p=>plight(0xffa552,.85,3.6,p[0],p[1],p[2]));
  saunaGoyo=newAgent('goyo','고요지기',true,B.group);saunaGoyo.pos.set(-3.7,0,1.2);
  saunaSay=sayBubble("문을 누르면 그 프로젝트 방에 들어가요.\n바닥을 누르면 걸어요.");saunaSay.position.set(1,2.18,0);saunaGoyo.av.root.add(saunaSay);
}
function doorFrame(g,panelMat){
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(.9,2.0),panelMat);panel.position.set(0,1.0,.012);g.add(panel);
  [[-.49,1.05,.08,2.1],[.49,1.05,.08,2.1]].forEach(q=>{const m=new THREE.Mesh(new THREE.BoxGeometry(q[2],q[3],.08),M.frame);m.position.set(q[0],q[1],0);g.add(m);});
  const top=new THREE.Mesh(new THREE.BoxGeometry(1.06,.08,.08),M.frame);top.position.set(0,2.06,0);g.add(top);
  return panel;
}
function roomDoor(label,sub,x,z,ry,to){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;B.group.add(g);
  const panel=doorFrame(g,M.doorGlass);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.35),std({map:signTex(label,sub),roughness:.7}));sign.position.set(0,2.36,.03);g.add(sign);
  [panel,sign].forEach(m=>{m.userData={kind:'door',to};B.click.push(m);});
  const n=V(Math.sin(ry),0,Math.cos(ry));B.lobbyDoor={front:V(x,0,z).addScaledVector(n,.85),yaw:ry};
}
function projectDoor(p,x,z,ry){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;B.group.add(g);
  const panel=doorFrame(g,p.locked?M.doorWood:M.doorGlass);
  const handle=new THREE.Mesh(new THREE.BoxGeometry(.04,.36,.05),M.frame);handle.position.set(.32,1.0,.06);g.add(handle);
  if(p.locked){[-1,1].forEach(s=>{const b=new THREE.Mesh(new THREE.BoxGeometry(1.05,.12,.04),M.bench);b.position.set(0,1.05,.05);b.rotation.z=s*.55;g.add(b);});}
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.43),std({map:signTex(p.name,(p.locked?'🔒 ':'')+p.hit,p.locked),roughness:.7}));sign.position.set(0,2.42,.03);g.add(sign);
  const band=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.05),new THREE.MeshBasicMaterial({color:new THREE.Color(p.color),toneMapped:false}));band.position.set(0,2.18,.031);g.add(band);
  [panel,sign].forEach(m=>{m.userData={kind:'door',place:p.id};B.click.push(m);});
  const n=V(Math.sin(ry),0,Math.cos(ry));
  doors[p.id]={g,panel,sign,front:V(x,0,z).addScaledVector(n,.85),yaw:ry};
}

/* ---------- 캐릭터 ---------- */
const stripeTex=canvasTex(128,128,(c,w,h)=>{c.fillStyle="#f08a24";c.fillRect(0,0,w,h);c.fillStyle="#ffe6c9";for(let y=0;y<h;y+=32)c.fillRect(0,y,w,9);},true);
const AM={
  skin:std({color:0xe39a72,roughness:.7}),shirt:std({color:0xe2620c,roughness:.9}),trim:std({color:0x7a3f1a,roughness:.85}),
  shorts:std({color:0x6a3519,roughness:.9}),eye:new THREE.MeshBasicMaterial({color:0x3a2416}),
  towel:std({color:0xf5ecdc,roughness:1}),goyoTowel:std({map:towelTex,roughness:1})
};
const GM={shirt:std({color:0x081438,emissive:0x01040e,roughness:.85}),trim:std({color:0x040a1e,emissive:0x010208,roughness:.85}),sash:std({color:0xd9ccae,emissive:0x0c0a07,roughness:.95})};
const blobMat=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false});
function onHead(head,m,x,y,z,r=.262){const p=V(x,y,z).normalize().multiplyScalar(r);m.position.copy(p);m.lookAt(p.clone().multiplyScalar(2));head.add(m);return m;}
function makeAvatar(){
  const root=new THREE.Group();root.rotation.order="YXZ";
  const hips=new THREE.Group();hips.position.y=.4;root.add(hips);
  const upper=new THREE.Group();hips.add(upper);
  const shorts=new THREE.Mesh(new THREE.CylinderGeometry(.215,.235,.17,18),AM.shorts);shorts.position.y=.02;hips.add(shorts);
  const torso=new THREE.Mesh(new THREE.CylinderGeometry(.19,.225,.36,18),AM.shirt);torso.position.y=.26;upper.add(torso);
  const sh=new THREE.Mesh(new THREE.SphereGeometry(.19,18,10,0,Math.PI*2,0,Math.PI/2),AM.shirt);sh.position.y=.44;sh.scale.y=.45;upper.add(sh);
  const hem=new THREE.Mesh(new THREE.TorusGeometry(.222,.016,6,26),AM.trim);hem.rotation.x=Math.PI/2;hem.position.y=.09;upper.add(hem);
  const col=new THREE.Mesh(new THREE.TorusGeometry(.085,.02,6,20),AM.trim);col.rotation.x=Math.PI/2;col.position.y=.525;upper.add(col);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.065,.07,.08,12),AM.skin);neck.position.y=.54;upper.add(neck);
  const head=new THREE.Group();head.position.y=.79;upper.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(.26,28,20),AM.skin));
  const cheekMat=new THREE.MeshBasicMaterial({color:0xe0786a,transparent:true,opacity:.35,depthWrite:false});
  [-1,1].forEach(s=>{
    const e=onHead(head,new THREE.Mesh(new THREE.SphereGeometry(.02,12,10),AM.eye),s*.082,.018,.25,.252);e.scale.set(1,1.1,.45);
    onHead(head,new THREE.Mesh(new THREE.CircleGeometry(.026,14),cheekMat),s*.15,-.06,.2,.264);
  });
  onHead(head,new THREE.Mesh(new THREE.SphereGeometry(.024,10,8),AM.skin),0,-.025,.26,.255);
  const hatAnchor=new THREE.Group();head.add(hatAnchor);
  const arms=[1,-1].map(s=>{
    const pv=new THREE.Group();pv.position.set(s*.22,.43,0);pv.rotation.z=s*.18;upper.add(pv);
    const sl=new THREE.Mesh(new THREE.CylinderGeometry(.078,.088,.15,12),AM.shirt);sl.position.y=-.05;pv.add(sl);
    const cf=new THREE.Mesh(new THREE.TorusGeometry(.086,.014,6,16),AM.trim);cf.rotation.x=Math.PI/2;cf.position.y=-.125;pv.add(cf);
    const ar=new THREE.Mesh(new THREE.CylinderGeometry(.05,.048,.18,10),AM.skin);ar.position.y=-.21;pv.add(ar);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(.058,12,10),AM.skin);hd.position.y=-.31;pv.add(hd);return pv;
  });
  const legs=[1,-1].map(s=>{
    const pv=new THREE.Group();pv.position.set(s*.1,0,0);hips.add(pv);
    const lg=new THREE.Mesh(new THREE.CylinderGeometry(.068,.06,.3,10),AM.skin);lg.position.y=-.17;pv.add(lg);
    const ft=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),AM.skin);ft.scale.set(1,.6,1.4);ft.position.set(0,-.34,.03);pv.add(ft);return pv;
  });
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(.75,.75),blobMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.012;root.add(shadow);
  return {root,hips,upper,head,hatAnchor,arms,legs,cheekMat,shadow};
}
function dressGoyo(av){
  const swap={[AM.shirt.uuid]:GM.shirt,[AM.shorts.uuid]:GM.shirt,[AM.trim.uuid]:GM.trim};
  av.root.traverse(o=>{if(o.isMesh&&swap[o.material.uuid])o.material=swap[o.material.uuid];});
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.229,.232,.06,22,1,true),GM.sash);band.position.y=.125;av.upper.add(band);
  const knot=new THREE.Mesh(new THREE.SphereGeometry(.04,10,8),GM.sash);knot.scale.set(1,.85,.7);knot.position.set(.13,.125,.19);av.upper.add(knot);
  [[.11,-.12],[.16,.1]].forEach(([x,rz])=>{const t=new THREE.Mesh(new THREE.BoxGeometry(.045,.13,.018),GM.sash);t.position.set(x,.05,.2);t.rotation.set(-.12,0,rz);av.upper.add(t);});
}
function makeHat(kind){
  const g=new THREE.Group();
  if(kind==="sheep"){
    g.add(new THREE.Mesh(new THREE.SphereGeometry(.275,24,14,0,Math.PI*2,0,Math.PI*.42),AM.towel));
    const b=new THREE.Mesh(new THREE.TorusGeometry(.255,.04,8,30),AM.towel);b.rotation.x=Math.PI/2;b.position.y=.08;g.add(b);
    [-1,1].forEach(s=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.085,.052,10,22),AM.towel);r.position.set(s*.205,.17,0);r.rotation.y=Math.PI/2;g.add(r);
      const c=new THREE.Mesh(new THREE.CircleGeometry(.05,14),AM.towel);c.position.set(s*.205,.17,0);c.rotation.y=s*Math.PI/2;g.add(c);});
  }else if(kind==="goyo"){
    const lo=new THREE.Mesh(new THREE.BoxGeometry(.38,.045,.25),AM.goyoTowel);lo.position.y=.262;g.add(lo);
    const up=new THREE.Group();up.position.y=.262+.0225+.021;up.rotation.y=.14;g.add(up);
    up.add(new THREE.Mesh(new THREE.BoxGeometry(.34,.042,.21),AM.goyoTowel));
    const fold=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,.21,14),AM.goyoTowel);fold.rotation.x=Math.PI/2;fold.position.x=.17;up.add(fold);
  }
  return g;
}
function newAgent(hat,tag,goyo,parent){
  const av=makeAvatar();av.hatAnchor.add(makeHat(hat));if(goyo)dressGoyo(av);(parent||scene).add(av.root);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:nameTagTexture(tag,goyo),depthTest:false,transparent:true}));sp.material.toneMapped=false;sp.scale.set(1.6*.62,.225*.62,1);sp.position.y=1.78;sp.renderOrder=5;av.root.add(sp);
  return {av,pos:V(0,0,0),yaw:0,yawTarget:0,moving:false,amp:0,walkPhase:0,sitBlend:0,sitTarget:0,breathe:rnd(0,3),giveT:-1,gave:false,onGive:null,useT:-1,useAct:null};
}
function animateAgent(a,dt){
  const av=a.av;a.breathe+=dt;
  a.amp+=((a.moving?1:0)-a.amp)*Math.min(1,dt*10);if(a.moving)a.walkPhase+=dt*9.5;
  a.sitBlend+=(a.sitTarget-a.sitBlend)*Math.min(1,dt*9);
  const s=Math.sin(a.walkPhase)*a.amp,k=a.sitBlend;
  av.legs[0].rotation.x=lerp(s*.65,-Math.PI/2,k);av.legs[1].rotation.x=lerp(-s*.65,-Math.PI/2,k);
  av.legs[0].rotation.z=lerp(0,.08,k);av.legs[1].rotation.z=lerp(0,-.08,k);
  av.arms[0].rotation.x=lerp(-s*.5,-.55,k);av.arms[1].rotation.x=lerp(s*.5,-.55,k);av.arms[0].rotation.z=.18;av.arms[1].rotation.z=-.18;
  av.hips.position.y=.4+Math.abs(Math.cos(a.walkPhase))*.03*a.amp;
  av.upper.rotation.x=Math.sin(a.breathe*1.3)*.018+k*.05;av.upper.position.y=Math.sin(a.breathe*1.3)*.004;av.head.rotation.x=0;
  if(a.giveT>=0){a.giveT+=dt;const t=a.giveT,g=t<.45?t/.45:t<1.25?1:Math.max(0,1-(t-1.25)/.45),s=g*g*(3-2*g);
    av.arms[1].rotation.x=lerp(av.arms[1].rotation.x,-1.25,s);av.arms[1].rotation.z=lerp(av.arms[1].rotation.z,.05,s);av.upper.rotation.x+=.1*s;
    if(!a.gave&&t>.8){a.gave=true;a.onGive&&a.onGive();}if(t>=1.7)a.giveT=-1;}
  if(a.hands){if(a.hands[1])av.arms[1].rotation.x=Math.min(av.arms[1].rotation.x,-.5);if(a.hands[0])av.arms[0].rotation.x=Math.min(av.arms[0].rotation.x,-.5);}
  let sipS=0;
  if(a.useT>=0){a.useT+=dt;const t=a.useT,g=t<.4?t/.4:t<.9?1:Math.max(0,1-(t-.9)/.4),s=g*g*(3-2*g),sip=a.useAct==="sip";if(sip)sipS=s;
    const arm=av.arms[a.useHand===0?0:1],side=a.useHand===0?-1:1;
    arm.rotation.x=lerp(arm.rotation.x,sip?-1.8:-2.1,s);arm.rotation.z=lerp(arm.rotation.z,.55*side,s);av.head.rotation.x+=(sip?-.12:.08)*s;
    if(t>=1.3)a.useT=-1;}
  a.yaw=angLerp(a.yaw,a.yawTarget,Math.min(1,dt*10));av.root.rotation.y=a.yaw;
  av.root.position.copy(a.pos);
  av.shadow.position.y=.012-a.pos.y;av.shadow.visible=a.pos.y<.05&&a.pos.y>-.05;
  if(a.heldUpdate)a.heldUpdate(a,sipS);
}

function sayBubble(text){
  const lines=text.split("\n");
  const CH=180+(lines.length>2?(lines.length-2)*46+28:0);
  const t=canvasTex(640,CH,(c,w,h)=>{let px=34;c.font=`500 ${px}px ${FONT}`;
    while(px>20&&Math.max(...lines.map(l=>c.measureText(l).width))>w-72){px-=2;c.font=`500 ${px}px ${FONT}`;}
    const tw=Math.min(w-12,Math.max(...lines.map(l=>c.measureText(l).width))+56),x0=(w-tw)/2,y0=6,bh=h-36,r=26;
    c.fillStyle="rgba(255,246,232,.94)";c.beginPath();c.moveTo(x0+r,y0);c.arcTo(x0+tw,y0,x0+tw,y0+bh,r);c.arcTo(x0+tw,y0+bh,x0,y0+bh,r);
    c.lineTo(x0+76,y0+bh);c.lineTo(x0+44,h-6);c.lineTo(x0+46,y0+bh);c.arcTo(x0,y0+bh,x0,y0,r);c.arcTo(x0,y0,x0+tw,y0,r);c.closePath();c.fill();
    c.strokeStyle="rgba(120,70,30,.35)";c.lineWidth=2;c.stroke();
    c.fillStyle="#3a2416";c.textAlign="center";c.textBaseline="middle";lines.forEach((l,i)=>c.fillText(l,w/2,y0+bh/2+(i-(lines.length-1)/2)*px*1.3));});
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,depthWrite:false,transparent:true}));s.material.toneMapped=false;s.renderOrder=11;const sh=2*CH/640;s.scale.set(2,sh,1);s.center.set(.5,.28125/sh);return s;
}
/* newAgent를 공간 그룹에 넣을 수 있게 */
function newAgentIn(hat,tag,goyo,parent){const a=newAgent(hat,tag,goyo);if(parent){scene.remove(a.av.root);parent.add(a.av.root);}return a;}

/* ================= 카메라 ================= */
const cam={yaw:0,pitch:.3,dist:5.2,target:V(0,1.3,1)};
function updateCamera(dt){
  const want=P.pos.clone();want.y=1.3;cam.target.lerp(want,Math.min(1,dt*8));
  const cp=Math.cos(cam.pitch),c=B.cam;
  const pos=V(cam.target.x+Math.sin(cam.yaw)*cp*cam.dist,cam.target.y+Math.sin(cam.pitch)*cam.dist,cam.target.z+Math.cos(cam.yaw)*cp*cam.dist);
  pos.x=clamp(pos.x,c.x0,c.x1);pos.z=clamp(pos.z,c.z0,c.z1);pos.y=clamp(pos.y,c.y0,c.y1);
  camera.position.copy(pos);camera.lookAt(cam.target);
}

/* ================= 공간 바꾸기 ================= */
const state={mode:'world',busy:false,lastDoor:null,hovered:null};
function setSpace(id){
  Object.values(SPACES).forEach(s=>s.group.visible=s.id===id);B=SPACES[id];
  scene.background=new THREE.Color(B.bg);scene.fog=new THREE.FogExp2(B.fog,B.fogBase);
  document.getElementById('where').textContent=B.name;
  document.body.classList.toggle('in-lobby',id==='lobby');
  if(P)refreshDrinkBar();
}
/* 고요 카페는 처음 갈 때 짓는다 */
let C=null;
async function ensureCafe(){
  if(SPACES.cafe)return;
  const prev=B;C=await import('./goyo/scenes/cafe.js');
  C.buildCafe({add,beginSpace,box,plight,std,M,benchTex,texFor,blobMat,signTex,newAgent,FONT,text:{...CAFE,doorTo:'sauna'}});
  SPACES.cafe.group.visible=false;B=prev;
}
function switchSpace(to,then){
  if(state.busy)return;state.busy=true;walkTarget=null;pendingDoor=null;fade.classList.add('on');
  const leaveCafe=B.id==='cafe'&&to!=='cafe';if(leaveCafe)leftCafe();
  setTimeout(async()=>{
    if(to==='cafe'){try{await ensureCafe();}catch(e){console.error('cafe',e);fade.classList.remove('on');state.busy=false;return;}}
    resetSeat();setSpace(to);
    if(to==='sauna'){P.pos.set(1.5,0,-1);P.yaw=P.yawTarget=0;cam.yaw=Math.PI;saunaSay.visible=true;}
    else if(to==='cafe'){P.pos.set(0,0,1.7);P.yaw=P.yawTarget=Math.PI;cam.yaw=0;if(!cafeSeen){setCafeSeen(true);renderDock();}}
    else{P.pos.set(0,0,-2.6);P.yaw=P.yawTarget=0;cam.yaw=0;}
    cam.target.set(P.pos.x,1.3,P.pos.z);
    fade.classList.remove('on');state.busy=false;
    if(leaveCafe&&holdsAny(P)&&!cafeTipShown){cafeTipShown=true;toast(CAFE.tip);}
    then&&then();
  },300);
}

/* ================= 걷기 ================= */
const keys={};let walkTarget=null,pendingDoor=null;
addEventListener('keydown',e=>{if(state.mode==='world')keys[e.key.toLowerCase()]=true;});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
function blocked(x,z){const b=B.bounds;if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)return true;return B.obst.some(o=>x>o.x0-.25&&x<o.x1+.25&&z>o.z0-.25&&z<o.z1+.25);}
function walkTo(pt){releaseReserved();P.mode="free";const b=B.bounds;walkTarget=V(clamp(pt.x,b.x0,b.x1),0,clamp(pt.z,b.z0,b.z1));}
/* 앉기와 일어서기 (사우나 고요 input/actions.js, scenes/kit.js seatPos, scenes/seat-style.js seatEnter를 옮김) */
const WALK_STUCK_SIT=.8;
const seatPos=s=>V(s.x,s.top+.07-.4,s.z);
function nearestFreeSeat(pt){let best=null,bd=1e9;for(const s of B.seats){if(s.occ)continue;const d=Math.hypot(s.x-pt.x,s.z-pt.z);if(d<bd){bd=d;best=s;}}return best;}
function startHop(to,yaw,sit,then,arc,dur){P.mode="hop";P.hop={from:P.pos.clone(),to,t:0,dur:dur||.55,arc:arc===undefined?.32:arc,then};P.yawTarget=yaw;P.sitTarget=sit?1:0;P.moving=false;}
function releaseReserved(){if(P.pendingSeat&&P.pendingSeat.occ===P)P.pendingSeat.occ=null;P.pendingSeat=null;}
function standUp(then){const s=P.seat;if(!s){then&&then();return;}if(s.occ===P)s.occ=null;P.seat=null;
  startHop(s.front.clone(),s.yaw,false,()=>{P.mode="free";then&&then();},.32);}
function afterStand(fn){if(P.seat){standUp(fn);return;}if(P.mode==="hop")return;fn();}
function goToSeat(seat){if(!seat)return;if(P.seat){standUp(()=>goToSeat(seat));return;}if(P.mode==="hop")return;
  walkTo(seat.front);seat.occ=P;P.pendingSeat=seat;P.mode="toSeat";pendingDoor={seat};}
function sitOn(s){P.pendingSeat=null;P.seat=s;startHop(seatPos(s),s.yaw,true,()=>{P.moving=false;P.mode="seated";},.32);}
function resetSeat(){if(P.seat&&P.seat.occ===P)P.seat.occ=null;P.seat=null;releaseReserved();P.mode="free";P.hop=null;P.sitBlend=P.sitTarget=0;P.pos.y=0;}
function updateHop(dt){const h=P.hop;h.t+=dt/h.dur;const t=Math.min(h.t,1);P.pos.lerpVectors(h.from,h.to,t);P.pos.y+=Math.sin(Math.PI*t)*h.arc;
  if(t>=1){P.hop=null;P.mode="free";h.then&&h.then();}}
function goToDoor(id){
  if(B.id!=='sauna'){switchSpace('sauna',()=>goToDoor(id));return;}
  if(P.seat||P.mode==="hop"){afterStand(()=>goToDoor(id));return;}
  const p=byId[id];
  if(p.locked){toast('4차 최종 프로젝트에서 열리는 문이에요 🔒');walkTo(doors[id].front);return;}
  pendingDoor={place:id};walkTo(doors[id].front);
}
function movePlayer(dt){
  if(P.mode==="hop"){if(P.hop)updateHop(dt);return;}
  const sp=2.6;let dx=0,dz=0;
  const f=V(-Math.sin(cam.yaw),0,-Math.cos(cam.yaw)),r=V(Math.cos(cam.yaw),0,-Math.sin(cam.yaw));
  if(keys['w']||keys['arrowup']){dx+=f.x;dz+=f.z;}if(keys['s']||keys['arrowdown']){dx-=f.x;dz-=f.z;}
  if(keys['d']||keys['arrowright']){dx+=r.x;dz+=r.z;}if(keys['a']||keys['arrowleft']){dx-=r.x;dz-=r.z;}
  if(P.mode==="seated"){P.moving=false;if(dx||dz)standUp();return;}
  if(dx||dz){walkTarget=null;pendingDoor=null;releaseReserved();if(P.mode==="toSeat")P.mode="free";}
  else if(walkTarget){dx=walkTarget.x-P.pos.x;dz=walkTarget.z-P.pos.z;const L=Math.hypot(dx,dz);
    if(L<.08){walkTarget=null;P.moving=false;const pd=pendingDoor;pendingDoor=null;
      if(pd&&pd.seat)sitOn(pd.seat);else if(pd&&pd.place)enterPlace(pd.place,true);else if(pd&&pd.to)switchSpace(pd.to);else if(pd&&pd.order)receiveOrder(pd.order);return;}}
  const L=Math.hypot(dx,dz);if(!L){P.moving=false;return;}
  const step=Math.min(sp*dt,walkTarget?Math.hypot(walkTarget.x-P.pos.x,walkTarget.z-P.pos.z):sp*dt);
  const nx=P.pos.x+dx/L*step,nz=P.pos.z+dz/L*step;let moved=false;
  if(!blocked(nx,nz)){P.pos.x=nx;P.pos.z=nz;moved=true;}
  else if(!blocked(nx,P.pos.z)){P.pos.x=nx;moved=true;}
  else if(!blocked(P.pos.x,nz)){P.pos.z=nz;moved=true;}
  P.moving=moved;if(!moved&&walkTarget){const pd=pendingDoor,near=Math.hypot(walkTarget.x-P.pos.x,walkTarget.z-P.pos.z)<=WALK_STUCK_SIT;walkTarget=null;pendingDoor=null;
    if(pd&&pd.seat&&near)sitOn(pd.seat);else{releaseReserved();P.mode="free";}}
  P.yawTarget=Math.atan2(dx,dz);
  /* 로비: 입구 발 안쪽으로 걸어 들어가면 사우나 */
  if(B.id==='lobby'&&P.moving&&Math.abs(P.pos.x)<1.25&&P.pos.z<ZB+.7+.25)switchSpace('sauna');
}

/* ================= 입력 ================= */
const isTouch=matchMedia('(pointer:coarse)').matches;
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function pick(x,y){ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);return ray.intersectObjects(B.click,false)[0]||null;}
let down=null;
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,yaw:cam.yaw,pitch:cam.pitch,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{
  if(state.mode!=='world')return;
  if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)>6)down.moved=true;
    if(down.moved){cam.yaw=down.yaw-dx*.006;cam.pitch=clamp(down.pitch+dy*.004,.12,1.05);}}
  else if(!isTouch){const h=pick(e.clientX,e.clientY);const k=h&&h.object.userData.kind;setHover(h&&k==='door'&&h.object.userData.place?h.object.userData.place:null);canvas.style.cursor=k&&k!=='floor'?'pointer':'default';}
});
canvas.addEventListener('pointerup',e=>{
  if(down&&!down.moved&&state.mode==='world'&&!state.busy){const h=pick(e.clientX,e.clientY);
    if(!(h&&h.object.userData.kind==='counter'))closeCafeMenu();
    if(h){const u=h.object.userData;
      if(u.kind==='counter'&&B.id==='cafe')openCafeMenu();
      else if(u.kind==='door'&&u.place)goToDoor(u.place);
      else if(u.kind==='door'&&u.to){ if(B.id==='lobby')switchSpace('sauna'); else afterStand(()=>{walkTo(B.lobbyDoor.front);pendingDoor={to:u.to};}); }
      else if(u.kind==='banner'){if(P.seat)standUp();openInfo(u.slot);}
      else if(u.kind==='desk'){if(P.seat)standUp();openQuick(true);}
      else if(u.kind==='cat'&&C)C.petCat(B.cat);
      else if(u.kind==='poster'){closeCafeMenu();openEnd();}
      else if(u.kind==='bench'){const s=nearestFreeSeat(h.point);if(s&&s!==P.seat)goToSeat(s);}
      else {const t=h.point.clone();afterStand(()=>{walkTo(t);pendingDoor=null;});} }}
  down=null;
});
canvas.addEventListener('wheel',e=>{cam.dist=clamp(cam.dist+e.deltaY*.004,2.6,8);},{passive:true});
function setHover(id){
  if(state.hovered===id)return;
  if(state.hovered&&doors[state.hovered])doors[state.hovered].sign.scale.setScalar(1);
  state.hovered=id;if(id&&doors[id])doors[id].sign.scale.setScalar(1.08);
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;const tall=camera.aspect<.8;camera.fov=tall?70:56;camera.updateProjectionMatrix();cam.dist=tall?7.2:5.2;}
addEventListener('resize',resize);

/* ================= 배너 자세히 ================= */
function openInfo(slot){
  const box=document.getElementById('infoBox');
  const pg=slot==='profile'?PAGES.profile:PAGES.strengths;
  box.classList.toggle('wide',!!pg);
  if(pg){ box.innerHTML=stage(pg)+`<div class="row2"><button class="go" data-close>닫기</button></div>`; openModal('infoModal'); requestAnimationFrame(()=>fitStages(box)); return; }
  if(slot==='profile'){
    box.innerHTML=`<div class="eyebrow">프로필</div><h3>${PROFILE.title}</h3><p>${PROFILE.text}</p>
      <div class="tl">${PROFILE.flow.map(e=>`<div><small>${e[0]}</small><b>${e[1]}</b><span>${e[2]}</span></div>`).join('')}</div>
      <h4>Experience</h4><div class="tl">${PROFILE.exp.map(e=>`<div><b>${e[0]}</b><small>${e[1]}</small><span>${e[2]}</span></div>`).join('')}</div>
      <h4>Career</h4><div class="tl">${PROFILE.career.map(e=>`<div><b>${e[0]}</b><small>${e[1]}</small><span>${e[2]}</span></div>`).join('')}</div>
      <div class="row2"><button class="go" data-close>닫기</button></div>`;
  }else{
    box.innerHTML=`<div class="eyebrow">${HOW_HEAD.title}</div><h3>${HOW_HEAD.sub}</h3>
      <div class="how">${HOW.map(h=>`<div><small>${h[0]}</small><b>${h[1].replace('구조적 사고와 ','구조적 사고와<br>').replace('깊이 있는 ','깊이 있는<br>')}</b>${h[2].map(q=>`<q>“${q[0].replace(/\n/g,'<br>')}”</q><em>- ${q[1]}</em>`).join('')}</div>`).join('')}</div>
      <div class="row2"><button class="go" data-close>닫기</button></div>`;
  }
  openModal('infoModal');
}

/* ================= 장소 들어가기·나오기 ================= */
const placeEl=document.getElementById('place'),quickEl=document.getElementById('quick'),fade=document.getElementById('fade');
function enterPlace(id,animate){
  const p=byId[id];
  if(p.locked){toast('4차 최종 프로젝트에서 열리는 문이에요 🔒');return;}
  if(state.busy)return;setHover(null);
  if(!animate){state.lastDoor=null;openPlace(p);return;}
  state.busy=true;state.lastDoor=id;fade.classList.add('on');
  setTimeout(()=>{openPlace(p);fade.classList.remove('on');state.busy=false;},300);
}
function openPlace(p){
  placeEl.style.setProperty('--pc',p.color);placeEl.style.setProperty('--soft',p.soft);
  placeEl.innerHTML=placeHTML(p);placeEl.scrollTop=0;fitStages(placeEl);
  placeEl.classList.add('open');placeEl.setAttribute('aria-hidden','false');
  state.mode='place';Object.keys(keys).forEach(k=>keys[k]=false);
  const isNew=!stamps.has(p.id);stamps.add(p.id);saveStamps();refreshStamps();
  if(isNew)toast(`방문 도장 ${stamps.size}/${OPEN.length}`);
  bindPlace(p);
}
function closePlace(){
  placeEl.classList.remove('open');placeEl.setAttribute('aria-hidden','true');
  state.mode='world';
  const id=state.lastDoor;state.lastDoor=null;
  if(id&&B.id==='sauna'){resetSeat();const d=doors[id];P.pos.copy(d.front).addScaledVector(V(Math.sin(d.yaw),0,Math.cos(d.yaw)),.5);P.yawTarget=P.yaw=d.yaw;}
  if(stamps.size===OPEN.length&&!doneShown){doneShown=true;setTimeout(()=>openModal('doneModal'),350);}
}
function goNext(p){const i=OPEN.findIndex(x=>x.id===p.id);const nx=OPEN[(i+1)%OPEN.length];state.lastDoor=B.id==='sauna'?nx.id:null;openPlace(nx);}

/* ---------- 장소 화면 ---------- */

const sk=n=>Array.from({length:n},(_,i)=>`<div class="sk" style="width:${[92,78,64,86,70][i%5]}%"></div>`).join('');
function placeHTML(p){
  const nums=p.nums.map(n=>n?`<div class="s-num"><b>${n[0]}</b><span>${n[1]||'&nbsp;'}</span></div>`:`<div class="s-num ph"><b>숫자</b><span>[확인 필요]</span></div>`).join('');
  const meta=p.meta?`<dl class="s-meta">${p.meta.map(m=>`<dt>${m[0]}</dt><dd>${m[1]}</dd>`).join('')}</dl>`:'';
  const C=p.case||{};
  const blk=o=>o?`${(o.p||[]).map(t=>`<p class="s-text">${t}</p>`).join('')}${o.list?`<dl class="s-list">${o.list.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>`:''}${(o.after||[]).map(t=>`<p class="s-text">${t}</p>`).join('')}`:'';
  const cards=(arr,cls='')=>`<div class="s-cards ${cls}">${arr.map(x=>`<div><small>${x[0]}</small><b>${x[1]}</b>${x[2]?`<span>${x[2]}</span>`:''}</div>`).join('')}</div>`;
  const viewer=(list,label)=>{const slides=list.map(x=>typeof x==='string'?{name:x}:x);
    return `<div class="s-head"><span class="s-label">${label}</span><span class="s-note">PDF 포트폴리오와 같은 내용, ${slides.length}장</span></div>
    <div class="viewer" data-i="0"><div class="track">${slides.map((x,i)=>x.html?`<div class="slide slide-pg">${x.html}</div>`:x.img?`<div class="slide"><img src="${x.img}" alt="${x.name}" loading="lazy"></div>`:`<div class="slide ph"><span class="n">${String(i+1).padStart(2,'0')}</span><b>${x.name}</b><em>피그마 장표 이미지가 들어갈 자리</em></div>`).join('')}</div>
    <button class="nav prev" aria-label="이전">‹</button><button class="nav next" aria-label="다음">›</button><div class="count">1 / ${slides.length}</div></div>
    <ol class="thumbs">${slides.map((x,i)=>`<li data-i="${i}" class="${i===0?'on':''}">${String(i+1).padStart(2,'0')} ${x.name}</li>`).join('')}</ol>`;};
  let detail='';
  if(p.type==='case'){
    detail=`<div class="s-head"><span class="s-label">케이스</span></div>
    ${CASE_SECTIONS.map((c,i)=>{
      let body=sk(3);
      if(i===0&&C.problem) body=blk(C.problem);
      if(i===1&&C.role) body=blk(C.role);
      if(i===2){
        body=C.ai?`<p class="s-text">${C.ai.lead}</p><table class="s-ai"><thead><tr><th>AI가 한 것</th><th>내가 결정한 것</th></tr></thead><tbody>${C.ai.rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table>`:'';
        body+=cards(p.process);
        if(p.sub) body+=`<h4 class="s-subttl">${p.sub.title}</h4><p class="s-guide">${p.sub.lead}</p>${cards(p.sub.cards,'s-cards-sub')}${p.sub.note?`<p class="s-guide">${p.sub.note}</p>`:''}`;
      }
      if(i===3) body=C.result?blk(C.result)+(C.result.img?`<img class="s-img" src="${C.result.img.src}" alt="${C.result.img.alt}" loading="lazy">`:''):sk(2)+`<div class="imgph">전후 비교 이미지 자리</div>`;
      if(i===4&&C.learned) body=blk(C.learned);
      if(i===5) body=`<div class="s-links">${p.links.map(l=>l[1]?`<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`:`<span>${l[0]} (준비 중)</span>`).join('')}</div>`;
      const filled=[C.problem,C.role,C.ai,C.result,C.learned,true][i];
      return `<section class="s-sec"><div class="s-sec-h"><span>${String(i+1).padStart(2,'0')}</span><h3>${c[0]}</h3></div>${filled?'':`<p class="s-guide">${c[1]}</p>`}${body}</section>`; }).join('')}
    ${p.slides?viewer(p.slides,'장표'):''}`;
  } else {
    detail=viewer(p.slides,'장표');
  }
  const ov=PAGES['ov_'+p.id];
  if(ov){
    const rest=(p.slides||[]).filter(x=>typeof x!=='string'&&x.img&&x.name!=='개요');
    return `<div class="p-head"><button class="back" data-act="back">← 돌아가기</button><span class="ttl">${p.name}</span></div>
  <div class="wrap wrap-pg">
    ${viewer([{name:'개요',html:stage(ov)},...(rest.length?rest:[{name:DETAIL_NOTE.label,html:noteStage(p)}])],'장표')}
    <div class="foot"><button data-act="back">← 돌아가기</button><button class="go" data-act="next">다음 장소 →</button></div>
  </div>`;
  }
  return `<div class="p-head"><button class="back" data-act="back">← 돌아가기</button><span class="ttl">${p.name}</span></div>
  <div class="wrap">
    <section class="s-hero">
      <div class="s-top"><span class="s-label">개요</span><span class="s-proj">${p.tag||p.name}</span></div>
      <h1>${p.title||p.name}</h1>
      <p class="s-sub">${p.sub||p.desc}</p>
      ${meta}
      <div class="s-nums">${nums}</div>
    </section>
    ${detail}
    <div class="foot"><button data-act="back">← 돌아가기</button><button class="go" data-act="next">다음 장소 →</button></div>
  </div>`;
}
function bindPlace(p){
  placeEl.querySelectorAll('[data-act="back"]').forEach(b=>b.onclick=closePlace);
  placeEl.querySelector('[data-act="next"]').onclick=()=>goNext(p);
  placeEl.querySelectorAll('.toc a').forEach(a=>a.onclick=e=>{ e.preventDefault(); placeEl.querySelector(a.getAttribute('href')).scrollIntoView({behavior:'smooth'}); });
  const v=placeEl.querySelector('.viewer'); if(!v) return;
  const track=v.querySelector('.track'), n=track.children.length, count=v.querySelector('.count'), th=[...placeEl.querySelectorAll('.thumbs li')];
  const go=i=>{ i=(i+n)%n; v.dataset.i=i; track.style.transform=`translateX(${-i*100}%)`; count.textContent=`${i+1} / ${n}`; th.forEach((t,k)=>t.classList.toggle('on',k===i)); const ul=th[i].parentNode,r=th[i].getBoundingClientRect(),ur=ul.getBoundingClientRect(); ul.scrollBy({left:r.left-ur.left-(ur.width-r.width)/2,behavior:'smooth'}); };
  v.querySelector('.prev').onclick=()=>go(+v.dataset.i-1); v.querySelector('.next').onclick=()=>go(+v.dataset.i+1);
  th.forEach(t=>t.onclick=()=>go(+t.dataset.i));
  let sx=null; v.addEventListener('pointerdown',e=>sx=e.clientX); v.addEventListener('pointerup',e=>{ if(sx==null) return; const dx=e.clientX-sx; if(Math.abs(dx)>40) go(+v.dataset.i+(dx<0?1:-1)); sx=null; });
}
addEventListener('keydown',e=>{
  if(state.mode!=='place') return;
  const v=placeEl.querySelector('.viewer');
  if(e.key==='Escape') closePlace();
  if(v && (e.key==='ArrowRight'||e.key==='ArrowLeft')) v.querySelector(e.key==='ArrowRight'?'.next':'.prev').click();
});

/* ---------- 바로 보기 ---------- */

function quickHTML(intro){
  if(PAGES.cover&&PAGES.toc&&intro) return `<div class="q-head"><b>김유민 바로 보기</b><div class="q-acts">${pdfBtnHTML('q-pdf',PDF.label)}<button id="qClose">닫기 ✕</button></div></div>
  <div class="q-pages">${stage(PAGES.cover)}${stage(PAGES.toc,'stage-toc')}</div>`;
  if(PAGES.cover&&PAGES.toc) return `<div class="q-head"><b>김유민 바로 보기</b><div class="q-acts">${pdfBtnHTML('q-pdf',PDF.label)}<button id="qClose">닫기 ✕</button></div></div>
  <div class="q-pages">${stage(PAGES.cover)}${stage(PAGES.profile)}${stage(PAGES.strengths)}${stage(PAGES.toc,'stage-toc')}${OPEN.map(p=>`<div class="q-proj" id="q-${p.id}">${placeStages(p)}</div>`).join('')}${stage(`<img src="${CAFE.endImg}" alt="" style="display:block;width:1920px;height:1080px">`)}</div>`;
  const blur=[16,11,5,0,0];
  return `<div class="q-head"><b>김유민 바로 보기</b><button id="qClose">닫기 ✕</button></div>
  <section class="pc pc-cover">
    <div class="pc-top"><span>${COVER.left}</span><span>${COVER.right}</span></div>
    <div class="pc-word" aria-label="${COVER.word}">${[...COVER.word].map((ch,i)=>`<span style="filter:blur(${blur[i]||0}px)">${ch}</span>`).join('')}</div>
    <h1>${COVER.line}</h1>
    <div class="pc-bottom"><span>${COVER.name}</span><a href="mailto:${COVER.email}">E. ${COVER.email}</a></div>
  </section>
  <section class="pc pc-toc">
    <div class="pc-top"><span>${TOC.label}</span><span>김유민</span></div>
    <h2>${TOC.title}</h2>
    <div class="pc-cards">${OPEN.map(p=>`<button class="pc-card row" data-id="${p.id}" style="--tc:${p.tc}">
      <img src="${p.img}" alt="${p.tocName}" loading="lazy">
      <small>${p.label}</small><b>${p.tocName}</b><em>${p.year}</em>
      <p>${p.desc}</p><hr>
      <strong>${p.toc[0]}</strong><span>${p.toc[1]}</span></button>`).join('')}</div>
  </section>`;
}
function openQuick(intro){
  quickEl.innerHTML=quickHTML(intro===true); quickEl.scrollTop=0; quickEl.classList.add('open'); quickEl.setAttribute('aria-hidden','false'); fitStages(quickEl);
  quickEl.querySelector('#qClose').onclick=closeQuick;
  quickEl.querySelectorAll('.row, .pg-card[data-id]').forEach(r=>r.onclick=()=>{ const p=byId[r.dataset.id]; if(p.locked){ toast('4차 최종 프로젝트에서 열려요 🔒'); return; } const t=quickEl.querySelector('#q-'+p.id); if(t){ t.scrollIntoView({behavior:'smooth',block:'start'}); return; } closeQuick(); enterPlace(p.id,false); });
}
function openEnd(){
  quickEl.innerHTML=`<div class="q-head"><b>${CAFE.endTitle}</b><button id="qClose">닫기 ✕</button></div><div class="q-pages">${stage(`<img src="${CAFE.endImg}" alt="" style="display:block;width:1920px;height:1080px">`)}</div>`;
  quickEl.scrollTop=0;quickEl.classList.add('open');quickEl.setAttribute('aria-hidden','false');fitStages(quickEl);
  quickEl.querySelector('#qClose').onclick=closeQuick;
}
function endSeen(){try{return localStorage.getItem('pf-end-seen')==='1';}catch(e){return false;}}
function setEndSeen(v=true){try{v?localStorage.setItem('pf-end-seen','1'):localStorage.removeItem('pf-end-seen');}catch(e){}}
function closeQuick(){ quickEl.classList.remove('open'); quickEl.setAttribute('aria-hidden','true'); }
document.getElementById('quickBtn').onclick=openQuick;

/* ================= 도크·모달·토스트 ================= */
function renderDock(){
  document.getElementById('dock').innerHTML=`<button data-id="lobby" style="--c:#27405e">로비</button>`+PLACES.map(p=>`<button data-id="${p.id}" class="${stamps.has(p.id)?'seen':''}" style="--c:${p.color}">${p.locked?'🔒 ':''}${p.name}</button>`).join('')
    +`<button data-id="cafe" class="${stamps.size===OPEN.length?'':'dock-locked'}" style="--c:#8a5a3b">☕ ${CAFE.name}${cafeNew()?`<span class="dock-new">${CAFE.badge}</span>`:''}</button>`;
  document.querySelectorAll('#dock button').forEach(b=>b.onclick=()=>{if(state.mode!=='world'||state.busy)return;
    if(b.dataset.id==='lobby'){if(B.id!=='lobby')switchSpace('lobby');return;}
    if(b.dataset.id==='cafe'){if(stamps.size!==OPEN.length){toast(CAFE.locked);return;}if(B.id!=='cafe')goCafe();return;}goToDoor(b.dataset.id);});
}
function openModal(id){document.getElementById(id).classList.add('open');}
document.querySelectorAll('.modal').forEach(m=>{m.addEventListener('click',e=>{if(e.target===m||e.target.hasAttribute('data-close'))m.classList.remove('open');});});
document.getElementById('stampBtn').onclick=()=>openModal('stampModal');
document.getElementById('stampReset').onclick=()=>{stamps.clear();doneShown=false;saveStamps();setCafeSeen(false);setEndSeen(false);refreshStamps();};
let cafeSeen=false;
try{ cafeSeen=localStorage.getItem('pf-cafe-seen')==='1'; }catch(e){}
function cafeNew(){return stamps.size===OPEN.length&&!cafeSeen;}
function setCafeSeen(v){cafeSeen=v;try{ if(v)localStorage.setItem('pf-cafe-seen','1');else localStorage.removeItem('pf-cafe-seen'); }catch(e){}}
function goCafe(){switchSpace('cafe',()=>{toast(CAFE.ready);pulseOrder();});}

/* ================= 고요 카페 주문, 들기 (사우나 고요 cafe/order.js를 혼자 쓰는 화면에 맞게 옮김) ================= */
const COUNTER_SPOT=V(0,0,-1.72);
const cafeMenu=document.getElementById('cafeMenu'),drinkBar=document.getElementById('drinkBar'),aOrder=document.getElementById('aOrder');
const cafeIcon=id=>`assets/cafe/${id}.png`;
let cafeReceiving=false,cafeTipShown=false;
const itemName=id=>CAFE.items[id]||id;
{ const M2=CAFE.menu;cafeMenu.setAttribute('aria-label',M2.label);drinkBar.setAttribute('aria-label',CAFE.held);
  cafeMenu.querySelector('.cm-head span').textContent=M2.head;cafeMenu.querySelector('.cm-free').textContent=M2.free;cafeMenu.querySelector('.cm-sub').textContent=M2.carry;
  const list=cafeMenu.querySelector('.cm-list');
  [[M2.drinks,true],[M2.food,false]].forEach(([title,drink])=>{
    const h=document.createElement('p');h.className='cm-group';h.textContent=title;list.append(h);
    const grid=document.createElement('div');grid.className='cm-grid';list.append(grid);
    MENU.filter(m=>(m.kind==='drink')===drink).forEach(m=>{const b=document.createElement('button');b.type='button';
      const icon=document.createElement('img');icon.className='cm-icon';icon.src=cafeIcon(m.id);icon.alt='';icon.width=icon.height=32;icon.decoding='async';
      const name=document.createElement('span');name.textContent=itemName(m.id);
      b.append(icon,name);b.onclick=()=>placeOrder(m.id);grid.append(b);});
  });
  aOrder.textContent=CAFE.order;aOrder.onclick=()=>{if(cafeMenu.hidden)openCafeMenu();else closeCafeMenu();};
  document.querySelector('#aUse span').textContent=CAFE.sip;document.querySelector('#aBite span').textContent=CAFE.bite;document.getElementById('aDrop').textContent=CAFE.drop;
  document.getElementById('aUse').onclick=()=>useItem(P,1);document.getElementById('aBite').onclick=()=>useItem(P,0);
  document.getElementById('aDrop').onclick=()=>{dropItem(P);refreshDrinkBar();};
  addEventListener('keydown',e=>{if(e.key==='Escape')closeCafeMenu();else if(e.key==='1'&&!e.repeat&&state.mode==='world'&&B.id==='cafe')aOrder.click();}); }
function openCafeMenu(){if(B.id!=='cafe')return;cafeMenu.hidden=false;aOrder.setAttribute('aria-expanded','true');}
function closeCafeMenu(){cafeMenu.hidden=true;aOrder.setAttribute('aria-expanded','false');}
function pulseOrder(){aOrder.classList.remove('pulse');void aOrder.offsetWidth;aOrder.classList.add('pulse');}
function placeOrder(id){
  const m=menuItem(id);closeCafeMenu();if(!m||B.id!=='cafe'||cafeReceiving||state.busy)return;
  toast(CAFE.going(itemName(id)));afterStand(()=>{walkTo(COUNTER_SPOT);pendingDoor={order:id};});
}
function receiveOrder(id){
  const g=B.goyo;if(B.id!=='cafe'||!g)return;
  cafeReceiving=true;P.yawTarget=Math.atan2(g.pos.x-P.pos.x,g.pos.z-P.pos.z);
  g.giveT=0;g.gave=false;g.onGive=()=>{g.onGive=null;if(!cafeReceiving||B.id!=='cafe')return;cafeReceiving=false;
    holdItem(P,id);refreshDrinkBar();toast(CAFE.got(itemName(id)));
    if(!endSeen()){setEndSeen();setTimeout(()=>{if(state.mode==='world'&&B.id==='cafe')openEnd();},1400);} };
}
function leftCafe(){const g=SPACES.cafe&&SPACES.cafe.goyo;if(g)g.onGive=null;cafeReceiving=false;closeCafeMenu();}
function refreshDrinkBar(){const d=heldIn(P,1),f=heldIn(P,0),inCafe=B.id==='cafe';
  drinkBar.hidden=!(d||f||inCafe);aOrder.hidden=!inCafe;document.getElementById('orderSep').hidden=!(inCafe&&(d||f));
  document.getElementById('aUse').hidden=!d;document.getElementById('aBite').hidden=!f;document.getElementById('aDrop').hidden=!(d||f);
  if(d)document.getElementById('useIcon').src=cafeIcon(d);if(f)document.getElementById('biteIcon').src=cafeIcon(f);}
{ const D=CAFE.done; document.getElementById('doneTitle').textContent=D.title; document.getElementById('doneText').innerHTML=D.lines.join('<br>');
  document.getElementById('doneClose').textContent=D.close; const g=document.getElementById('doneGo'); g.textContent=D.go;
  g.onclick=()=>{document.getElementById('doneModal').classList.remove('open');if(state.mode==='world')goCafe();}; }
let toastT;function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600);}

/* ================= 시작 ================= */
let P;
const clock=new THREE.Clock();
async function start(){
  try{await Promise.race([Promise.all(['700 58px Pretendard','500 30px Pretendard','600 36px Pretendard','700 96px Pretendard'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]);}catch(e){}
  buildLobby();buildSauna();
  /* 겨울 창밖 */
  try{const RR=await import('./goyo/core/renderer.js');RR.setRenderer(renderer);W=await import('./goyo/scenes/sauna-winter.js');
    B=SPACES.sauna;W.buildWinterView(add,saunaViews);for(const _ of W.winterJob()){}
  }catch(e){console.error('winter view',e);}
  P=newAgent('sheep','나');P.pos.set(.9,0,1.6);P.yaw=P.yawTarget=Math.PI;cam.yaw=0;cam.target.set(.9,1.3,1.6);
  setSpace('lobby');refreshStamps();resize();
  toast(isTouch?'바닥을 눌러 걷고, 배너와 데스크를 눌러 보세요':'바닥을 눌러 걸어요. 배너와 데스크도 눌러 보세요.');
  renderer.setAnimationLoop(loop);
}
function loop(){
  const dt=Math.min(.05,clock.getDelta());
  if(state.mode==='place')return;
  movePlayer(dt);animateAgent(P,dt);
  const g=B.id==='lobby'?lobbyGoyo:B.id==='cafe'?B.goyo:saunaGoyo;
  if(B.id==='sauna')g.yawTarget=Math.atan2(P.pos.x-g.pos.x,P.pos.z-g.pos.z);
  animateAgent(g,dt);
  if(C&&B.id==='cafe')C.updateCat(dt);
  if(B.id==='lobby'){const t=clock.elapsedTime;entryCues.forEach((m,i)=>{m.material.opacity=.25+.7*Math.max(0,Math.sin(t*2.2-i*.9));});}
  if(W&&B.id==='sauna')W.updateWinterView(dt,clock.elapsedTime);
  updateCamera(dt);
  renderer.render(scene,camera);
}
start();
