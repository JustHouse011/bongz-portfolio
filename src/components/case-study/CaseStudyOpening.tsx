import {useEffect,useMemo,useRef} from 'react';
import gsap from 'gsap';
import {ArrowDown} from 'lucide-react';
import {AnimatedHeading} from '../typography/AnimatedHeading';
import {heroTypography} from '../../config/typography';
import {useReducedMotion} from '../../hooks/useReducedMotion';
import {useInViewport} from '../../hooks/useInViewport';
import {useChapterJump} from './useChapterJump';
import type {CaseStudy} from '../../case-studies/types';
import type {DeviceStage} from './createDeviceStage';
import {openingFrame} from './openingTimeline';

/**
 * The opening continues the homepage card: same colour field, same title in the same place. The photograph
 * is replaced by the portal itself, drawn as outlines, filled in, then laid out at one scale by scrolling.
 */
export function CaseStudyOpening({study,ready,paused}:{study:CaseStudy;ready:boolean;paused:boolean}){
 const section=useRef<HTMLElement>(null),host=useRef<HTMLDivElement>(null),pausedRef=useRef(paused),readyRef=useRef(ready);
 const reduced=useReducedMotion(),visible=useInViewport(section),jump=useChapterJump();
 const heading=useMemo(()=>({...heroTypography,text:study.headingLines,delay:.1,scroll:false}),[study]);
 useEffect(()=>{pausedRef.current=paused;readyRef.current=ready},[paused,ready]);
 useEffect(()=>{
  const root=section.current!,page=root.closest<HTMLElement>('.case-study-page')!,surface=host.current!,abort=new AbortController();
  const labels=[...root.querySelectorAll<HTMLElement>('.case-viewport-label')];
  let stage:DeviceStage|null=null,last='',progress=0,entrance=reduced?1:0,px=0,py=0,tx=0,ty=0,previous=0;
  page.dataset.caseEngine='loading';
  const fallback=()=>{stage?.dispose();stage=null;page.dataset.caseEngine='fallback'};
  const target=()=>reduced||page.dataset.caseEngine==='fallback'?0:Math.max(0,Math.min(1,(scrollY-root.offsetTop)/Math.max(1,root.offsetHeight-innerHeight)));
  const paint=(p:number)=>{const f=(study.opening.frame??openingFrame)(p);root.style.setProperty('--case-title',String(f.title));root.style.setProperty('--case-field',String(f.field));root.style.setProperty('--case-caption',String(f.caption));root.style.setProperty('--case-labels',String(f.dimensions));root.dataset.phase=f.title>.05?'title':'elevation';root.dataset.progress=p.toFixed(3)};
  const tick=()=>{
   if(document.hidden||pausedRef.current&&stage&&last)return;
   const now=performance.now(),dt=Math.min(.05,previous?(now-previous)/1000:.016);previous=now;
   const goal=target();if(Math.abs(goal-progress)<.0004)progress=goal;else progress+=(goal-progress)*(1-Math.exp(-dt*14));
   if(root.getBoundingClientRect().bottom<0)return;
   if(stage&&readyRef.current&&entrance<1)entrance=Math.min(1,entrance+dt/2.1);
   px+=(tx-px)*(1-Math.exp(-dt*3));py+=(ty-py)*(1-Math.exp(-dt*3));
   // Draw only when something moved, so an idle page costs nothing.
   const signature=[progress.toFixed(5),entrance.toFixed(4),px.toFixed(3),py.toFixed(3),innerWidth].join();
   if(signature===last)return;last=signature;paint(progress);
   if(stage)stage.render({progress,entrance,pointerX:px,pointerY:py}).forEach((at,i)=>{if(labels[i])labels[i].style.transform=`translate3d(${at.x}px,${at.y}px,0) translateX(-50%)`});
  };
  const pointer=(event:PointerEvent)=>{if(event.pointerType!=='mouse'||reduced)return;tx=event.clientX/innerWidth-.5;ty=event.clientY/innerHeight-.5};
  const resize=()=>{stage?.resize();last=''};
  void (study.opening.stage?.()??import('./createDeviceStage').then(m=>m.createDeviceStage)).then(create=>create(surface,study.opening.devices,abort.signal,fallback)).then(value=>{
   if(abort.signal.aborted){value?.dispose();return}
   if(!value){fallback();last='';return}
   stage=value;last='';tick();page.dataset.caseEngine='webgl';
  }).catch(()=>{if(!abort.signal.aborted){fallback();last=''}});
  gsap.ticker.add(tick);window.addEventListener('resize',resize);window.addEventListener('pointermove',pointer,{passive:true});
  return()=>{abort.abort();stage?.dispose();gsap.ticker.remove(tick);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',pointer)};
 },[study,reduced]);
 return <section ref={section} className="case-opening" id="opening" data-reduced={reduced||undefined} aria-labelledby="case-title" style={{'--case-base':study.field.base,'--case-light':study.field.light} as React.CSSProperties}>
  <div className="case-opening-stage">
   <div className="case-field" aria-hidden="true"/>
   <div ref={host} className="case-canvas" role="img" aria-label={study.opening.picture??`${study.title} on desktop, tablet and phone`}/>
   <div className="case-fallback" aria-hidden="true">{study.opening.devices.map((d,i)=><img key={i} data-kind={d.kind} src={d.src} width={d.width} height={d.height} alt=""/>)}</div>
   <div className="case-title-block">
    <p className="project-label">{study.index} <span aria-hidden="true">—</span> CASE STUDY</p>
    <AnimatedHeading id="case-title" focusable className="project-heading" options={heading} scopeRef={section} ready paused={paused||!visible}/>
    <p className="case-summary">{study.summary}</p>
    <p className="case-context">{study.opening.context}</p>
    <dl className="case-facts"><div><dt>Role</dt><dd>{study.role}</dd></div><div><dt>Platform</dt><dd>{study.platform}</dd></div><div><dt>Status</dt><dd>{study.opening.disclosure}</dd></div></dl>
   </div>
   <p className="case-elevation-caption">{study.opening.statement}</p>
   <div className="case-viewport-labels">{study.opening.devices.map((d,i)=><p key={i} className="case-viewport-label">{d.label} <span>{d.width} × {d.height}</span></p>)}</div>
   <a className="case-skip" href={`#${study.sections[0].id}`} onClick={event=>{event.preventDefault();jump(study.sections[0].id,()=>document.getElementById(`${study.sections[0].id}-title`)?.focus({preventScroll:true}))}}>{study.opening.action??'Read the case study'} <ArrowDown size={15} aria-hidden="true"/></a>
  </div>
 </section>;
}
