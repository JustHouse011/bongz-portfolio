import {useEffect,useRef,useState} from 'react';
import type {CSSProperties} from 'react';
import type {WorldStage} from '../components/duality-cinema/createWorldStage';
import '../styles/duality-cinema.css';
import '../styles/duality-worlds.css';
import enlMap from '../components/duality-cinema/world-enl.svg';
import qaloMap from '../components/duality-cinema/world-qalo.svg';
import {Header} from '../components/navigation/Header';
import {useSmoothScroll} from '../providers/SmoothScrollProvider';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {brand,picture} from '../case-studies/enl-qalo-crm/storyFiles';
import story from '../case-studies/enl-qalo-crm/story.json';
import '../styles/crm-duality-lab.css';

const chapters=['Two distinct worlds','Interconnected ecosystems','Product assembly','Finished product','Responsive ecosystem','Two organisations. Distinct missions. One unified digital ecosystem.'];
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)};
export default function CrmDualityWorlds(){
 const menuOpen=useRef(false);
 const canvasHost=useRef<HTMLDivElement>(null),engine=useRef<WorldStage|null>(null),[rendering,setRendering]=useState('loading');
 const root=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),[scene,setScene]=useState(0),[menu,setMenu]=useState(false),[still,setStill]=useState(new URLSearchParams(location.search).has('still'));
 const reduced=useReducedMotion(),staticView=reduced||still,{scrollTo,setLocked}=useSmoothScroll();
 useEffect(()=>{menuOpen.current=menu;if(!menu)canvasHost.current?.dispatchEvent(new Event('duality-resume'))},[menu]);
 useEffect(()=>{setLocked(menu);return()=>setLocked(false)},[menu,setLocked]);
 useEffect(()=>{
  const element=root.current,surface=stage.current;if(!element||!surface)return;
  let frame=0;const paint=()=>{frame=0;const p=staticView?0:clamp(-element.getBoundingClientRect().top/(element.offsetHeight-innerHeight))*5;
   const assembly=smooth(p-1),ecosystem=smooth(p-3),exit=smooth(p-4),intro=1-smooth((p-.12)/.45),align=smooth((p-.3)/.7);
   for(const [name,value]of Object.entries({p,assembly,ecosystem,exit,intro,align}))surface.style.setProperty(`--${name}`,String(value));
   surface.dataset.scene=String(Math.min(5,Math.round(p)));setScene(Math.min(5,Math.round(p)));
  };
  const request=()=>{if(!frame)frame=requestAnimationFrame(paint)};
  const pointer=(event:PointerEvent)=>{if(staticView||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;const r=surface.getBoundingClientRect();surface.style.setProperty('--pointer-x',String((event.clientX-r.left)/r.width-.5));surface.style.setProperty('--pointer-y',String((event.clientY-r.top)/r.height-.5))};
  const reset=()=>{surface.style.setProperty('--pointer-x','0');surface.style.setProperty('--pointer-y','0')};
  paint();window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request);surface.addEventListener('pointermove',pointer);surface.addEventListener('pointerleave',reset);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',request);window.removeEventListener('resize',request);surface.removeEventListener('pointermove',pointer);surface.removeEventListener('pointerleave',reset)};
 },[staticView]);
 useEffect(()=>{
  if(staticView||new URLSearchParams(location.search).has('fallback')){setRendering('fallback');return;}
  const abort=new AbortController();let frame=0,animation=0,lastAnimated=0,frameInterval=50,lastInput=0,pointerX=0,pointerY=0;const host=canvasHost.current;if(!host)return;
  const draw=()=>{frame=0;if(document.hidden||menuOpen.current)return;const el=root.current;if(!el)return;const p=clamp(-el.getBoundingClientRect().top/(el.offsetHeight-innerHeight))*5;engine.current?.render(p,pointerX,pointerY);host.dataset.metrics=JSON.stringify(engine.current?.stats()??{});if(p<1.85&&!animation&&engine.current)animation=requestAnimationFrame(animate)};
  const request=()=>{lastInput=performance.now();if(!frame)frame=requestAnimationFrame(draw)};
  const animate=(time:number)=>{animation=0;const el=root.current;if(!el||!engine.current||document.hidden||menuOpen.current)return;const p=clamp(-el.getBoundingClientRect().top/(el.offsetHeight-innerHeight))*5;if(p>=1.85)return;if(time-lastAnimated>frameInterval&&time-lastInput>(frameInterval>100?1200:120)){draw();lastAnimated=performance.now()}if(!animation)animation=requestAnimationFrame(animate)};
  const resize=()=>{engine.current?.resize();request()};
  const pointer=(e:PointerEvent)=>{if(!matchMedia('(hover:hover) and (pointer:fine)').matches||menuOpen.current)return;pointerX=e.clientX/innerWidth-.5;pointerY=e.clientY/innerHeight-.5;request()};
  const leave=()=>{pointerX=0;pointerY=0;request()};
  void import('../components/duality-cinema/createWorldStage').then(m=>m.createWorldStage(host,abort.signal,()=>{setRendering('fallback');engine.current?.dispose();engine.current=null})).then(instance=>{if(abort.signal.aborted){instance?.dispose();return}engine.current=instance;if(instance)frameInterval=String((instance.stats() as {quality?:string}).quality).includes('software')?650:50;setRendering(instance?'webgl':'fallback');request();if(instance)animation=requestAnimationFrame(animate)}).catch(()=>{if(!abort.signal.aborted)setRendering('fallback')});
  window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',resize);host.addEventListener('pointermove',pointer);host.addEventListener('pointerleave',leave);host.addEventListener('duality-resume',request);document.addEventListener('visibilitychange',request);
  return()=>{abort.abort();cancelAnimationFrame(frame);cancelAnimationFrame(animation);engine.current?.dispose();engine.current=null;window.removeEventListener('scroll',request);window.removeEventListener('resize',resize);host.removeEventListener('pointermove',pointer);host.removeEventListener('pointerleave',leave);host.removeEventListener('duality-resume',request);document.removeEventListener('visibilitychange',request)};
 },[staticView]);
 function seek(index:number){if(!root.current)return;scrollTo(root.current.offsetTop+(root.current.offsetHeight-innerHeight)*index/5,{immediate:true})}
 return <div className="duality-lab duality-cinema duality-worlds" data-static={staticView} data-rendering={rendering}>
  <Header open={menu} onOpen={()=>setMenu(true)} onClose={()=>setMenu(false)}/>
  <a className="duality-skip" href="#duality-editorial" onClick={event=>{event.preventDefault();scrollTo('#duality-editorial',{immediate:true});document.getElementById('duality-editorial')?.focus({preventScroll:true})}}>Skip product introduction</a>
  <main inert={menu}>
   <section ref={root} className="duality-runway" aria-label="Duality cinematic storyboard">
    <div ref={stage} className="duality-stage" style={{'--intro':1,'--assembly':0,'--ecosystem':0,'--exit':0,'--align':0} as CSSProperties}>
     <div ref={canvasHost} className="duality-webgl" aria-hidden="true"/><div className="duality-atmosphere" aria-hidden="true"/><div className="duality-floor" aria-hidden="true"/>
     <div className="duality-intro"><p className="duality-eyebrow">03 — CASE STUDY</p><h1><span>Two worlds.</span><span>One system.</span></h1><p className="duality-project">eNL × Qalo CRM</p><p className="duality-description">A unified enterprise experience, designed and engineered for two organisations.</p><p className="duality-role">Senior UX/UI Developer &amp; Frontend Engineer</p></div>
     <div className="duality-architecture" aria-label="eNL and Qalo keep distinct identities within a shared interface architecture">
      <svg className="duality-connections" viewBox="0 0 1000 600" fill="none" aria-hidden="true"><path d="M180 180H390V300H610V420H820M180 420H390V300H610V180H820"/><path d="M390 180V420M610 180V420"/></svg>
      {(['enl','qalo'] as const).map((name,index)=><div key={name} className={`duality-world duality-${name}`} style={{'--side':index===0?-1:1} as CSSProperties}>
       <div className="duality-glass"><img className="duality-world-map" src={name==='enl'?enlMap:qaloMap} alt="" aria-hidden="true"/><div className="duality-brand"><img src={brand(name)} alt={name==='enl'?'eNL Mutual Bank':'Qalo Ya Afrika'}/><span>{name==='enl'?'BANKING SUPPORT':'ECONOMIC GROWTH'}</span></div>
        <div className="duality-product"><img src={picture(`fig-${name}-overview`)} alt={`${name==='enl'?'eNL':'Qalo'} populated CRM dashboard`} fetchPriority="high"/><div className="duality-slice duality-slice-nav" aria-hidden="true"/><div className="duality-slice duality-slice-metrics" aria-hidden="true"/><div className="duality-slice duality-slice-chart" aria-hidden="true"/></div>
       </div><span className="duality-world-caption">{name==='enl'?'01 / eNL Mutual Bank':'02 / Qalo Ya Afrika'}</span>
      </div>)}
      <div className="duality-tablet"><img src={picture('fig-tab-enl-overview')} alt="eNL CRM tablet dashboard"/></div><div className="duality-phone"><img src={picture('app-qalo-overview-phone')} alt="Qalo CRM mobile dashboard"/></div>
     </div>
     <div className="duality-scene-copy" aria-hidden={scene===5}><p className="duality-eyebrow">{String(scene+1).padStart(2,'0')} / DUALITY</p><h2>{chapters[scene]}</h2><p>{['Distinct identities. A common operational language.','Connected through a shared shell. Each organisation stays itself.','Navigation, components and workflows take their place.','Two populated workspaces. One reusable interface architecture.','A consistent system, composed for desktop, tablet and mobile.','From the finished product to the decisions behind it.'][scene]}</p></div>
     <div className="duality-editorial-arrival" aria-hidden={scene!==5}><p className="duality-eyebrow">01 / THE PITCH</p><h2>{story.chapters[0].title}</h2><p>{story.chapters[0].blocks[0].text}</p></div>
     <div className="duality-bottom"><span>SCROLL TO EXPLORE <span aria-hidden="true">↓</span></span><span>DESIGNED. ENGINEERED. CONNECTED.</span></div>
    </div>
   </section>
   {staticView&&<section className="worlds-static-products" aria-label="Responsive CRM product overview"><h2>One shared architecture. Two complete workspaces.</h2><div>{['fig-enl-overview','fig-qalo-overview','fig-tab-enl-overview','app-qalo-overview-phone'].map((id,index)=><figure key={id}><img src={picture(id)} alt={['eNL populated desktop CRM','Qalo populated desktop CRM','eNL tablet CRM','Qalo mobile CRM'][index]}/><figcaption>{['eNL desktop','Qalo desktop','Tablet','Mobile'][index]}</figcaption></figure>)}</div></section>}
   <section className="duality-editorial" id="duality-editorial" tabIndex={-1}>{staticView&&<><p className="duality-eyebrow">01 / THE PITCH</p><h2>{story.chapters[0].title}</h2><p>{story.chapters[0].blocks[0].text}</p></>}<p>{story.chapters[0].blocks[1].text}</p><a href="/work/enl-qalo-crm">Continue into the approved case study ↗</a></section>
  </main>
  {import.meta.env.DEV&&new URLSearchParams(location.search).has('controls') && <aside inert={menu} className="duality-review" aria-label="Creative review controls"><span>CINEMATIC REVIEW</span><nav aria-label="Storyboard scenes">{chapters.map((name,index)=><button key={name} onClick={()=>seek(index)} aria-label={`${index+1}. ${name}`} aria-current={scene===index?'step':undefined} disabled={staticView}>{String(index+1).padStart(2,'0')}</button>)}</nav><button onClick={()=>setStill(!still)} aria-pressed={staticView} disabled={reduced}>Still view</button><a href="/duality-worlds-comparison.html">Compare ↗</a></aside>}
 </div>;
}
