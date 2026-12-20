import {clamp01,type AboutRect} from './aboutMotion';
import {easeBetween} from './livingLineMotion';
export interface HandoverWindow{start:number;end:number}
export type ChoreographyState='entering'|'constructing'|'settled'|'dissolving'|'handing-over'|'exited';
/** Layout-derived absolute windows. No scroll events accumulate animation state. */
export function handoverWindows(anchors:number[],viewport:number):HandoverWindow[]{return anchors.slice(0,-1).map((from,i)=>{const start=from-viewport*.36,end=anchors[i+1]-viewport*(i===5?.32:.62);return{start,end:Math.max(start+viewport*.28,end)}})}
export function handoverProgress(scroll:number,window:HandoverWindow){return clamp01((scroll-window.start)/(window.end-window.start))}
export function handoverEnvelope(progress:number){return easeBetween(0,.14,progress)*(1-easeBetween(.78,1,progress))}
export function choreographyState(incoming:number,outgoing:number):ChoreographyState{if(outgoing>=1)return'exited';if(outgoing>.5)return'handing-over';if(outgoing>0)return'dissolving';if(incoming<.25)return'entering';if(incoming<1)return'constructing';return'settled'}
export function choreographyAnchors(rects:AboutRect[],pencil:AboutRect,counter:AboutRect,grid:AboutRect,visual:AboutRect){return[rects[0].y+rects[0].height*.5,pencil.y+pencil.height*.5,counter.y+counter.height*.58,rects[3].y+rects[3].height*.46,rects[4].y+rects[4].height*.5,grid.y+visual.height*.5,rects[6].y+rects[6].height*.24]}
export function directedWindows(anchors:number[],viewport:number,measureCentre:number){const windows=handoverWindows(anchors,viewport);windows[5].start=measureCentre-viewport*.36;windows[5].end=Math.max(windows[5].start+viewport*.28,windows[5].end);return windows}
/** Called only by ScrollTrigger refresh callbacks, never by the render loop. */
export function measureTextHandover(root:HTMLElement,pair:4|5,fraction:number){
 const rect=(selector:string)=>{const b=root.querySelector(selector)!.getBoundingClientRect();return{x:b.x,y:b.y+scrollY,width:b.width,height:b.height}},rects=['.about-hero','.about-philosophy','.about-experience','.about-marquee','.about-nerd-visual','.about-approach','.about-closing'].map(rect),last=rect('.about-principle:last-of-type');
 const w=directedWindows(choreographyAnchors(rects,rect('.about-pencil'),rect('[data-experience-counter]'),rect('.about-approach-grid'),rect('.about-approach-visual')),innerHeight,last.y+last.height/2)[pair];return w.start+(w.end-w.start)*fraction;
}
