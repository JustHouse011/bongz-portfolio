import {useEffect,useRef,useState} from 'react';
import type {CSSProperties} from 'react';
import {Header} from '../components/navigation/Header';
import {useSmoothScroll} from '../providers/SmoothScrollProvider';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {brand,picture} from '../case-studies/enl-qalo-crm/storyFiles';
import story from '../case-studies/enl-qalo-crm/story.json';
import '../styles/crm-duality-lab.css';

const chapters=['Two distinct worlds','Shared architecture','Product assembly','Finished product','Responsive ecosystem','The story begins'];
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)};
export default function CrmDualityLab(){
 const root=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),[scene,setScene]=useState(0),[menu,setMenu]=useState(false),[still,setStill]=useState(new URLSearchParams(location.search).has('still'));
 const reduced=useReducedMotion(),staticView=reduced||still,{scrollTo,setLocked}=useSmoothScroll();
 useEffect(()=>{setLocked(menu);return()=>setLocked(false)},[menu,setLocked]);
 useEffect(()=>{
  const element=root.current,surface=stage.current;if(!element||!surface)return;
  let frame=0;const paint=()=>{frame=0;const p=staticView?3:clamp(-element.getBoundingClientRect().top/(element.offsetHeight-innerHeight))*5;
   const assembly=smooth(p-1),ecosystem=smooth(p-3),exit=smooth(p-4),intro=1-smooth((p-.25)/.85),align=smooth(p);
   for(const [name,value]of Object.entries({p,assembly,ecosystem,exit,intro,align}))surface.style.setProperty(`--${name}`,String(value));
   surface.dataset.scene=String(Math.min(5,Math.round(p)));setScene(Math.min(5,Math.round(p)));
  };
  const request=()=>{if(!frame)frame=requestAnimationFrame(paint)};
  const pointer=(event:PointerEvent)=>{if(staticView||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;const r=surface.getBoundingClientRect();surface.style.setProperty('--pointer-x',String((event.clientX-r.left)/r.width-.5));surface.style.setProperty('--pointer-y',String((event.clientY-r.top)/r.height-.5))};
  const reset=()=>{surface.style.setProperty('--pointer-x','0');surface.style.setProperty('--pointer-y','0')};
  paint();window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request);surface.addEventListener('pointermove',pointer);surface.addEventListener('pointerleave',reset);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',request);window.removeEventListener('resize',request);surface.removeEventListener('pointermove',pointer);surface.removeEventListener('pointerleave',reset)};
 },[staticView]);
 function seek(index:number){if(!root.current)return;scrollTo(root.current.offsetTop+(root.current.offsetHeight-innerHeight)*index/5,{immediate:true})}
 return <div className="duality-lab" data-static={staticView}>
  <Header open={menu} onOpen={()=>setMenu(true)} onClose={()=>setMenu(false)}/>
  <main inert={menu}>
   <section ref={root} className="duality-runway" aria-label="Duality cinematic storyboard">
    <div ref={stage} className="duality-stage" style={{'--intro':1,'--assembly':0,'--ecosystem':0,'--exit':0,'--align':0} as CSSProperties}>
     <div className="duality-atmosphere" aria-hidden="true"/><div className="duality-floor" aria-hidden="true"/>
     <div className="duality-intro"><p className="duality-eyebrow">03 — CASE STUDY</p><h1><span>Two worlds.</span><span>One system.</span></h1><p className="duality-project">eNL × Qalo CRM</p><p className="duality-description">A unified enterprise experience, designed and engineered for two organisations.</p><p className="duality-role">Senior UX/UI Developer &amp; Frontend Engineer</p></div>
     <div className="duality-architecture" aria-label="eNL and Qalo keep distinct identities within a shared interface architecture">
      <svg className="duality-connections" viewBox="0 0 1000 600" fill="none" aria-hidden="true"><path d="M180 180H390V300H610V420H820M180 420H390V300H610V180H820"/><path d="M390 180V420M610 180V420"/></svg>
      {(['enl','qalo'] as const).map((name,index)=><div key={name} className={`duality-world duality-${name}`} style={{'--side':index===0?-1:1} as CSSProperties}>
       <div className="duality-glass"><i className="duality-edge"/><div className="duality-brand"><img src={brand(name)} alt={name==='enl'?'eNL Mutual Bank':'Qalo Ya Afrika'}/><span>{name==='enl'?'BANKING SUPPORT':'ECONOMIC GROWTH'}</span></div>
        <div className="duality-product"><img src={picture(`app-${name}-overview`)} alt={`${name==='enl'?'eNL':'Qalo'} populated CRM dashboard`} fetchPriority="high"/><div className="duality-slice duality-slice-nav" aria-hidden="true"/><div className="duality-slice duality-slice-metrics" aria-hidden="true"/><div className="duality-slice duality-slice-chart" aria-hidden="true"/></div>
       </div><span className="duality-world-caption">{name==='enl'?'01 / eNL Mutual Bank':'02 / Qalo Ya Afrika'}</span>
      </div>)}
      <div className="duality-tablet"><img src={picture('fig-tab-enl-overview')} alt="eNL CRM tablet dashboard"/></div><div className="duality-phone"><img src={picture('app-qalo-overview-phone')} alt="Qalo CRM mobile dashboard"/></div>
     </div>
     <div className="duality-scene-copy"><p className="duality-eyebrow">{String(scene+1).padStart(2,'0')} / DUALITY</p><h2>{chapters[scene]}</h2><p>{['Distinct identities. A common operational language.','Connected through a shared shell. Each organisation stays itself.','Navigation, components and workflows take their place.','Two populated workspaces. One reusable interface architecture.','A consistent system, composed for desktop, tablet and mobile.','From the finished product to the decisions behind it.'][scene]}</p></div>
     <div className="duality-bottom"><span>SCROLL TO EXPLORE <span aria-hidden="true">↓</span></span><span>DESIGNED. ENGINEERED. CONNECTED.</span></div>
    </div>
   </section>
   <section className="duality-editorial" id="duality-editorial"><p className="duality-eyebrow">01 / THE PITCH</p><h2>{story.chapters[0].title}</h2><p>{story.chapters[0].blocks[0].text}</p><p>{story.chapters[0].blocks[1].text}</p><a href="/work/enl-qalo-crm">Continue into the approved case study ↗</a></section>
  </main>
  {import.meta.env.DEV&&new URLSearchParams(location.search).has('controls') && <aside inert={menu} className="duality-review" aria-label="Creative review controls"><span>13.8A / CREATIVE PREVIEW</span><nav aria-label="Storyboard scenes">{chapters.map((name,index)=><button key={name} onClick={()=>seek(index)} aria-label={`${index+1}. ${name}`} aria-current={scene===index?'step':undefined} disabled={staticView}>{String(index+1).padStart(2,'0')}</button>)}</nav><button onClick={()=>setStill(!still)} aria-pressed={staticView} disabled={reduced}>Still view</button><a href="/crm-duality-review.html">Device review ↗</a></aside>}
 </div>;
}
