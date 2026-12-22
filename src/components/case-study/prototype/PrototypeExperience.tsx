import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {Play} from 'lucide-react';
import type {PrototypeConfig,PrototypeDevice} from '../../../case-studies/types';
import {useSmoothScroll} from '../../../providers/SmoothScrollProvider';
import {useChapterJump} from '../useChapterJump';
import {embedUrl,firstDevice,journeysFor,tabUrl} from './links';
import {PrototypeControls} from './PrototypeControls';
import {PrototypeDeviceSelector,PrototypeJourneyMenu,PrototypeJourneySelector} from './PrototypeSelectors';
import {PrototypeViewport} from './PrototypeViewport';
import '../../../styles/case-prototype.css';

const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/**
 * An interactive prototype inside a case study. Reusable: everything about a project arrives in `config`.
 * Nothing is requested from Figma until the visitor launches it, and closing removes the frame again.
 */
export function PrototypeExperience({config}:{config:PrototypeConfig}){
 const [kind,chooseKind]=useState<PrototypeDevice['kind']>(()=>firstDevice(config,innerWidth).kind),[journeyId,setJourneyId]=useState(()=>journeysFor(config,kind)[0].id),[open,setOpen]=useState(false),[attempt,setAttempt]=useState(0),[full,setFull]=useState<false|'screen'|'window'>(false),[scale,setScale]=useState(1);
 const box=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDivElement>(null),preview=useRef<HTMLDivElement>(null),launch=useRef<HTMLButtonElement>(null),place=useRef(0),{setLocked,scrollTo}=useSmoothScroll(),jump=useChapterJump();
 const journeys=journeysFor(config,kind),journey=journeys.find(j=>j.id===journeyId)??journeys[0],device=useMemo(()=>({...config.devices.find(d=>d.kind===kind)!,...journey.size}),[config,kind,journey]);
 // A journey that was not designed for the new device gives way to the first one that was.
 const setKind=(next:PrototypeDevice['kind'])=>{const list=journeysFor(config,next);chooseKind(next);if(!list.some(j=>j.id===journeyId))setJourneyId(list[0].id)};
 const src=embedUrl(config,device,journey),href=config.waiting?'':tabUrl(config,device,journey),title=`${config.title}: ${journey.label}, ${device.label.toLowerCase()} prototype`;
 const start=()=>{document.body.style.setProperty('--proto-scrollbar',`${innerWidth-document.documentElement.clientWidth}px`);place.current=launch.current!.getBoundingClientRect().top;setAttempt(n=>n+1);setOpen(true)};
 const close=useCallback(()=>box.current?.close(),[]);
 // Pictures above may still arrive while the prototype is open, so the button's place on screen is kept, not a scroll number.
 // Leaving full screen finishes after the dialog has closed, and the browser then moves focus to the page. So focus is given back
 // to the launch button once full screen has ended, and again on the next frame if the browser has taken it to the page.
 const back=()=>{const button=launch.current,now=document.activeElement;if(!button||box.current?.open)return;
  if(now===button||now&&now!==document.body&&now!==document.documentElement&&now.tagName!=='MAIN'&&!box.current?.contains(now))return;
  button.focus({preventScroll:true})};
 const closed=()=>{const leaving=document.fullscreenElement?document.exitFullscreen().catch(()=>undefined):null;setFull(false);setOpen(false);setLocked(false);document.body.style.removeProperty('--proto-scrollbar');
  const moved=launch.current!.getBoundingClientRect().top-place.current;if(Math.abs(moved)>1)scrollTo(scrollY+moved,{immediate:true});launch.current!.focus({preventScroll:true});
  void leaving?.then(()=>{back();requestAnimationFrame(back)})};
 // The picture in the page grows into the open device, so the visitor follows one screen from the story into the prototype.
 useLayoutEffect(()=>{if(!open)return;const d=box.current!,from=preview.current!.getBoundingClientRect();d.showModal();stage.current!.focus({preventScroll:true});setLocked(true);
  const target=d.querySelector<HTMLElement>('.proto-device')!,to=target.getBoundingClientRect();if(still()||!to.width)return;
  const move=target.animate([{transform:`translate(${from.x+from.width/2-to.x-to.width/2}px,${from.y+from.height/2-to.y-to.height/2}px) scale(${from.width/to.width})`},{transform:'none'}],{duration:900,easing:'cubic-bezier(.22,.8,.2,1)'});
  return()=>move.cancel()},[open,setLocked]);
 useEffect(()=>()=>setLocked(false),[setLocked]);
 useEffect(()=>{const change=()=>{if(!document.fullscreenElement)setFull(old=>old==='screen'?false:old)};document.addEventListener('fullscreenchange',change);return()=>document.removeEventListener('fullscreenchange',change)},[]);
 // Phones without a full-screen mode for page elements get the largest view inside the window instead.
 const toggleFull=()=>{if(full==='screen')return void document.exitFullscreen();if(full)return setFull(false);const element=stage.current!;
  if(!document.fullscreenEnabled||!element.requestFullscreen)return setFull('window');element.requestFullscreen().then(()=>setFull('screen'),()=>setFull('window'))};
 const walk=(event:React.MouseEvent)=>{event.preventDefault();jump('story-walk')};
 return <section className="proto" id="prototype" aria-labelledby="prototype-title">
  <div className="proto-copy"><p className="proto-label">{config.label}</p><h2 id="prototype-title" tabIndex={-1}>{config.heading}</h2><p className="proto-text">{config.copy}</p></div>
  <div className="proto-choice">
   <PrototypeDeviceSelector devices={config.devices} value={kind} onChange={setKind} name="prototype-device"/>
   <PrototypeJourneySelector journeys={journeys} value={journey.id} onChange={setJourneyId} name="prototype-journey"/>
  </div>
  <div className="proto-stage" data-kind={kind}>
   <div className="proto-preview" onClick={start}><div ref={preview} className="proto-device" data-kind={kind} style={journey.size&&{'--ratio':`${device.width}/${device.height}`} as CSSProperties}><div className="proto-screen"><img src={journey.start[kind].poster} alt={`First screen of “${journey.label}” on ${device.label.toLowerCase()}: ${journey.start[kind].alt}`} width={device.width} height={device.height} loading="lazy" decoding="async"/></div></div></div>
   <div className="proto-launch"><button ref={launch} type="button" onClick={start}><Play size={16} fill="currentColor" strokeWidth={0} aria-hidden="true"/>{config.launch}</button>
    <p>{config.note}{config.still&&<> <a href="#story-walk" onClick={walk}>{config.still}</a></>}</p><p>{config.notice}</p></div>
  </div>
  <dialog ref={box} className="proto-dialog" aria-label={title} onClose={closed}>
   {open&&<div ref={stage} className="proto-open" tabIndex={-1} data-full={full||undefined} data-lenis-prevent="">
    <div className="proto-bar">
     <PrototypeJourneyMenu journeys={journeys} value={journey.id} onChange={setJourneyId}/>
     <PrototypeDeviceSelector devices={config.devices} value={kind} onChange={setKind} name="prototype-device-open"/>
     <PrototypeControls full={!!full} href={href} onRestart={()=>setAttempt(n=>n+1)} onFull={toggleFull} onClose={close}/>
    </div>
    <PrototypeViewport key={`${src}#${attempt}`} src={src} href={href} title={title} device={device} journey={journey} limit={full?1.5:1} waiting={config.waiting} onRetry={()=>setAttempt(n=>n+1)} onScale={setScale}/>
    <p className="proto-hint">{scale<.42&&firstDevice(config,innerWidth).kind!==kind?`The ${device.label.toLowerCase()} layout is small on this screen. ${firstDevice(config,innerWidth).label} fits it best.`:config.hint}</p>
   </div>}
  </dialog>
 </section>;
}
