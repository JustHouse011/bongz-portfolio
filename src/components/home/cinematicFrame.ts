import {coverRect} from '../../config/homeEffects';
export function cinematicFrame(width:number,height:number,aspect:number,time:number,pointerX:number,pointerY:number,strength:number,portrait:boolean){
 const base=coverRect({x:0,y:0,width,height},aspect,[.5,.5]);
 const zoom=portrait?1.004+Math.sin(time*.22)*.0015:1;
 const limitX=Math.min(1.2,Math.max(0,(base.width*zoom-width)/2-.1)),limitY=Math.min(.8,Math.max(0,(base.height*zoom-height)/2-.1));
 const x=portrait?Math.max(-limitX,Math.min(limitX,(pointerX/width-.5)*2.4))*strength:0;
 const y=portrait?Math.max(-limitY,Math.min(limitY,(pointerY/height-.5)*1.6))*strength:0;
 return{x:width/2+(base.x-width/2)*zoom+x,y:height/2+(base.y-height/2)*zoom+y,width:base.width*zoom,height:base.height*zoom,zoom,offsetX:x,offsetY:y};
}
