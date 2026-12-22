/* 고요 카페 음료와 구운란 모양. 사우나 고요 코드를 옮긴 것 */
import * as THREE from "three";
const std=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));

const mats=new Map();
const colorMat=(hex,rough=.45)=>{const k=hex+rough;if(!mats.has(k))mats.set(k,std({color:new THREE.Color(hex).convertSRGBToLinear(),roughness:rough}));return mats.get(k);};
const iceMat=std({color:0xf2f8fb,transparent:true,opacity:.75,roughness:.1});
const geo=new Map();
const G=(key,make)=>{if(!geo.has(key))geo.set(key,make());return geo.get(key);};
const cyl=(rt,rb,h,s=20,open=false)=>G(`c${rt},${rb},${h},${s},${open}`,()=>new THREE.CylinderGeometry(rt,rb,h,s,1,open));
const M=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o;};
const rim=(r,t,m,y)=>{const o=M(G(`t${r},${t}`,()=>new THREE.TorusGeometry(r,t,6,24)),m,0,y,0);o.rotation.x=Math.PI/2;return o;};
const shell=(rt,rb,h,m)=>{const o=M(cyl(rt,rb,h,24,true),m);o.renderOrder=2;return o;};

const strawMat=colorMat("#f2d03a",.4);
const straw=(g,top)=>{const L=.085,o=M(cyl(.0028,.0028,L,8),strawMat,0,top+L/2-.02,0);o.rotation.x=-.12;g.add(o);};
const SIP={tub:{tip:[0,.1447,-.0051]},milk:{tip:[0,.1302,-.0051]},pack:{tip:[.038,.114,.017]},mug:{tip:[0,.0425,-.04]}};
const tubMat=std({color:0xf4f6f6,transparent:true,opacity:.26,roughness:.25,depthWrite:false});
const capMat=colorMat("#3d9fe0",.4),capRib=colorMat("#2f8acb",.45);
const tub=(liquid,extra)=>{const g=new THREE.Group(),h=.11,r=.042;
  g.add(M(cyl(r*.95,r*.92,h*.84),colorMat(liquid,.3),0,-h*.07,0));if(extra)extra(g,h);straw(g,h/2+.025);
  g.add(shell(r,r*.97,h,tubMat));g.add(rim(r*.97,.003,tubMat,-h/2+.003));
  g.add(M(cyl(r*1.06,r*1.06,.026),capMat,0,h/2+.012,0));g.add(rim(r*1.06,.0022,capRib,h/2+.005));g.add(rim(r*1.06,.0022,capRib,h/2+.017));g.userData.sip=SIP.tub;return g;};
const milkGeo=()=>G("milkBody",()=>{const p=[[0,0],[.03,0],[.035,.004],[.036,.012],[.036,.064],[.033,.076],[.024,.088],[.0165,.094],[0,.094]].map(([x,y])=>new THREE.Vector2(x,y-.057));return new THREE.LatheGeometry(p,24);});
const bananaLabel=()=>G("bananaLabel",()=>{const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");
  x.lineCap="round";x.lineJoin="round";
  const peel=(rot,dx)=>{x.save();x.translate(64+dx,50);x.rotate(rot);x.scale(1.35,1.35);x.beginPath();x.moveTo(-34,-14);x.quadraticCurveTo(0,40,38,-16);x.quadraticCurveTo(4,14,-34,-14);x.closePath();
    x.fillStyle="#f2c81e";x.fill();x.lineWidth=4;x.strokeStyle="#c9971a";x.stroke();x.fillStyle="#6b4a1e";x.beginPath();x.arc(-34,-14,4,0,7);x.fill();x.restore();};
  peel(-.25,-6);peel(.15,6);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  return std({map:t,transparent:true,alphaTest:.3,roughness:.5});});
const labelGeo=()=>G("bananaLabelGeo",()=>new THREE.CylinderGeometry(.0365,.0365,.046,16,1,true,-.55,1.7));
const petMat=std({color:0xf4f6f6,transparent:true,opacity:.3,roughness:.15,depthWrite:false});
const packGeo=()=>G("pack",()=>{const s=.05,h=.085,v=[[-s,0,0],[s,0,0],[0,h,-s*.8],[0,h,s*.8]],f=[[0,2,1],[0,1,3],[0,3,2],[1,2,3]],pos=[];
  f.forEach(t=>t.forEach(i=>pos.push(v[i][0],v[i][1]-h/2,v[i][2])));const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;});
