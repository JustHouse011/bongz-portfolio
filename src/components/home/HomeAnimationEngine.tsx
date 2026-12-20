import {useEffect,useRef,type RefObject} from 'react';
import type {HomeSceneController} from './createHomeScene';
import {useReducedMotion} from '../../hooks/useReducedMotion';
import '../../styles/home-effects.css';
export function HomeAnimationEngine({root,ready,paused}:{root:RefObject<HTMLElement|null>;ready:boolean;paused:boolean}){
 const surface=useRef<HTMLDivElement>(null),controller=useRef<HomeSceneController|null>(null),pausedRef=useRef(paused),reduced=useReducedMotion();pausedRef.current=paused;
 useEffect(()=>{if(!ready||reduced||!root.current||!surface.current)return;let cancelled=false,started=false;const abort=new AbortController(),element=root.current,host=surface.current,heading=element.querySelector('.heading-anchor');
  const start=()=>{if(cancelled||started)return;started=true;observer.disconnect();clearTimeout(timer);void import('./createHomeScene').then(m=>m.createHomeScene(host,element,()=>pausedRef.current,abort.signal)).then(value=>{if(cancelled)value.dispose();else controller.current=value}).catch(()=>{if(!cancelled)element.dataset.homeEngine='fallback'});};
  const observer=new MutationObserver(()=>{if(heading?.getAttribute('data-entrance-complete')==='true')start()});if(heading)observer.observe(heading,{attributes:true,attributeFilter:['data-entrance-complete']});const timer=window.setTimeout(start,4000);if(heading?.getAttribute('data-entrance-complete')==='true'||document.documentElement.dataset.creativeEngine==='active')start();
  return()=>{cancelled=true;clearTimeout(timer);observer.disconnect();abort.abort();controller.current?.dispose();controller.current=null;delete element.dataset.homeEngine};
 },[ready,reduced,root]);
 return <div ref={surface} className="home-animation-engine" aria-hidden="true"/>;
}
