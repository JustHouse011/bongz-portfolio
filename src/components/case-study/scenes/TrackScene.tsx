import {useCallback,useEffect,useRef,useState} from 'react';
import gsap from 'gsap';
import type {SceneOf} from '../../../case-studies/types';
import {useReducedMotion} from '../../../hooks/useReducedMotion';
import {phone,useAutoplay,useMedia,useSeen} from './sceneHooks';
import {between,trackSizes} from './sceneLayout';
/** One device changes size while a single element is followed through every size. */
export function TrackScene({scene}:{scene:SceneOf<'track'>}){
 const ref=useRef<HTMLElement>(null),device=useRef<HTMLDivElement>(null),mark=useRef<HTMLElement>(null),range=useRef<HTMLInputElement>(null),at=useRef({t:0}),aim=useRef(0);
 const seen=useSeen(ref),reduced=useReducedMotion(),narrow=useMedia(phone),[index,setIndex]=useState(0),{images}=scene,last=images.length-1;
 const draw=useCallback(()=>{
  const {t}=at.current,size=between(trackSizes(images,narrow),t),rect=between(images.map(i=>({x:i.target.x/i.width,y:i.target.y/i.height,w:i.target.w/i.width,h:i.target.h/i.height})),t);
  Object.assign(device.current!.style,{width:`${size.w*100}%`,height:`${size.h*100}%`});
  Object.assign(mark.current!.style,{left:`${rect.x*100}%`,top:`${rect.y*100}%`,width:`${rect.w*100}%`,height:`${rect.h*100}%`});
  device.current!.querySelectorAll('img').forEach((image,i)=>{image.style.opacity=String(Math.max(0,Math.min(1,1.5-Math.abs(t-i)*2)))});
  if(range.current)range.current.value=String(t);setIndex(Math.round(t));
 },[images,narrow]);
 useEffect(draw,[draw]);useEffect(()=>{const state=at.current;return()=>gsap.killTweensOf(state)},[]);
 const go=(next:number)=>{aim.current=next;gsap.to(at.current,{t:next,duration:reduced?0:1.15*Math.max(.5,Math.abs(next-at.current.t)),ease:'power3.inOut',overwrite:true,onUpdate:draw})};
 const take=useAutoplay(seen&&!reduced,[[1300,1],[2200,2]],go),choose=(next:number)=>{take();go(next)},image=images[index];
 return <figure ref={ref} className="case-scene case-track" data-seen={seen}>
  <div className="case-controls"><fieldset><legend>Size</legend>{images.map((item,i)=><button key={item.kind} type="button" aria-pressed={i===index} onClick={()=>choose(i)}>{item.label}</button>)}</fieldset></div>
  <div className="case-track-stage"><div ref={device} className="case-track-device">{images.map((item,i)=><img key={item.kind} data-kind={item.kind} data-active={i===index} src={item.src} alt={i===index?item.alt:''} aria-hidden={i!==index} width={item.width} height={item.height} loading="lazy" decoding="async"/>)}<b ref={mark} aria-hidden="true"/></div></div>
  <input ref={range} className="case-range" type="range" min={0} max={last} step="any" defaultValue={0} aria-label="Screen size" aria-valuetext={image.label}
   onPointerDown={take} onInput={event=>{take();gsap.killTweensOf(at.current);at.current.t=Number(event.currentTarget.value);draw()}} onPointerUp={()=>go(Math.round(at.current.t))}
   onKeyDown={event=>{const move=({ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1} as Record<string,number>)[event.key];if(move){event.preventDefault();choose(Math.max(0,Math.min(last,aim.current+move)))}}}/>
  <figcaption aria-live="polite"><strong>{image.note}</strong> {image.label}, {image.width} × {image.height}. {scene.caption}</figcaption>
 </figure>;
}
