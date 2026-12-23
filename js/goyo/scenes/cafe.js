/* 고요 카페 마당. 사우나 고요 코드를 옮긴 것 */
import * as THREE from "three";
import {BufferGeometryUtils} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {rnd} from "../core/util.js";
import {canvasTex,grassTexture,panoTex,skyNightTex,skyTex} from "../textures.js";
import {onNight} from "./night.js";
import {makeCat,petCat,updateCat} from "./cafe-cat.js";
export {petCat,updateCat};

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const PAL={cream:"#f3ead3",lemon:"#f2cf63",piping:"#8a5a3b",ink:"#6b4426"};
const STRIPE=.45;
const srgb=hex=>new THREE.Color(hex).convertSRGBToLinear();

export function buildCafe(K){
  const {add,beginSpace,box,plight,std,M,benchTex,texFor,blobMat,signTex,newAgent,FONT,text}=K;
  const cyl=(rt,rb,h,mat,x,y,z,seg,kind)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||16),mat);m.position.set(x,y,z);return add(m,kind);};
  const mesh=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);return m;};
  const place=(g,x,z,yaw,kinds)=>{g.position.set(x,0,z);g.rotation.y=yaw;g.updateMatrix();[...g.children].forEach(m=>{m.applyMatrix4(g.matrix);add(m,kinds&&kinds.get(m));});};

  const stripeTex=canvasTex(128,32,(c,w,h)=>{c.fillStyle=PAL.cream;c.fillRect(0,0,w,h);c.fillStyle=PAL.lemon;c.fillRect(0,0,w/2,h);},true);
  const scallopTex=canvasTex(128,96,(c,w,h)=>{const d=h*.36;
    c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h-d);c.ellipse(w/2,h-d,w/2,d-4,0,0,Math.PI,false);c.closePath();c.save();c.clip();
    c.fillStyle=PAL.cream;c.fillRect(0,0,w,h);c.fillStyle=PAL.lemon;c.fillRect(0,0,w/2,h);
    c.strokeStyle=PAL.piping;c.lineWidth=9;c.beginPath();c.ellipse(w/2,h-d,w/2,d-4,0,0,Math.PI,false);c.stroke();c.restore();},true);
  scallopTex.wrapT=THREE.ClampToEdgeWrapping;
  const font=(wt,px)=>wt+" "+px+"px "+FONT;
  const fitText=(c,t,x,y,wt,px,maxW)=>{let s=px;c.font=font(wt,s);while(s>12&&c.measureText(t).width>maxW){s-=2;c.font=font(wt,s);}c.fillText(t,x,y);};
  function lemonIcon(c,x,y,s){c.fillStyle=PAL.lemon;c.beginPath();c.ellipse(x,y,s,s*.72,-.35,0,7);c.fill();c.strokeStyle="#c99a2e";c.lineWidth=2;c.stroke();
    c.fillStyle="#7fa04a";c.beginPath();c.ellipse(x+s*.55,y-s*.8,s*.42,s*.2,-.6,0,7);c.fill();}
  const cafeSign=()=>canvasTex(512,150,(c,w,h)=>{c.fillStyle=PAL.piping;c.fillRect(0,0,w,h);c.fillStyle="#f6eedb";c.fillRect(9,9,w-18,h-18);
    c.fillStyle=PAL.ink;c.textAlign="center";c.textBaseline="middle";fitText(c,text.name,w/2,h/2+3,700,68,w-170);lemonIcon(c,62,h/2,26);lemonIcon(c,w-62,h/2,26);});
  const chalkTex=()=>canvasTex(256,320,(c,w,h)=>{c.fillStyle="#8a5a3b";c.fillRect(0,0,w,h);c.fillStyle="#34413a";c.fillRect(12,12,w-24,h-24);
    c.strokeStyle="#f3ead3";c.lineWidth=5;c.beginPath();c.moveTo(92,70);c.lineTo(100,150);c.lineTo(156,150);c.lineTo(164,70);c.stroke();c.beginPath();c.moveTo(164,90);c.arc(170,108,18,-Math.PI/2,Math.PI/2);c.stroke();
    c.strokeStyle="rgba(243,234,211,.7)";c.lineWidth=3;[110,128,146].forEach(x=>{c.beginPath();c.moveTo(x,58);c.quadraticCurveTo(x+8,44,x,30);c.stroke();});
    lemonIcon(c,70,140,16);c.fillStyle="#f3ead3";c.textAlign="center";c.textBaseline="middle";fitText(c,text.chalk[0],w/2,212,600,30,w-40);fitText(c,text.chalk[1],w/2,252,600,30,w-40);});
  const dirtTex=canvasTex(256,256,(c,w,h)=>{c.fillStyle="#a88a62";c.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){c.fillStyle=`hsla(${rnd(25,38)},${rnd(20,35)}%,${rnd(42,70)}%,.45)`;c.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3));}
    for(let i=0;i<40;i++){c.fillStyle=`hsl(30,${rnd(6,14)}%,${rnd(55,72)}%)`;c.beginPath();c.ellipse(rnd(0,w),rnd(0,h),rnd(2,5),rnd(1.5,3.5),rnd(0,3),0,7);c.fill();}},true);
  const dappleTex=canvasTex(1024,768,(c,w,h)=>{c.clearRect(0,0,w,h);
    for(let i=0;i<46;i++){const x=rnd(40,w-40),y=rnd(40,h-40),r=rnd(18,60);c.save();c.translate(x,y);c.scale(1,rnd(.5,.8));c.rotate(rnd(0,3));
      const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,"rgba(255,236,176,.85)");g.addColorStop(1,"rgba(255,236,176,0)");c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore();}},false,false);
  const panoDay=panoTex(["#9db1c4","#7e98a3","#5d7b62","#2f4a33"]),panoNight=panoTex(["#2a3350","#1f273f","#161d2e","#0c1018"]);
  panoNight.repeat.set(2,1);
  const skyDay=skyTex([[0,"#6f9cc9"],[.45,"#a9c7de"],[.5,"#e8e4d6"],[1,"#e8e4d6"]]),skyNight=skyNightTex();
  const grassTex=grassTexture();

  const EGG=new THREE.SphereGeometry(.045,14,10);
  const CM={
    white:std({color:0xf7f1e3,roughness:.7}),cream:std({color:0xf3ead3,roughness:.8}),lemon:std({color:srgb(0xf2c84a),roughness:.7}),
    top:std({map:texFor(benchTex,2,.6),color:0xd9b48a,roughness:.6}),wood:std({map:texFor(benchTex,1,1),color:0xc9a27a,roughness:.75}),
    plinth:std({color:0x8a5a3b,roughness:.9}),
    awning:std({map:stripeTex,roughness:.95,side:THREE.DoubleSide}),valance:std({map:scallopTex,alphaTest:.5,roughness:.95,side:THREE.DoubleSide}),
    glass:std({color:0xffffff,transparent:true,opacity:.26,roughness:.08,depthWrite:false}),
    lid:std({color:0xd9dcdf,roughness:.3,metalness:.7}),
    lemonade:std({color:0xf3c74e,emissive:0x2a1c00,roughness:.3}),sikhye:std({color:srgb(0xddcfa6),roughness:.4}),pomegranate:std({color:srgb(0xa3172f),roughness:.35}),gamsikcho:std({color:srgb(0xb5641c),roughness:.35}),
    tub:std({color:0xf4f6f6,transparent:true,opacity:.26,roughness:.25,depthWrite:false}),cap:std({color:srgb(0x3d9fe0),roughness:.4}),egg:std({color:srgb(0xb07a4a),roughness:.75}),barley:std({color:0xb9783a,roughness:.3}),greenTea:std({color:0x9cb35a,roughness:.3}),
    wicker:std({color:0xb98a52,roughness:1,side:THREE.DoubleSide}),
    leafSun:std({color:0x93ad4b,roughness:.95}),leafDeep:std({color:0x5f7d3a,roughness:.95}),bark:std({color:0x5b4130,roughness:1})
  };

  const space=beginSpace("cafe",{name:text.name,bg:0xe8e4d6,fog:0xe6e2cc,fogBase:.011,
    bounds:{x0:-6.7,x1:6.7,z0:-4.7,z1:3.9},cam:{x0:-12,x1:12,z0:-10,z1:10,y0:.4,y1:9}});
  const B=space;

  function stretchU(geo,k){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*k);}
  function valance(x0,z0,x1,z1,y0,y1,H){
    const len=Math.hypot(x1-x0,z1-z0),geo=new THREE.PlaneGeometry(len,H,1,1),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const t=(p.getX(i)+len/2)/len;p.setY(i,y0+(y1-y0)*t+(p.getY(i)-H/2));}
    geo.computeVertexNormals();stretchU(geo,len/STRIPE);
    const m=new THREE.Mesh(geo,CM.valance);
    m.position.set((x0+x1)/2,0,(z0+z1)/2);m.rotation.y=Math.atan2(-(z1-z0),x1-x0);add(m);
  }
  const STALL={cx:0,front:-2.3,back:-2.9,aw:{x:2.05,zf:-1.85,zb:-4.25,yf:2.55,yb:2.85}};
  const awningY=z=>{const a=STALL.aw;return a.yf+(a.yb-a.yf)*(z-a.zf)/(a.zb-a.zf);};
  function jar(x,y,z,r,h,liq,big){
    cyl(r*.9,r*.9,h*.72,liq,x,y+h*.38,z,18);
    const g=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,20,1,true),CM.glass);g.position.set(x,y+h/2,z);g.renderOrder=2;add(g);
    cyl(r*1.02,r*1.02,.025,CM.lid,x,y+h+.012,z,20);
    if(big){const k=new THREE.Mesh(new THREE.SphereGeometry(.035,12,10),CM.wood);k.position.set(x,y+h+.05,z);add(k);}
  }
  function tub(x,y,z,liq){const r=.06,h=.16;
    cyl(r*.95,r*.92,h*.84,liq,x,y+h*.43,z,18);
    const g=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.97,h,20,1,true),CM.tub);g.position.set(x,y+h/2,z);g.renderOrder=2;add(g);
    cyl(r*1.06,r*1.06,.03,CM.cap,x,y+h+.015,z,20);
  }
  function stall(){
    const a=STALL.aw,cz=(STALL.front+STALL.back)/2;
    box(3.24,.06,.64,CM.plinth,0,.03,cz);
    box(3.2,.7,.6,CM.cream,0,.41,cz,"counter");
    for(let i=0;i<7;i++)box(.2,.56,.025,CM.lemon,-1.35+i*.45,.41,STALL.front-.012);
    box(3.42,.05,.76,CM.top,0,.785,cz-.02,"counter");
    B.obst.push({x0:-1.75,x1:1.75,z0:-4.1,z1:STALL.front});
    box(2.9,.9,.4,CM.wood,0,.45,-3.75);box(2.96,.04,.44,CM.top,0,.92,-3.75);
    [[-.9,CM.barley],[-.45,CM.greenTea]].forEach(([x,liq])=>jar(x,.94,-3.75,.11,.3,liq));
    cyl(.05,.045,.22,CM.cream,.5,1.05,-3.75,14);cyl(.05,.045,.22,CM.cream,.64,1.05,-3.72,14);
    [[-1.75,-2.25],[1.75,-2.25],[-1.75,-3.95],[1.75,-3.95]].forEach(([x,z])=>{const h=awningY(z);box(.09,h,.09,CM.white,x,h/2,z);});
    box(3.6,.08,.08,CM.white,0,awningY(-2.25)-.06,-2.25);box(3.6,.08,.08,CM.white,0,awningY(-3.95)-.06,-3.95);
    const len=Math.hypot(a.zf-a.zb,a.yb-a.yf),tilt=Math.atan2(a.yb-a.yf,a.zf-a.zb);
    const tg=new THREE.PlaneGeometry(a.x*2,len);stretchU(tg,a.x*2/STRIPE);
    const top=new THREE.Mesh(tg,CM.awning);
    top.position.set(0,(a.yf+a.yb)/2,(a.zf+a.zb)/2);top.rotation.x=tilt-Math.PI/2;add(top);
    const H=.34;
    valance(-a.x,a.zf,a.x,a.zf,a.yf,a.yf,H);valance(a.x,a.zb,-a.x,a.zb,a.yb,a.yb,H);
    valance(-a.x,a.zb,-a.x,a.zf,a.yb,a.yf,H);valance(a.x,a.zf,a.x,a.zb,a.yf,a.yb,H);
    const sy=awningY(-2.2)+.33,tex=cafeSign();
    box(2.0,.6,.05,CM.wood,0,sy,-2.2);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.94,.56),std({map:tex,roughness:.7}));f.position.set(0,sy,-2.17);add(f);
    const bk=f.clone();bk.rotation.y=Math.PI;bk.position.z=-2.23;add(bk);
    const ty=.81;
    const bs=new THREE.Mesh(new THREE.CylinderGeometry(.2,.16,.12,18,1,true),CM.wicker);bs.position.set(-1.15,ty+.06,-2.55);add(bs);
    cyl(.16,.16,.01,CM.wicker,-1.15,ty+.005,-2.55,18);
    [[0,0],[1.05,0],[2.1,0],[3.15,0],[4.2,0],[5.25,0],[.5,1],[2.6,1],[4.7,1]].forEach(([a,up],i)=>{const r=up?.06:.115,e=new THREE.Mesh(EGG,CM.egg);
      e.scale.set(.85,1.12,.85);e.rotation.set(1.2+(i%3)*.3,a,.4);e.position.set(-1.15+Math.cos(a)*r,ty+.07+up*.07,-2.55+Math.sin(a)*r);add(e);});
    [[-.64,CM.sikhye],[-.47,CM.pomegranate],[-.3,CM.gamsikcho]].forEach(([x,liq])=>tub(x,ty,-2.5,liq));
    box(.38,.06,.36,CM.wood,.85,ty+.03,-2.62);jar(.85,ty+.06,-2.62,.17,.44,CM.lemonade,true);
    box(.05,.04,.06,CM.lid,.85,ty+.16,-2.43);
    cyl(.048,.04,.18,CM.cream,1.2,ty+.09,-2.45,14);
    cyl(.055,.05,.12,CM.white,1.38,ty+.06,-2.58,14);
    [0,1,2,3,4].forEach(i=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.22,6),i%2?CM.lemon:CM.white);s.position.set(1.38+(i-2)*.012,ty+.17,-2.58+(i%3-1)*.012);s.rotation.set((i%3-1)*.15,0,(i-2)*.08);add(s);});
  }
  function tableSet(x,z){
    cyl(.5,.5,.05,CM.top,x,.72,z,24);cyl(.045,.05,.7,CM.white,x,.36,z,10);cyl(.24,.27,.03,CM.white,x,.015,z,18);
    B.obst.push({x0:x-.5,x1:x+.5,z0:z-.5,z1:z+.5});
    [[-.8,Math.PI/2],[.8,-Math.PI/2]].forEach(([dx,yaw])=>chair(x+dx,z,yaw));
  }
  function chair(x,z,yaw){
    const g=new THREE.Group(),kinds=new Map();
    const seat=mesh(new THREE.BoxGeometry(.42,.04,.42),CM.wood,0,.45,0);g.add(seat);kinds.set(seat,"bench");
    [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]].forEach(([lx,lz])=>g.add(mesh(new THREE.BoxGeometry(.035,.45,.035),CM.white,lx,.225,lz)));
    [-.18,.18].forEach(lx=>g.add(mesh(new THREE.BoxGeometry(.035,.42,.035),CM.white,lx,.67,-.19)));
    g.add(mesh(new THREE.BoxGeometry(.4,.1,.03),CM.white,0,.82,-.19));g.add(mesh(new THREE.BoxGeometry(.4,.05,.03),CM.lemon,0,.66,-.19));
    place(g,x,z,yaw,kinds);
    B.obst.push({x0:x-.22,x1:x+.22,z0:z-.22,z1:z+.22});
    B.seats.push({x,z,top:.47,yaw,front:new THREE.Vector3(x,0,z+.55),occ:null});
  }
  function seeded(seed){return ()=>{seed=(seed+0x6d2b79f5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};}
  const rand=seeded(7);const sr=(a,b)=>a+rand()*(b-a);
  function tree(x,z,s){
    const h=sr(2.3,3.0)*s,lean=sr(-.06,.06);
    const t=new THREE.Mesh(new THREE.CylinderGeometry(sr(.11,.15)*s,sr(.18,.23)*s,h,8),CM.bark);t.position.set(x,h/2,z);t.rotation.z=lean;add(t);
    const n=2+Math.floor(rand()*3),tx=x-Math.sin(lean)*h;
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+sr(0,1.5),d=i?sr(.35,.7)*s:0,r=(i?sr(.75,1.05):sr(1.1,1.35))*s;
      const f=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),i%2?CM.leafSun:CM.leafDeep);f.scale.y=sr(.85,1.05);f.position.set(tx+Math.cos(a)*d,h+r*.55+(i?sr(.1,.5)*s:0),z+Math.sin(a)*d);add(f);}
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(3.2*s,3.2*s),blobMat);sh.rotation.x=-Math.PI/2;sh.position.set(x+.3,.012,z+.2);add(sh);
    B.obst.push({x0:x-.25,x1:x+.25,z0:z-.25,z1:z+.25});
  }
  function farForest(n){
    const d=new THREE.Object3D(),crown=[new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),CM.leafSun,n),new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),CM.leafDeep,n)];
    const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.2,1,6),CM.bark,n);
    for(let i=0;i<n;i++){const a=sr(0,Math.PI*2),r=sr(10.5,20),x=Math.cos(a)*r,z=Math.sin(a)*r*.85,s=sr(.8,1.9);
      d.position.set(x,s*1.2,z);d.scale.set(1,s*2.4,1);d.rotation.set(0,0,0);d.updateMatrix();trunk.setMatrixAt(i,d.matrix);
      d.position.set(x,s*2.7,z);d.scale.set(s*1.3,s*1.15,s*1.3);d.updateMatrix();crown[i%2].setMatrixAt(i>>1,d.matrix);}
    crown[0].count=Math.ceil(n/2);crown[1].count=Math.floor(n/2);
    crown.forEach(c=>add(c));add(trunk);
  }
  const FLAG_COLORS=[0xf6eedb,0xf2cf63,0xa9c47f].map(c=>new THREE.Color(c));
  function bunting(lines){
    const pts=[],bulbs=[];lines.forEach(([a,b,sag])=>{const n=Math.max(2,Math.round(a.distanceTo(b)/.34)),line=[];
      for(let i=0;i<=n;i++){const t=i/n,p=a.clone().lerp(b,t);p.y-=sag*4*t*(1-t);line.push(p);if(i>0&&i<n)pts.push({p,ry:Math.atan2(-(b.z-a.z),b.x-a.x)});}
      for(let i=0;i<n;i++){const t=(i+.5)/n,p=a.clone().lerp(b,t);p.y-=sag*4*t*(1-t)+.05;bulbs.push(p);}
      const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(line),new THREE.LineBasicMaterial({color:0x7a5a3a}));add(l);});
    const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute([-.1,0,0,.1,0,0,0,-.24,0],3));geo.computeVertexNormals();
    const fl=new THREE.InstancedMesh(geo,std({color:0xffffff,roughness:.9,side:THREE.DoubleSide}),pts.length),d=new THREE.Object3D();
    pts.forEach((q,i)=>{d.position.copy(q.p);d.rotation.set(0,q.ry,0);d.updateMatrix();fl.setMatrixAt(i,d.matrix);fl.setColorAt(i,FLAG_COLORS[i%3]);});
    add(fl);
    return bulbs;
  }
  function skyAndPano(sky,pano){
    const d=new THREE.Mesh(new THREE.SphereGeometry(90,32,16),new THREE.MeshBasicMaterial({map:sky,side:THREE.BackSide,fog:false}));d.material.toneMapped=false;add(d);
    const p=new THREE.Mesh(new THREE.CylinderGeometry(70,70,26,64,1,true),new THREE.MeshBasicMaterial({map:pano,side:THREE.BackSide,transparent:true,fog:false}));p.material.toneMapped=false;p.material.map.repeat.set(2,1);p.position.y=8;add(p);
    const gm=std({map:texFor(grassTex,.2,.2),roughness:1});
    const s=new THREE.Shape();s.moveTo(-100,100);s.lineTo(100,100);s.lineTo(100,-100);s.lineTo(-100,-100);s.lineTo(-100,100);
    const ground=new THREE.Mesh(new THREE.ShapeGeometry(s,48),gm);ground.rotation.x=-Math.PI/2;ground.position.y=-.04;add(ground);
    return {sky:d,pano:p,ground};
  }
  function door(o){
    const g=new THREE.Group();g.position.set(o.x,0,o.z);g.rotation.y=o.ry;B.group.add(g);
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(.9,2.0),M.doorWood);panel.position.set(0,1.0,.012);g.add(panel);
    panel.userData={kind:"door",to:o.to};B.click.push(panel);
    [[-.49,1.05,.08,2.1],[.49,1.05,.08,2.1]].forEach(p=>{const m=new THREE.Mesh(new THREE.BoxGeometry(p[2],p[3],.08),M.frame);m.position.set(p[0],p[1],0);g.add(m);});
    const top=new THREE.Mesh(new THREE.BoxGeometry(1.06,.08,.08),M.frame);top.position.set(0,2.06,0);g.add(top);
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.35),std({map:signTex(o.label,o.sub),roughness:.7}));sign.position.set(0,2.36,.03);g.add(sign);
    sign.userData={kind:"door",to:o.to};B.click.push(sign);
    const back=sign.clone();back.rotation.y=Math.PI;back.position.z=-.03;g.add(back);B.click.push(back);
    const bp=panel.clone();bp.rotation.y=Math.PI;bp.position.z=-.012;g.add(bp);B.click.push(bp);
    const n=V(Math.sin(o.ry),0,Math.cos(o.ry));
    B.lobbyDoor={front:V(o.x,0,o.z).addScaledVector(n,.85),yaw:o.ry};
  }
  function dressApron(av){
    const apronMat=std({color:0xf4ecd8,roughness:.95,side:THREE.DoubleSide});
    const front=new THREE.Mesh(new THREE.CylinderGeometry(.238,.25,.5,18,1,true,-1.22,2.44),apronMat);front.position.y=.12;av.upper.add(front);
    const bib=new THREE.Mesh(new THREE.CylinderGeometry(.205,.22,.16,14,1,true,-.62,1.24),apronMat);bib.position.y=.44;av.upper.add(bib);
    [-1,1].forEach(s=>{const st=new THREE.Mesh(new THREE.BoxGeometry(.035,.2,.012),apronMat);st.position.set(s*.11,.47,.15);st.rotation.x=-.5;av.upper.add(st);});
  }
  function mergeStatic(space,{keep=new Set(),allowTransparent=[]}={}){
    const buckets=new Map();
    for(const m of space.group.children){
      if(!m.isMesh||m.isInstancedMesh||Array.isArray(m.material)||keep.has(m)||m.renderOrder)continue;
      if(m.material.transparent&&!allowTransparent.includes(m.material))continue;
      const kind=m.userData.kind||"",key=m.material.uuid+"|"+kind;
      if(!buckets.has(key))buckets.set(key,{mat:m.material,kind,list:[]});
      buckets.get(key).list.push(m);
    }
    for(const {mat,kind,list} of buckets.values()){
      if(list.length<2)continue;
      const geos=list.map(m=>{m.updateMatrix();const g=m.geometry.index?m.geometry.clone():m.geometry.toNonIndexed();g.applyMatrix4(m.matrix);return g;});
      const indexed=geos.every(g=>g.index);
      const merged=BufferGeometryUtils.mergeBufferGeometries(indexed?geos:geos.map(g=>g.index?g.toNonIndexed():g));
      if(!merged)continue;
      const one=new THREE.Mesh(merged,mat);
      list.forEach(m=>space.group.remove(m));space.group.add(one);
      if(kind){one.userData.kind=kind;space.click=space.click.filter(c=>!list.includes(c));space.click.push(one);}
    }
  }

  const sp=skyAndPano(skyDay,panoDay);
  const sh=new THREE.Shape();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,k=1+Math.sin(a*5)*.03+Math.sin(a*3+1)*.04;const x=Math.cos(a)*7.4*k,z=Math.sin(a)*4.9*k-.5;i?sh.lineTo(x,-z):sh.moveTo(x,-z);}
  const yard=new THREE.Mesh(new THREE.ShapeGeometry(sh,40),std({map:texFor(dirtTex,4,3),roughness:1}));yard.rotation.x=-Math.PI/2;add(yard,"floor");
  yard.material.map.repeat.set(.35,.35);
  const dp=new THREE.Mesh(new THREE.PlaneGeometry(14,9),new THREE.MeshBasicMaterial({map:dappleTex,transparent:true,opacity:.24,blending:THREE.AdditiveBlending,depthWrite:false}));
  dp.material.toneMapped=false;dp.rotation.x=-Math.PI/2;dp.position.set(0,.008,-.5);add(dp);
  stall();
  const ag=new THREE.Group(),chm=std({map:chalkTex(),roughness:.9});
  [0,Math.PI].forEach(ry=>{const side=new THREE.Group();side.rotation.y=ry;const p=mesh(new THREE.PlaneGeometry(.5,.66),chm,0,.32,.1);p.rotation.x=-.3;side.add(p);ag.add(side);});
  place(ag,-1.3,-1.82,.25);
  B.obst.push({x0:-1.58,x1:-1.02,z0:-2.06,z1:-1.58});
  const cx=1.3,cz=.9;
  box(.56,.42,.46,std({map:texFor(benchTex,1,1),color:0xc9a27a,roughness:.85}),cx-.02,.21,cz-.03);
  box(.6,.05,.5,CM.wood,cx-.02,.405,cz-.03);B.obst.push({x0:cx-.32,x1:cx+.28,z0:cz-.28,z1:cz+.22});
  const cat=makeCat(std);cat.root.position.set(cx,.43,cz);cat.root.rotation.y=-.3;B.group.add(cat.root);B.cat=cat;
  cat.hit.userData.kind="cat";B.click.push(cat.hit);
  const TABLES=[[-2.5,-.45],[2.6,-.3],[-3.4,2.0],[3.5,2.2]];
  TABLES.forEach(([x,z])=>tableSet(x,z));
  [[-6.2,-3.1,1.2],[-4.5,-5.0,.8],[-6.7,.5,1.3],[-7.3,2.7,.75],[3.1,-5.5,1.05],[5.5,-4.1,1.35],[6.6,-.4,.85],[6.0,3.0,1.1]].forEach(([x,z,s])=>tree(x,z,s));
  farForest(56);
  const bulbs=bunting([[V(-2.05,2.42,-1.85),V(-6.5,2.8,.5),.35],[V(2.05,2.42,-1.85),V(6.4,2.5,-.4),.3],[V(-6.5,2.8,.5),V(-7.3,2.3,2.7),.2],[V(6.4,2.5,-.4),V(5.9,2.7,3.0),.25]]);
  const bulbMat=Object.assign(new THREE.MeshBasicMaterial({color:0x9a8a74}),{toneMapped:false});
  const sb=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,8,6),bulbMat,bulbs.length),d=new THREE.Object3D();
  bulbs.forEach((p,i)=>{d.position.copy(p);d.updateMatrix();sb.setMatrixAt(i,d.matrix);});add(sb);
  const LAMPS=[[0,2.3,-2.9,1.6],[-3,2.0,.8,1.4],[3,2.0,.9,1.4]];
  const lamps=LAMPS.map(([x,y,z,k])=>{
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),bulbMat);bulb.position.set(x,y,z);add(bulb);
    if(x===0)cyl(.008,.008,awningY(z)-y,CM.plinth,x,(awningY(z)+y)/2,z,4);
    else{const s=Math.sign(x),px=x+s*.35;cyl(.04,.05,2.35,CM.wood,px,1.175,z,8);box(.4,.04,.04,CM.wood,x+s*.17,2.33,z);cyl(.008,.008,.24,CM.plinth,x,2.2,z,4);
      B.obst.push({x0:px-.12,x1:px+.12,z0:z-.12,z1:z+.12});}
    return {l:plight(0xffc98a,0,6,x,y,z),k};
  });
  door({x:-4.7,z:4.1,ry:Math.PI,to:text.doorTo,label:text.door});
  const hemi=new THREE.HemisphereLight(0xfff3dc,0x6a6a42,.62);B.group.add(hemi);
  const sun=new THREE.DirectionalLight(0xffe2b0,1.0);sun.position.set(-7,13,9);B.group.add(sun);
  const rim=new THREE.DirectionalLight(0xfff4d6,.3);rim.position.set(5,9,-12);B.group.add(rim);
  onNight(night=>{
    space.night=night;
    space.bg=night?0x141a2c:0xe8e4d6;space.fog=night?0x1c2236:0xe6e2cc;
    sp.sky.material.map=night?skyNight:skyDay;sp.pano.material.map=night?panoNight:panoDay;
    hemi.color.setHex(night?0xffe2c0:0xfff3dc);hemi.groundColor.setHex(night?0x3a3428:0x6a6a42);hemi.intensity=night?.56:.62;
    sun.color.setHex(night?0xc9d4ff:0xffe2b0);sun.intensity=night?.45:1.0;
    rim.color.setHex(night?0xffd9a8:0xfff4d6);rim.intensity=night?.25:.3;
    dp.visible=!night;bulbMat.color.setHex(night?0xffc27a:0x9a8a74);
    lamps.forEach(({l,k})=>l.intensity=night?k:0);
  });
  const goyo=newAgent("goyo",text.goyo,true,B.group);goyo.pos.set(0,0,-3.22);goyo.yaw=goyo.yawTarget=0;
  dressApron(goyo.av);
  B.goyo=goyo;
  mergeStatic(B,{allowTransparent:[blobMat]});
  const hit=new THREE.Mesh(new THREE.BoxGeometry(.8,1.8,.7),new THREE.MeshBasicMaterial());hit.position.set(0,.9,-3.22);hit.visible=false;add(hit,"counter");
  return B;
}
