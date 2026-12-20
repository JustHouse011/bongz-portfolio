/** Pure choreography for the case study opening, so it can be tested without WebGL. One world unit is 1000 CSS px. */
const clamp=(value:number)=>Math.max(0,Math.min(1,value));
export const ease=(from:number,to:number,value:number)=>{const t=clamp((value-from)/(to-from));return t*t*t*(t*(t*6-15)+10)};
export interface Size{width:number;height:number}
export interface Pose{x:number;y:number;z:number;rx:number;ry:number}
export interface OpeningFrame{title:number;field:number;elevation:number;caption:number;dimensions:number}
export function openingFrame(progress:number):OpeningFrame{
 return{title:1-ease(.06,.34,progress),field:1-ease(.12,.6,progress),elevation:ease(.08,.64,progress),caption:ease(.6,.76,progress),dimensions:ease(.54,.8,progress)};
}
const gap=.17;
/** The resting drawing: every viewport at one scale on a shared baseline. Portrait screens stack the desktop on top. */
export function elevationPoses(sizes:Size[],portrait:boolean):Pose[]{
 const u=sizes.map(s=>({w:s.width/1000,h:s.height/1000}));
 if(!portrait){
  const total=u.reduce((sum,s)=>sum+s.w,0)+gap*(u.length-1),floor=-Math.max(...u.map(s=>s.h))/2;let left=-total/2;
  return u.map(s=>{const x=left+s.w/2;left+=s.w+gap;return{x,y:floor+s.h/2,z:0,rx:0,ry:0}});
 }
 const [first,...rest]=u,lower=Math.max(...rest.map(s=>s.h)),space=.3,lift=.04,height=first.h+space+lower,top=height/2+lift;
 const row=rest.reduce((sum,s)=>sum+s.w,0)+gap*(rest.length-1);let left=-row/2;
 return[{x:0,y:top-first.h/2,z:0,rx:0,ry:0},...rest.map(s=>{const x=left+s.w/2;left+=s.w+gap;return{x,y:-height/2+lift+s.h/2,z:0,rx:0,ry:0}})];
}
/** World height visible at the drawing plane when the elevation fits the screen, with room for labels. */
export function elevationView(sizes:Size[],aspect:number,portrait:boolean){
 const poses=elevationPoses(sizes,portrait),half=(axis:'x'|'y')=>Math.max(...poses.map((p,i)=>Math.abs(p[axis])+sizes[i][axis==='x'?'width':'height']/2000));
 return Math.max(half('x')*2/(portrait?.84:.8)/aspect,half('y')*2/(portrait?.66:.5));
}
/** The entrance composition: the desktop leads, the tablet waits behind it and the phone steps forward. */
export function entrancePoses(portrait:boolean,aspect:number):{view:number;poses:Pose[]}{
 if(portrait)return{view:3.6,poses:[{x:.2,y:.95,z:-.5,rx:.05,ry:-.42},{x:-.24,y:.74,z:-.2,rx:.04,ry:-.34},{x:.26,y:.67,z:.3,rx:.03,ry:-.26}]};
 const view=2.6,half=view*aspect/2;
 return{view,poses:[{x:half*.52,y:.5,z:0,rx:.07,ry:-.46},{x:half*.52+.78,y:.38,z:-.6,rx:.06,ry:-.46},{x:half*.52+.62,y:-.08,z:.45,rx:.05,ry:-.36}]};
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export function openingPoses(sizes:Size[],progress:number,aspect:number){
 const portrait=aspect<.9,from=entrancePoses(portrait,aspect),to=elevationPoses(sizes,portrait),{elevation}=openingFrame(progress);
 return{portrait,view:mix(from.view,elevationView(sizes,aspect,portrait),elevation),poses:to.map((target,i)=>{
  // Devices settle one after another, so the eye can follow each one to its place.
  const t=ease(.08+i*.05,.58+i*.05,progress),start=from.poses[i]??from.poses.at(-1)!;
  return{x:mix(start.x,target.x,t),y:mix(start.y,target.y,t),z:mix(start.z,target.z,t),rx:mix(start.rx,target.rx,t),ry:mix(start.ry,target.ry,t)};
 })};
}
