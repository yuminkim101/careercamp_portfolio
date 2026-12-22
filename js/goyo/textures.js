import * as THREE from "three";
import {renderer} from "./core/renderer.js";
export function canvasTex(w,h,draw,repeat,srgb){
  const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);
  const t=new THREE.CanvasTexture(c);if(srgb!==false)t.encoding=THREE.sRGBEncoding;
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
