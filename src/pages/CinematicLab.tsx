import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {useSmoothScroll} from '../providers/SmoothScrollProvider';
import {labModes,type LabMode} from '../components/cinematic-lab/labTimeline';
import type {LabController} from '../components/cinematic-lab/createLabScene';
import '../styles/cinematic-lab.css';

const labels:Record<LabMode,string>={dolly:'A / Dolly',portal:'B / Portal',assembly:'C / Assembly'};
export default function CinematicLab(){
 const root=useRef<HTMLElement>(null),surface=useRef<HTMLDivElement>(null),controller=useRef<LabController|null>(null);
 const reduced=useReducedMotion(),[mode,setMode]=useState<LabMode>('dolly'),[status,setStatus]=useState('loading');
 const {scrollTo,setLocked}=useSmoothScroll();
 useEffect(()=>{setLocked(false);window.scrollTo(0,0);const abort=new AbortController();let instance:LabController|undefined;
  if(!reduced)void import('../components/cinematic-lab/createLabScene').then(module=>module.createLabScene(surface.current!,root.current!,abort.signal,()=>setStatus('fallback'))).then(scene=>{instance=scene;if(abort.signal.aborted)scene.dispose();else{controller.current=scene;setStatus('ready')}}).catch(()=>{if(!abort.signal.aborted)setStatus('fallback')});
  return()=>{abort.abort();instance?.dispose();controller.current=null};
 },[reduced,setLocked]);
 function choose(next:LabMode){setMode(next);controller.current?.setMode(next)}
 function go(progress:number){if(!root.current)return;scrollTo(root.current.offsetTop+(root.current.offsetHeight-innerHeight)*progress)}
 const state=reduced?'reduced':status;
 return <main ref={root} className={`cinematic-lab lab-${state}`} data-mode={mode} data-lab-state={state}>
  <div className="lab-surface" ref={surface}/>
  <header className="lab-header">
   <Link className="lab-brand" to="/" aria-label="Bongani Nombamba — return to homepage"><img src="/images/logo/bongz-logo.svg" alt="Bongani Nombamba"/></Link>
   <div className="lab-edition"><span>THE DIGITAL DIMENSION</span><small>Spatial studies / 01—02</small></div>
   <Link className="lab-exit" to="/">Exit lab <span aria-hidden="true">↗</span></Link>
  </header>
  {import.meta.env.DEV&&new URLSearchParams(location.search).has('controls') && <nav className="lab-selector" aria-label="Experimental transition mode">
   <span className="lab-selector-label">TRANSITION STUDY</span>
   <div>{labModes.map(option=><button key={option} type="button" aria-pressed={mode===option} onClick={()=>choose(option)} disabled={reduced||state==='fallback'}>{labels[option]}</button>)}</div>
  </nav>}
  <section className="lab-copy lab-introduction" aria-labelledby="lab-name">
   <p className="lab-eyebrow">01 / THE MIND BEHIND THE MACHINE</p>
   <h1 id="lab-name" className="lab-name">Bongani Nombamba.</h1>
   <p className="lab-role">Digital Solutions Architect<br/><span>&amp; Creative Technologist</span></p>
   <p className="lab-description">Design. Code. Create.<br/>Ideas take shape. Experiences come alive.</p>
   <button className="lab-enter" onClick={()=>go(.98)}>Enter the next dimension <span aria-hidden="true">↓</span></button>
  </section>
  <section className="lab-copy lab-banking" aria-labelledby="lab-bank-name">
   <p className="lab-eyebrow">02 / DIGITAL BANKING, REIMAGINED</p>
   <h2 id="lab-bank-name" className="lab-name">eNL Mutual Bank.</h2>
   <p className="lab-role">Banking with purpose.<br/><span>Designed around people.</span></p>
   <p className="lab-description">Digital Banking / UX/UI<br/>Frontend Engineering</p>
   <p className="lab-project-status">Selected work <span>Case study coming soon</span></p>
   <button className="lab-enter" onClick={()=>go(0)}>Return to the introduction <span aria-hidden="true">↑</span></button>
  </section>
  <div className="lab-fallback-art" aria-hidden="true"><img src="/images/hero/Bongz-hero-1920.webp" alt=""/><img src="/images/hero/eNL Mutual Bank.png" alt=""/></div>
  <footer className="lab-footer"><span>BONGANI NOMBAMBA</span><div className="lab-progress" aria-hidden="true"><i/></div><span className="lab-scroll-hint">SCROLL TO EXPLORE ↕</span></footer>
  {state!=='ready'&&<p className="lab-status" role="status">{state==='loading'?'Preparing the dimension…':state==='reduced'?'Reduced motion — still exhibition':'Still exhibition — 3D rendering unavailable'}</p>}
 </main>;
}
