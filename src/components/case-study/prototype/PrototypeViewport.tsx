import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react';
import type {PrototypeDevice,PrototypeJourney} from '../../../case-studies/types';
import {fitScale} from './links';
import {PrototypeErrorState,PrototypeLoadingState,type PrototypePhase} from './PrototypeStates';

/** Waits, in milliseconds: say it is slow, give up, and hold the picture while Figma draws its first screen (measured at 19 to 22 seconds after it answers). */
const wait={slow:10000,fail:45000,draw:21000};
/**
 * One live device. Mount it with a new `key` to load another screen: the old frame leaves with it, so two never run together.
 * The frame keeps the prototype's real size and the page scales it, which keeps every proportion true.
 */
export function PrototypeViewport({src,href,title,device,journey,limit,waiting,onRetry,onScale}:{src:string;href:string;title:string;device:PrototypeDevice;journey:PrototypeJourney;limit:number;waiting?:string;onRetry:()=>void;onScale:(scale:number)=>void}){
 const space=useRef<HTMLDivElement>(null),frame=useRef<HTMLIFrameElement>(null),[scale,setScale]=useState(0),[phase,setPhase]=useState<PrototypePhase>(()=>navigator.onLine&&!waiting?'connecting':'failed'),[offline,setOffline]=useState(()=>!navigator.onLine);
 useLayoutEffect(()=>{const element=space.current!,measure=()=>{const next=fitScale(device,{width:element.clientWidth,height:element.clientHeight},limit);setScale(next);onScale(next)};
  measure();const observer=new ResizeObserver(measure);observer.observe(element);return()=>observer.disconnect()},[device,limit,onScale]);
 useEffect(()=>{
  if(phase==='ready'||phase==='failed')return;
  if(phase==='drawing'){
   const ready=window.setTimeout(()=>setPhase('ready'),wait.draw);
   // A visitor who already uses the frame should see it, not the picture above it.
   const used=()=>{if(document.activeElement===frame.current)setPhase('ready')};window.addEventListener('blur',used);
   return()=>{clearTimeout(ready);window.removeEventListener('blur',used)};
  }
  const lost=()=>{setOffline(true);setPhase('failed')};window.addEventListener('offline',lost);
  const timer=phase==='connecting'?window.setTimeout(()=>setPhase('slow'),wait.slow):window.setTimeout(()=>setPhase('failed'),wait.fail-wait.slow);
  return()=>{clearTimeout(timer);window.removeEventListener('offline',lost)};
 },[phase]);
 const poster=journey.start[device.kind].poster;
 return <div ref={space} className="proto-space">
  <div className="proto-device" data-kind={device.kind} data-phase={phase} style={{'--w':`${device.width*scale}px`,'--h':`${device.height*scale}px`,'--s':scale} as CSSProperties}>
   <div className="proto-screen">
    {phase!=='failed'&&<iframe ref={frame} src={src} title={title} width={device.width} height={device.height} allow="fullscreen" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms" onLoad={()=>setPhase(old=>old==='connecting'||old==='slow'?'drawing':old)}/>}
    <img className="proto-poster" src={poster} alt="" width={device.width} height={device.height}/>
    {phase==='failed'&&(waiting?<div className="proto-error" role="status"><p>{waiting}</p></div>:<PrototypeErrorState offline={offline} onRetry={onRetry} href={href}/>)}
   </div>
   {phase!=='ready'&&phase!=='failed'&&<PrototypeLoadingState phase={phase}/>}
  </div>
  <p className="case-hidden" role="status">{phase==='ready'?`${title} is open.`:phase==='failed'?'':'Loading the prototype.'}</p>
 </div>;
}
