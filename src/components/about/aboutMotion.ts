export const aboutGold='#FFB912';
export interface AboutRect {x:number;y:number;width:number;height:number}
export const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
/** Actual measured centres are the structural clock. */
export function aboutStage(scroll:number,height:number,centres:number[]){
 const probe=scroll+height*.5;
 if(probe<=centres[0])return 0;
 for(let i=0;i<centres.length-1;i++)if(probe<=centres[i+1])return i+clamp01((probe-centres[i])/Math.max(1,centres[i+1]-centres[i]));
 return centres.length-1;
}
export function portraitFit(box:AboutRect,imageWidth:number,imageHeight:number):AboutRect{
 const scale=Math.min(box.width/imageWidth,box.height/imageHeight),width=imageWidth*scale,height=imageHeight*scale;
 return{x:box.x+(box.width-width)/2,y:box.y+box.height-height,width,height};
}
export const technologyNames=['React','TypeScript','NestJS','Supabase','Figma','CorelDRAW','Adobe Creative Cloud','Node.js','Three.js','GitHub'];
/** Conceptual workflow links, not claimed package dependencies. */
export const technologyLinks:[[number,number],...[number,number][]]=[[4,0],[4,1],[0,1],[0,8],[2,7],[2,3],[5,6],[5,4],[9,0],[9,2],[9,1]];
export function technologyRelated(selected:number,index:number){return selected===index||technologyLinks.some(([a,b])=>a===selected&&b===index||b===selected&&a===index)}
export function connectionPoints(a:AboutRect,b:AboutRect,samples=40){
 const points=new Float32Array(samples*3),ax=a.x+a.width/2,ay=a.y+a.height/2,bx=b.x+b.width/2,by=b.y+b.height/2;
 const dx=bx-ax,dy=by-ay,bend=Math.min(70,Math.hypot(dx,dy)*.18);
 for(let i=0;i<samples;i++){const t=i/(samples-1),q=1-t;points[i*3]=q*q*ax+2*q*t*((ax+bx)/2-dy/Math.max(1,Math.hypot(dx,dy))*bend)+t*t*bx;points[i*3+1]=q*q*ay+2*q*t*((ay+by)/2+dx/Math.max(1,Math.hypot(dx,dy))*bend)+t*t*by;}
 return points;
}
