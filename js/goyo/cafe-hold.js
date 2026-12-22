/* 고요 카페 메뉴와 손에 들기, 한 모금, 한 입. 사우나 고요 코드를 옮긴 것 */
import * as THREE from "three";
import {makeProp} from "./cafe-props.js";

export const MENU=[
  {id:"bananamilk",kind:"drink",color:"#f3dc8a"},
  {id:"coffeemilk",kind:"drink",color:"#d9b48c"},
  {id:"sikhye",kind:"drink",color:"#efe2c2"},
  {id:"sujeonggwa",kind:"drink",color:"#a2452c"},
  {id:"gamsikcho",kind:"drink",color:"#b5641c"},
  {id:"pomegranate",kind:"drink",color:"#a3172f"},
  {id:"americano",kind:"drink",color:"#3b2416"},
  {id:"orangejuice",kind:"drink",color:"#f59a1f"},
  {id:"hotchoco",kind:"drink",color:"#7a4a32"},
  {id:"egg",kind:"egg",color:"#b07a4a"},
];
export const menuItem=id=>MENU.find(m=>m.id===id)||null;
export const KINDS={drink:{act:"sip",hand:1},egg:{act:"bite",hand:0}};

const HAND={x:0,y:-.35,z:.06};
const handsOf=a=>a.hands||(a.hands=[null,null]);
export const heldIn=(a,h)=>{const x=a.hands&&a.hands[h];return x?x.id:"";};
export const holdsAny=a=>!!(a.hands&&(a.hands[0]||a.hands[1]));
export function holdItem(a,id){const m=menuItem(id);if(!m)return;const h=KINDS[m.kind].hand;dropItem(a,h);
  const g=makeProp(m);g.position.set(HAND.x,HAND.y,HAND.z);a.av.arms[h].add(g);handsOf(a)[h]={id,prop:g};a.heldUpdate=updateHeld;updateHeld(a,0);}
export function dropItem(a,h){if(h===undefined){dropItem(a,0);dropItem(a,1);return;}
  const x=a.hands&&a.hands[h];if(!x)return;a.av.arms[h].remove(x.prop);a.hands[h]=null;if(a.useHand===h)a.useT=-1;}
export function useItem(a,h){const x=a.hands&&a.hands[h];if(!x||a.useT>=0)return false;
  a.useAct=KINDS[menuItem(x.id).kind].act;a.useHand=h;a.useT=0;return true;}
export function updateHeld(a,sipS){poseHeld(a,sipS);}

const MOUTH=new THREE.Vector3(0,-.08,.25);
const vM=new THREE.Vector3(),vH=new THREE.Vector3(),vT=new THREE.Vector3(),vS=new THREE.Vector3(),qW=new THREE.Quaternion(),qA=new THREE.Quaternion();
function poseHeld(a,s){const x=a.hands&&a.hands[1],g=x&&x.prop,sp=g&&g.userData.sip;if(!sp)return;
  if(s<=0){g.quaternion.identity();g.position.set(HAND.x,HAND.y,HAND.z);return;}
  const arm=a.av.arms[1];a.av.root.updateMatrixWorld(true);
  a.av.head.localToWorld(vM.copy(MOUTH));arm.localToWorld(vH.set(HAND.x,HAND.y,HAND.z));
  const sc=arm.getWorldScale(vS).x,tip=vT.fromArray(sp.tip),len=tip.length()*sc;
  vM.sub(vH);const d=vM.length();vM.normalize();
  qW.setFromUnitVectors(tip.normalize(),vM);qA.copy(arm.getWorldQuaternion(qA)).invert().multiply(qW);
  g.quaternion.identity().slerp(qA,s);
  const push=Math.max(-.03,Math.min(.03,d-len))*s/sc;arm.getWorldQuaternion(qW).invert();vM.applyQuaternion(qW);
  g.position.set(HAND.x,HAND.y,HAND.z).addScaledVector(vM,push);}
