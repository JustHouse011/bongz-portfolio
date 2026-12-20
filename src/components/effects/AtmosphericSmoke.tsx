import {useEffect,useRef,type RefObject} from 'react';
import type {AtmosphereController} from './createAtmosphere';
import {useReducedMotion} from '../../hooks/useReducedMotion';
import {atmosphere} from '../../config/atmosphere';
import '../../styles/atmosphere.css';
export function AtmosphericSmoke({heroRef,ready,active,suspended=false}:{heroRef:RefObject<HTMLElement|null>;ready:boolean;active:boolean;suspended?:boolean}){
  const ref=useRef<HTMLDivElement>(null),controller=useRef<AtmosphereController|null>(null),activeRef=useRef(active);
  const reduced=useReducedMotion();activeRef.current=(active||atmosphere.diagnostic)&&!suspended;
  useEffect(()=>{
    if(!ready||reduced||!ref.current||!heroRef.current)return;
    let cancelled=false;const abort=new AbortController(),surface=ref.current,hero=heroRef.current;
    const failure=()=>{if(!cancelled){surface.dataset.smokeState='fallback';surface.classList.remove('smoke-ready');}};
    void import('./createAtmosphere').then(module=>module.createAtmosphere(surface,hero,failure,abort.signal)).then(value=>{if(cancelled)value.dispose();else{controller.current=value;value.setActive(activeRef.current&&document.documentElement.dataset.creativeEngine!=='active')}}).catch(failure);
    return()=>{cancelled=true;abort.abort();controller.current?.dispose();controller.current=null};
  },[heroRef,ready,reduced]);
  useEffect(()=>{
    const sync=()=>{const visible=(active||atmosphere.diagnostic)&&document.body.dataset.creativeEngine !== 'active',enabled=visible&&!suspended;controller.current?.setActive(enabled);const surface=ref.current;if(surface){surface.classList.toggle('smoke-ready',visible&&['running','paused'].includes(surface.dataset.smokeState??''));surface.style.opacity=visible?'1':'0'}};
    sync();document.addEventListener('creative-engine-started',sync);document.addEventListener('creative-engine-ended',sync);
    return()=>{document.removeEventListener('creative-engine-started',sync);document.removeEventListener('creative-engine-ended',sync)};
  },[active,suspended]);
  return reduced?null:<div ref={ref} className="atmospheric-smoke" aria-hidden="true" data-smoke-state="loading" data-smoke-mode={atmosphere.diagnostic?'diagnostic':'cinematic'} />;
}
