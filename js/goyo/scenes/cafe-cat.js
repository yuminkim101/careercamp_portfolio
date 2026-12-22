/* 고요 카페 고양이. 사우나 고요 코드를 옮긴 것 */
import * as THREE from "three";
import {canvasTex} from "../textures.js";

const srgb=hex=>new THREE.Color(hex).convertSRGBToLinear();
let CM=null;
function mats(std){
  if(CM)return CM;
  const furTex=canvasTex(64,256,(c,w,h)=>{c.fillStyle="#e8862e";c.fillRect(0,0,w,h);
    c.fillStyle="#c9661c";for(let y=18;y<h-18;y+=26)c.fillRect(0,y,w,8);},true);
  CM={
    fur:std({map:furTex,roughness:.95}),furPlain:std({color:srgb(0xe8862e),roughness:.95}),
    cream:std({color:0xf7e8cc,roughness:.95}),nose:std({color:0xe58a86,roughness:.7}),ear:std({color:0xf2b7a6,roughness:.9}),
    eye:new THREE.MeshBasicMaterial({color:0x3a2416})
  };
  return CM;
}
const ball=(r,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m;};
export function makeCat(std){
  const CM=mats(std);
  const root=new THREE.Group();
  root.add(ball(.15,CM.fur,0,.15,-.02,1,1.12,1.05));
  root.add(ball(.1,CM.cream,0,.17,.085,1,1.2,.6));
  [-1,1].forEach(s=>{
    root.add(ball(.085,CM.fur,s*.09,.075,-.03,1,.9,1.15));
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(.028,.03,.13,10),CM.furPlain);leg.position.set(s*.05,.085,.1);root.add(leg);
    root.add(ball(.038,CM.cream,s*.05,.022,.125,1,.7,1.3));
  });
  const head=new THREE.Group();head.position.set(0,.37,.035);root.add(head);
  head.add(ball(.13,CM.furPlain,0,0,0,1.12,.95,1));
  [-1,1].forEach(s=>head.add(ball(.045,CM.cream,s*.03,-.042,.105,1,.8,.8)));
  head.add(ball(.016,CM.nose,0,-.012,.128));
  const eyes=[-1,1].map(s=>{const e=ball(.019,CM.eye,s*.052,.018,.118,1,1.2,.5);head.add(e);return e;});
  [-1,1].forEach(s=>{
    const ear=new THREE.Mesh(new THREE.ConeGeometry(.05,.09,4),CM.furPlain);ear.position.set(s*.078,.115,-.005);ear.rotation.set(0,Math.PI/4,-s*.32);head.add(ear);
    const inner=new THREE.Mesh(new THREE.ConeGeometry(.03,.06,4),CM.ear);inner.position.set(s*.074,.106,.016);inner.rotation.set(0,Math.PI/4,-s*.32);head.add(inner);
  });
  const tail=new THREE.Group();tail.position.set(.04,.04,-.15);root.add(tail);
  const curve=new THREE.CatmullRomCurve3([[0,0,0],[.1,.0,-.04],[.19,.02,.05],[.18,.03,.17],[.11,.04,.26]].map(p=>new THREE.Vector3(...p)));
  tail.add(new THREE.Mesh(new THREE.TubeGeometry(curve,20,.026,8,false),CM.fur));
  tail.add(ball(.027,CM.furPlain,.11,.04,.26));
  root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root),sz=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3());
  const hit=new THREE.Mesh(new THREE.BoxGeometry(sz.x+.04,sz.y+.02,sz.z+.04),new THREE.MeshBasicMaterial({visible:false}));hit.position.copy(c);root.add(hit);
  return {root,head,eyes,tail,hit,petT:-1};
}

const PET_SEC=2.6;
let petting=null;
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
export function petCat(cat){if(!cat||cat.petT>=0)return;cat.petT=0;petting=cat;}
export function updateCat(dt){
  const c=petting;if(!c)return;
  c.petT+=dt;const t=c.petT;
  if(t>=PET_SEC){c.eyes.forEach(e=>e.scale.y=1.2);c.head.rotation.set(0,0,0);c.tail.rotation.set(0,0,0);c.petT=-1;petting=null;return;}
  const shut=smooth((t-.2)/.6)*(1-smooth((t-1.6)/.6));
  c.eyes.forEach(e=>e.scale.y=1.2-1.05*shut);
  const env=smooth(t/.5)*(1-smooth((t-1.9)/.6));
  c.head.rotation.z=.16*env;c.head.rotation.x=.07*env*Math.sin(t/PET_SEC*Math.PI*2);
  const tt=Math.max(0,t-.3),tenv=smooth(tt/.3)*(1-smooth((t-2.1)/.5));
  c.tail.rotation.y=.28*tenv*Math.sin(tt/1.0*Math.PI*2);
}
