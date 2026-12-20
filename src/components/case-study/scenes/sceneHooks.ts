import {useCallback,useEffect,useRef,useState,useSyncExternalStore,type RefObject} from 'react';
import gsap from 'gsap';
/** True once the scene reaches the middle of the screen, so it starts when it is being looked at. */
export function useSeen(ref:RefObject<HTMLElement|null>){
 const [seen,setSeen]=useState(false);
 useEffect(()=>{
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setSeen(true);observer.disconnect()}},{rootMargin:'-28% 0px -28% 0px'});
  observer.observe(ref.current!);return()=>observer.disconnect();
 },[ref]);
 return seen;
}
export function useMedia(query:string){
 return useSyncExternalStore(useCallback((notify:()=>void)=>{const media=matchMedia(query);media.addEventListener('change',notify);return()=>media.removeEventListener('change',notify)},[query]),()=>matchMedia(query).matches,()=>false);
}
export const phone='(max-width: 700px)';
/** Plays a list of [delay, value] once. Returns a function that hands control to the visitor. */
export function useAutoplay<T>(play:boolean,steps:[number,T][],apply:(value:T)=>void){
 const timers=useRef<number[]>([]),taken=useRef(false),latest=useRef({steps,apply});
 useEffect(()=>{latest.current={steps,apply}});
 useEffect(()=>{
  if(!play||taken.current)return;let at=0;
  timers.current=latest.current.steps.map(([delay,value])=>{at+=delay;return window.setTimeout(()=>latest.current.apply(value),at)});
  return()=>timers.current.forEach(clearTimeout);
 },[play]);
 return useCallback(()=>{taken.current=true;timers.current.forEach(clearTimeout)},[]);
}
/** Follows the scroll position while the scene is near the screen, and does nothing at any other time. */
export function useSceneProgress(ref:RefObject<HTMLElement|null>,reduced:boolean){
 useEffect(()=>{
  const element=ref.current!;if(reduced){element.style.setProperty('--p','1');return}
  let last=-1,running=false;
  const tick=()=>{const p=Math.max(0,Math.min(1,(innerHeight*.72-element.getBoundingClientRect().top)/(innerHeight*.6)));if(Math.abs(p-last)<.001)return;last=p;element.style.setProperty('--p',String(p*p*(3-2*p)))};
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting===running)return;running=entry.isIntersecting;if(running)gsap.ticker.add(tick);else gsap.ticker.remove(tick)},{rootMargin:'10% 0px'});
  tick();observer.observe(element);return()=>{observer.disconnect();gsap.ticker.remove(tick)};
 },[ref,reduced]);
}
