import {useEffect,type RefObject} from 'react';
import gsap from 'gsap';
import {motionPresets} from '../design-system';
import {useReducedMotion} from '../hooks/useReducedMotion';
/** One observer for ordinary editorial entries. Cinematic scenes and their progress remain independent. */
export function useEditorialReveal(ref:RefObject<HTMLElement|null>,paused:boolean){
 const reduced=useReducedMotion();
 useEffect(()=>{
  const root=ref.current;if(!root||reduced||paused)return;
  const animations=new Map<Element,gsap.core.Timeline>();
  const context=gsap.context(()=>{
   const observer=new IntersectionObserver(entries=>{for(const entry of entries){let timeline=animations.get(entry.target);if(entry.isIntersecting){if(!timeline){const heading=entry.target.querySelector(':scope > h2'),support=entry.target.querySelector('.story-lead,.story-p,.case-prose > p');timeline=gsap.timeline({paused:true});if(heading)timeline.from(heading,{...motionPresets.heading,stagger:0,clearProps:'transform,opacity'});if(support)timeline.from(support,{...motionPresets.support,stagger:0,clearProps:'transform,opacity'},.12);animations.set(entry.target,timeline)}timeline.play()}else if(entry.boundingClientRect.top>innerHeight)timeline?.reverse()}},{rootMargin:'0px 0px -10% 0px'});
   root.querySelectorAll('.case-section:not(#pitch)').forEach(el=>observer.observe(el));
   return()=>observer.disconnect();
  },root);
  return()=>{animations.forEach(t=>t.kill());context.revert()};
 },[ref,reduced,paused]);
}
