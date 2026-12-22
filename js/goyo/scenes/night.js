/* 낮과 밤 상태 (기기 시간 06:00~17:29는 낮) */
export const NIGHT_FROM_MIN=17*60+30;
export const isNightHour=(h,m=0)=>{const t=h*60+m;return t<6*60||t>=NIGHT_FROM_MIN;};
export const isNightNow=(d=new Date())=>isNightHour(d.getHours(),d.getMinutes());
let night=isNightNow();
const handlers=[];
export const getNight=()=>night;
export function onNight(fn){handlers.push(fn);fn(night);}
export function setNight(v){night=!!v;handlers.forEach(fn=>fn(night));}
