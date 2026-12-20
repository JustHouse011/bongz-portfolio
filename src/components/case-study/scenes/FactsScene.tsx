import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import type {SceneOf} from '../../../case-studies/types';
import {useReducedMotion} from '../../../hooks/useReducedMotion';
import {factsLayout,place} from './sceneLayout';
import {phone,useAutoplay,useMedia,useSeen} from './sceneHooks';
/** The same facts travel from screen to screen. Taking out the middle step shows what it is for. */
export function FactsScene({scene}:{scene:SceneOf<'facts'>}){
 const ref=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),seen=useSeen(ref),reduced=useReducedMotion(),stacked=useMedia(phone),[step,setStep]=useState(0),[without,setWithout]=useState(false);
 const take=useAutoplay(seen&&!reduced&&!stacked,[[1100,1],[2000,2]],setStep);
 // On a phone the facts follow the visitor down the page.
 useEffect(()=>{if(!stacked)return;const figures=[...stage.current!.querySelectorAll('[data-screen]')],observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)setStep(figures.indexOf(e.target))},{rootMargin:'-52% 0px -44% 0px'});figures.forEach(f=>observer.observe(f));return()=>observer.disconnect()},[stacked]);
 const choose=(next:number)=>{take();setStep(next)},shown=without&&step===1?2:step,layout=useMemo(()=>factsLayout(scene.screens,shown,stacked),[scene,shown,stacked]);
 return <figure ref={ref} className="case-scene case-facts-scene" data-seen={seen} data-without={without}>
  <div className="case-controls">
   <fieldset className="case-facts-steps"><legend>Step</legend>{scene.screens.map((screen,i)=><button key={screen.src} type="button" aria-pressed={shown===i} disabled={without&&i===1} onClick={()=>choose(i)}>{screen.caption.replace(/\.$/,'')}</button>)}</fieldset>
   <button type="button" className="case-switch" role="switch" aria-checked={!without} onClick={()=>{take();setWithout(!without);if(!stacked)setStep(without?1:2)}}>{scene.middle.label}</button>
  </div>
  <div ref={stage} className="case-facts-stage" style={{aspectRatio:`${layout.width}/${layout.height}`}}>
   {scene.screens.map((screen,i)=><div key={screen.src} data-screen={i} style={place(layout.boxes[i],layout.width,layout.height)}><img src={screen.src} alt={without&&i===1?'':screen.alt} width={screen.width} height={screen.height} loading="lazy" decoding="async"/><p data-on={shown===i}>{screen.caption}</p></div>)}
   {layout.marks[shown].map((mark,i)=><b key={scene.labels[i]} aria-hidden="true" data-late={without} style={{...place(mark,layout.width,layout.height),'--i':i} as CSSProperties}/>)}
  </div>
  <figcaption aria-live="polite">{without?scene.middle.without:scene.middle.with}</figcaption>
 </figure>;
}
