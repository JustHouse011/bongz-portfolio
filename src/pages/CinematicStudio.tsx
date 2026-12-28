import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {useSmoothScroll} from '../providers/SmoothScrollProvider';
import {defaultStudioSettings,distribution,type StudioQuality,type RenderQuality,type StudioSettings} from '../components/cinematic-studio/studioModel';
import type {StudioController} from '../components/cinematic-studio/createStudioController';
import smoke0 from '../components/cinematic-studio/assets/smoke-0.png';
import smoke1 from '../components/cinematic-studio/assets/smoke-1.png';
import smoke2 from '../components/cinematic-studio/assets/smoke-2.png';
import beforeHero from '../components/cinematic-studio/assets/before-hero.webp';
import beforeProduct from '../components/cinematic-studio/assets/before-product.webp';
import '../styles/cinematic-studio.css';

export default function CinematicStudio(){
 const root=useRef<HTMLElement>(null),surface=useRef<HTMLDivElement>(null),controller=useRef<StudioController|null>(null),panel=useRef<HTMLDetailsElement>(null),comparison=useRef<HTMLDialogElement>(null);
 const reduced=useReducedMotion(),{scrollTo,setLocked}=useSmoothScroll(),[status,setStatus]=useState('loading'),[tier,setTier]=useState<RenderQuality>('fallback'),[settings,setSettings]=useState({...defaultStudioSettings}),[progress,setProgress]=useState(0),[diagnostics,setDiagnostics]=useState('Preparing diagnostics'),[override,setOverride]=useState(false);
 useEffect(()=>{setLocked(false);window.scrollTo(0,0);const abort=new AbortController();let instance:StudioController|undefined;
  if(!reduced)void import('../components/cinematic-studio/createStudioController').then(m=>m.createStudioController(root.current!,surface.current!,abort.signal,setTier)).then(value=>{instance=value;if(abort.signal.aborted)value.dispose();else{controller.current=value;setStatus('ready')}}).catch(()=>{if(!abort.signal.aborted)setStatus('failed')});
  return()=>{abort.abort();instance?.dispose();controller.current=null};
 },[reduced,setLocked]);
 useEffect(()=>{const element=root.current!;const update=()=>{if(!panel.current?.open)return;const m=controller.current?.metrics;if(!m)return;const tick=distribution(m.tickIntervals),render=distribution(m.renderIntervals),cpu=distribution(m.cpuCallbacks);setProgress(m.progress);setDiagnostics(`${m.quality.toUpperCase()} · ${m.software?'software':'GPU / device unverified'}\n${m.contextCount&&m.renderIntervals.length?`${(1000/(render.mean||1)).toFixed(1)} rendered FPS · p95 ${render.p95.toFixed(1)} ms`:`DOM timing · ${(1000/(tick.mean||1)).toFixed(1)} callbacks/s · p95 ${tick.p95.toFixed(1)} ms`}\nCPU callback p95 ${cpu.p95.toFixed(2)} ms · contexts ${m.contextCount}\n${m.renderer}`)};element.addEventListener('studio-diagnostics',update);return()=>element.removeEventListener('studio-diagnostics',update)},[]);
 function configure(patch:Partial<StudioSettings>){setSettings(previous=>({...previous,...patch}));controller.current?.configure(patch)}
 function seek(p:number){if(root.current){setProgress(p);scrollTo(root.current.offsetTop+(root.current.offsetHeight-innerHeight)*p,{immediate:true})}}
 function compare(){comparison.current?.showModal();if(root.current)root.current.dataset.reviewBlocked='true'}
 const state=reduced?'reduced':status;
 return <main ref={root} className={`cinematic-studio studio-${state}`} data-studio={state}>
  <div className="studio-hero-world" aria-hidden="true">
   <img className="studio-portrait" src="/images/hero/Bongz-hero-4000.webp" alt="" fetchPriority="high"/>
   <div className="studio-smoke">{[smoke0,smoke1,smoke2].map((src,index)=><div key={src} className={`studio-smoke-plane studio-smoke-${index}`} style={{backgroundImage:`url("${src}")`}}/>)}</div>
   <div className="studio-photo-grade"/>
  </div>
  <div className="studio-product-world" aria-hidden="true"><div className="studio-product-light"/><div ref={surface} className="studio-product-surface"/>
   <div className="studio-css-products"><div className="studio-css-display"><img src="/images/cinematic-lab/desktop.webp" alt=""/></div><div className="studio-css-secondary"><img src="/images/cinematic-lab/phone-account.webp" alt=""/></div><div className="studio-css-primary"><img src="/images/cinematic-lab/phone-home.webp" alt=""/></div></div>
  </div>
  <div className="studio-darkness" aria-hidden="true"/>
  <div className="studio-transition-atmosphere" style={{backgroundImage:`url("${smoke1}")`}} aria-hidden="true"/>
  <header className="studio-header"><Link to="/" aria-label="Bongani Nombamba — homepage"><img src="/images/logo/bongz-logo.svg" alt="Bongani Nombamba"/></Link><span>DESIGN. CODE. CREATE.</span><Link className="studio-back" to="/">Back to portfolio <span aria-hidden="true">↗</span></Link></header>
  <section className="studio-hero-copy" aria-labelledby="studio-name"><p className="studio-kicker">THE MIND BEHIND THE MACHINE</p><h1 id="studio-name"><span>Bongani</span><span>Nombamba.</span></h1><div className="studio-hero-support"><p>Digital Solutions Architect<br/><span>&amp; Creative Technologist</span></p><button onClick={()=>seek(1)}>Explore selected work <span aria-hidden="true">↓</span></button></div></section>
  <section className="studio-product-copy" aria-labelledby="studio-bank"><p className="studio-kicker">SELECTED WORK / 01</p><h2 id="studio-bank">eNL<span>Mutual Bank.</span></h2><p className="studio-bank-purpose">Banking with purpose.<br/><span>Designed around people.</span></p><p className="studio-category">Digital Banking / UX/UI<br/>Frontend Engineering</p><p className="studio-case-status">Case study coming soon</p><button onClick={()=>seek(0)}>Back to the introduction <span aria-hidden="true">↑</span></button></section>
  <footer className="studio-footer"><span>BONGANI NOMBAMBA</span><span className="studio-chapter"><b>01</b><i>/</i><b>02</b></span><span>SCROLL TO CONTINUE</span></footer>
  {import.meta.env.DEV&&new URLSearchParams(location.search).has('controls') && <details ref={panel} className="studio-review"><summary>Review</summary><div className="studio-review-content"><p className="studio-review-heading">Cinematic studio / 7.6</p>
   {(['atmosphere','speed','lighting','post'] as const).map(key=><label key={key}>{({atmosphere:'Atmosphere intensity',speed:'Atmosphere speed',lighting:'Lighting intensity',post:'Post-processing intensity'})[key]}<input type="range" min="0" max={key==='post'?1:2} step=".01" value={settings[key]} disabled={reduced} onChange={e=>configure({[key]:Number(e.target.value)})}/></label>)}
   <label>Camera transition progress<input type="range" min="0" max="1" step=".001" value={progress} disabled={reduced} onChange={e=>seek(Number(e.target.value))}/></label>
   <label className="studio-check"><input type="checkbox" checked={override} disabled={reduced} onChange={e=>{setOverride(e.target.checked);configure({reveal:e.target.checked?1:null})}}/>Manual product reveal</label>
   {override&&<label>Product reveal progress<input type="range" min="0" max="1" step=".01" value={settings.reveal??1} onChange={e=>configure({reveal:Number(e.target.value)})}/></label>}
   <label>Rendering quality<select aria-label="Rendering quality" value={settings.quality} disabled={reduced} onChange={e=>configure({quality:e.target.value as StudioQuality})}>{['auto','high','balanced','low','fallback'].map(q=><option key={q} value={q}>{q[0].toUpperCase()+q.slice(1)}</option>)}</select></label><p className="studio-tier">Active: {tier}{reduced?' / reduced motion':''}</p>
   <output className="studio-diagnostics" aria-live="off">{diagnostics}</output><p className="studio-review-note">Lighting adjusts device materials and frame highlights. Post controls edge grading. Portrait, type and screens remain unblurred. FPS excludes hidden stages.</p>
   <button onClick={compare}>Before / Phase 7.5</button><Link to="/cinematic-lab">Open the original lab ↗</Link>
  </div></details>}
  {import.meta.env.DEV&&new URLSearchParams(location.search).has('controls') && <dialog ref={comparison} className="studio-comparison" onClose={()=>{if(root.current)delete root.current.dataset.reviewBlocked}}><form method="dialog"><button autoFocus>Return to studio ×</button></form><h2>Phase 7.5 / previous study</h2><img src={beforeHero} alt="Phase 7.5 hero with framed architecture and extracted portrait"/><img src={beforeProduct} alt="Phase 7.5 eNL composition on a circular platform"/></dialog>}
  {state==='loading'&&<p className="studio-load" role="status">Setting the scene…</p>}
 </main>;
}
