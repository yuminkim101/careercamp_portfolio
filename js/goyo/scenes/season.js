/* 창밖 계절 장식을 켜고 끄는 날짜 */
export const SEASON={
  winter:{from:[2026,11,1],until:[2027,3,1],override:null},
  tree:{from:[2026,11,1],until:[2026,12,26],override:null},
};
const at=([y,m,d])=>new Date(y,m-1,d).getTime();
export function seasonOn(key,now=new Date(),cfg=SEASON){
  const c=cfg[key];if(!c)return false;
  if(c.override===true||c.override===false)return c.override;
  const t=now.getTime();return t>=at(c.from)&&t<at(c.until);
}
export const winterOn=(now,cfg)=>seasonOn("winter",now,cfg);
export const treeOn=(now,cfg)=>winterOn(now,cfg)&&seasonOn("tree",now,cfg);
