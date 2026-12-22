import {motionFoundation} from '../design-system';
import {requestScrollRefresh,cancelScrollRefresh} from '../lib/scrollRefresh';
import {createContext,useCallback,useContext,useEffect,useMemo,useRef,type ReactNode} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useReducedMotion} from '../hooks/useReducedMotion';
gsap.registerPlugin(ScrollTrigger);
interface ScrollOptions { immediate?:boolean; onComplete?:()=>void; }
interface ScrollAPI { scrollTo:(target:string|number,options?:ScrollOptions)=>void; setLocked:(locked:boolean)=>void; }
const ScrollContext=createContext<ScrollAPI|null>(null);
export function useSmoothScroll(){const value=useContext(ScrollContext);if(!value)throw new Error('Smooth scrolling requires SmoothScrollProvider');return value}
export function SmoothScrollProvider({children}:{children:ReactNode}){
  const reduced=useReducedMotion(),instance=useRef<Lenis|null>(null),locked=useRef(false),programmatic=useRef(false);
  const scrollTo=useCallback((target:string|number,options:ScrollOptions={})=>{
    const element=typeof target==='string'?document.querySelector<HTMLElement>(target):null;
    if(typeof target==='string'&&!element)return;
    if(instance.current&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      programmatic.current=!options.immediate;
      instance.current.scrollTo(element??target,{immediate:options.immediate,force:true,duration:motionFoundation['scroll-duration'],onComplete:()=>{programmatic.current=false;options.onComplete?.()}});
    }else{
      window.scrollTo({top:typeof target==='number'?target:element!.getBoundingClientRect().top+scrollY,behavior:'instant'});
      options.onComplete?.();
    }
  },[]);
  const setLocked=useCallback((value:boolean)=>{locked.current=value;if(value)instance.current?.stop();else instance.current?.start()},[]);
  const api=useMemo(()=>({scrollTo,setLocked}),[scrollTo,setLocked]);
  useEffect(()=>{
    let cancelled=false;const refreshOwner={};
    const refresh=()=>{if(cancelled)return;requestScrollRefresh(refreshOwner)};
    void document.fonts.ready.then(refresh);document.fonts.addEventListener('loadingdone',refresh);
    return()=>{cancelled=true;cancelScrollRefresh(refreshOwner);document.fonts.removeEventListener('loadingdone',refresh)};
  },[]);
  useEffect(()=>{
    if(reduced)return;
    const lenis=new Lenis({autoRaf:false});instance.current=lenis;
    if(locked.current)lenis.stop();
    const unsubscribe=lenis.on('scroll',ScrollTrigger.update);
    const stopOnInput=lenis.on('virtual-scroll',({event,deltaY,deltaX})=>{if(programmatic.current&&!locked.current&&(deltaY||deltaX)&&(event.type==='wheel'||event.type==='touchmove')){programmatic.current=false;lenis.stop();lenis.start()}});
    const tick=(time:number)=>lenis.raf(time*1000);
    const visibility=()=>{gsap.ticker.remove(tick);if(!document.hidden)gsap.ticker.add(tick,false,true)};
    visibility();document.addEventListener('visibilitychange',visibility);
    return()=>{document.removeEventListener('visibilitychange',visibility);gsap.ticker.remove(tick);unsubscribe();stopOnInput();lenis.destroy();instance.current=null;programmatic.current=false};
  },[reduced]);
  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}
