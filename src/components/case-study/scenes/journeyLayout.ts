/** Pure geometry for the journey graphs, kept apart from React so it can be tested. */
import type {JourneyStop} from '../../../case-studies/types';
/** A smooth line through every value that never rises above or drops below its neighbours. `t` counts from 0. */
export function journeyCurve(values:number[]){
 const slope=values.slice(1).map((v,i)=>v-values[i]);
 const tangent=values.map((_,i)=>i===0||i===values.length-1?0:slope[i-1]*slope[i]<=0?0:2*slope[i-1]*slope[i]/(slope[i-1]+slope[i]));
 return(t:number)=>{
  const i=Math.max(0,Math.min(values.length-2,Math.floor(t))),f=Math.max(0,Math.min(1,t-i));if(values.length<2)return values[0];
  const a=f*f*f,b=f*f;return(2*a-3*b+1)*values[i]+(a-2*b+f)*tangent[i]+(3*b-2*a)*values[i+1]+(a-b)*tangent[i+1];
 };
}
export interface Point{x:number;y:number}
/** Wide screens read left to right, narrow ones from top to bottom. Detours turn inwards on narrow ones to leave room for names. */
const narrowLanes:Record<string,number>={'-2':64,'-1':20,'0':130,'1':218};
export function stopPoint(stop:JourneyStop,narrow:boolean):Point{
 return narrow?{x:narrowLanes[stop.lane],y:24+stop.at*37}:{x:70+stop.at*39,y:170+stop.lane*(stop.lane<0?66:88)};
}
export const mapSize=(stops:JourneyStop[],narrow:boolean)=>{const end=Math.max(...stops.map(s=>s.at));return narrow?{width:340,height:48+end*37}:{width:112+end*39,height:330}};
/** One stretch of track. It bends beside the shared line, and runs straight for the rest. */
export function trackSegment(from:JourneyStop,to:JourneyStop,narrow:boolean){
 const a=stopPoint(from,narrow),b=stopPoint(to,narrow);if(from.lane===to.lane)return`L${b.x} ${b.y}`;
 const along=narrow?'y':'x',across=narrow?'x':'y',bend=Math.min(b[along]-a[along],70),late=Math.abs(to.lane)<Math.abs(from.lane);
 const start=late?b[along]-bend:a[along],end=start+bend,mid=start+bend/2,at=(l:number,c:number)=>narrow?`${c} ${l}`:`${l} ${c}`;
 return`L${at(start,a[across])}C${at(mid,a[across])} ${at(mid,b[across])} ${at(end,b[across])}L${b.x} ${b.y}`;
}
export function trackPath(stops:JourneyStop[],narrow:boolean){const first=stopPoint(stops[0],narrow);return`M${first.x} ${first.y}`+stops.slice(1).map((s,i)=>trackSegment(stops[i],s,narrow)).join('')}