const sealMat=colorMat("#f6f1e6",.35);
const riceMat=colorMat("#fbf6e6",.5);
const rice=()=>G("rice",()=>new THREE.SphereGeometry(.0032,6,4).scale(1,.7,1.6));
const mug=(body,drink)=>{const g=new THREE.Group(),h=.085,r=.04;g.add(M(cyl(r,r*.95,h),colorMat(body,.5)));g.add(rim(r,.0035,colorMat(body,.45),h/2));
  const t=M(G("mugTop",()=>new THREE.CircleGeometry(r*.9,20)),colorMat(drink,.35),0,h/2+.0006,0);t.rotation.x=-Math.PI/2;g.add(t);
  const hd=M(G("mugHandle",()=>new THREE.TorusGeometry(.022,.0065,8,16,Math.PI)),colorMat(body,.5),r+.002,0,0);hd.rotation.z=-Math.PI/2;g.add(hd);g.userData.sip=SIP.mug;return g;};

const BY_ID={
        sikhye:()=>tub("#ddcfa6",(g,h)=>{const top=-h*.07+h*.42;
    for(let i=0;i<12;i++){const a=i*2.4,rr=.006+(i%4)*.008;const b=M(rice(),riceMat,Math.cos(a)*rr,top+.001,Math.sin(a)*rr);b.rotation.y=i*1.3;g.add(b);}}),
  sujeonggwa:()=>tub("#7a2f17"),
  gamsikcho:()=>tub("#b5641c"),
  pomegranate:()=>tub("#a3172f"),
  orangejuice:()=>tub("#f59a1f"),
  americano:()=>tub("#1e110a",(g,h)=>[[-.014,.036,.014],[.015,.039,-.01],[.001,.042,-.018]].forEach(([x,y,z],i)=>{const c=M(G("ice",()=>new THREE.BoxGeometry(.022,.022,.022)),iceMat,x,y,z);c.rotation.set(i*.6,i*.9,i*.3);g.add(c);})),
  bananamilk:()=>{const g=new THREE.Group();g.add(M(milkGeo(),colorMat("#f6eab8",.3)));g.add(M(labelGeo(),bananaLabel(),0,-.012,0));
    const nk=M(cyl(.0165,.0165,.012,16,true),petMat,0,.043,0);nk.renderOrder=2;g.add(nk);g.add(rim(.019,.0022,petMat,.046));
    const cap=colorMat("#f3c21b",.4);g.add(M(cyl(.019,.019,.017,18),cap,0,.057,0));g.add(rim(.019,.0016,colorMat("#ddb012",.45),.053));g.add(rim(.019,.0016,colorMat("#ddb012",.45),.061));straw(g,.0655);g.userData.sip=SIP.milk;return g;},
  coffeemilk:()=>{const g=new THREE.Group(),k=new THREE.Group(),s=.05,h=.085;k.rotation.y=Math.PI/4;g.add(k);k.add(M(packGeo(),colorMat("#d9b78f",.3)));
    k.add(M(G("sealB",()=>new THREE.BoxGeometry(s*2.04,.006,.004)),sealMat,0,-h/2+.003,0));k.add(M(G("sealT",()=>new THREE.BoxGeometry(.004,.006,s*1.64)),sealMat,0,h/2-.003,0));
    const st=M(cyl(.0028,.0028,.11,8),colorMat("#f2d03a",.4),.008,h/2+.02,.02);st.rotation.set(.35,0,-.12);k.add(st);g.userData.sip=SIP.pack;return g;},
  hotchoco:()=>mug("#f2ebdd","#6b3f2a"),
};
const BY_KIND={
    drink:m=>{const g=new THREE.Group();g.add(M(cyl(.046,.038,.11,16),colorMat("#f4efe4",.5)));const t=M(G("cupTop",()=>new THREE.CircleGeometry(.041,16)),colorMat(m.color),0,.053,0);t.rotation.x=-Math.PI/2;g.add(t);return g;},
    egg:m=>{const g=new THREE.Group();const e=M(G("egg",()=>new THREE.SphereGeometry(.045,14,10)),colorMat(m.color),0,0,0);e.scale.set(.85,1.12,.85);g.add(e);return g;},
};
export function makeProp(m){const g=(BY_ID[m.id]||BY_KIND[m.kind]||BY_KIND.drink)(m);g.userData.cafeProp=m.id;return g;}
