/** Pure geometry for the scenes, kept apart from React so it can be tested. */
import type {Rect} from '../../../case-studies/types';
interface Screen{width:number;height:number;rects:Rect[]}
const stage={width:980,height:440,gap:36,caption:66,active:560,largest:1.1};
/** Lays the screens out in one set of units. Side by side, the screen in use is large enough to read; on a phone all of them are. */
export function factsLayout(screens:Screen[],active:number,stacked:boolean){
 const fit=(s:Screen)=>Math.min(stage.active/s.width,stage.height/s.height,stage.largest),large=screens[active].width*fit(screens[active]);
 const rest=(stage.width-stage.gap*(screens.length-1)-large)/(screens.length-1);let x=0,y=0;
 const boxes=screens.map((s,i)=>{
  const width=stacked?Math.min(stage.width,s.width*1.9):i===active?large:rest,scale=width/s.width,box={x:stacked?(stage.width-width)/2:x,y,w:width,h:s.height*scale,scale};
  if(stacked)y+=box.h+stage.caption*2.2;else x+=width+stage.gap;return box;
 });
 const marks=screens.map((s,i)=>s.rects.map(r=>({x:boxes[i].x+r.x*boxes[i].scale,y:boxes[i].y+r.y*boxes[i].scale,w:r.w*boxes[i].scale,h:r.h*boxes[i].scale})));
 return{width:stage.width,height:stacked?y:stage.height+stage.caption,boxes,marks};
}
export const place=(rect:Rect,width:number,height:number)=>({left:`${rect.x/width*100}%`,top:`${rect.y/height*100}%`,width:`${rect.w/width*100}%`,height:`${rect.h/height*100}%`});
/** Display size of each device as a share of the stage. Wide stages keep one height; narrow stages use the full width. */
export function trackSizes(images:{width:number;height:number}[],narrow:boolean){
 const stage=narrow?1/1.2:1.6;
 return images.map(({width,height})=>{const ratio=width/height;return ratio>=stage?{w:1,h:stage/ratio}:{w:ratio/stage,h:1}});
}
/** Straight blend between neighbours in a list of equal shapes. */
export function between<T extends object>(list:T[],t:number):T{
 const i=Math.max(0,Math.min(list.length-2,Math.floor(t))),f=Math.max(0,Math.min(1,t-i)),a=list[i] as Record<string,number>,b=list[i+1] as Record<string,number>;
 return Object.fromEntries(Object.keys(a).map(key=>[key,a[key]+(b[key]-a[key])*f])) as T;
}
