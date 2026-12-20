import {requestScrollRefresh,cancelScrollRefresh} from '../lib/scrollRefresh';
import {useLayoutEffect,type RefObject} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {expertiseStage} from '../config/expertise';
export interface ExpertiseMotion {target:number;scroll:number;velocity:number;tops:number[];illustrationCenters?:number[];sectionCenters?:number[];figureFrames?:{x:number;y:number;width:number;height:number}[];paused:boolean}
export function useExpertiseScroll(root:RefObject<HTMLElement|null>,motion:RefObject<ExpertiseMotion>,reduced:boolean){
 useLayoutEffect(()=>{
  const element=root.current;if(!element)return;gsap.registerPlugin(ScrollTrigger);
  const sections=Array.from(element.querySelectorAll<HTMLElement>('[data-expertise-section]'));
  const progress=()=>{motion.current.scroll=scrollY;motion.current.target=expertiseStage(scrollY+innerHeight*.5,motion.current.sectionCenters??motion.current.tops)};
  const measure=()=>{
   const boxes=sections.map(section=>section.getBoundingClientRect());motion.current.tops=boxes.map(box=>box.top+scrollY);motion.current.sectionCenters=boxes.map(box=>box.top+scrollY+box.height/2);
   motion.current.figureFrames=sections.map(section=>{const box=section.querySelector('.expertise-illustration')!.getBoundingClientRect();return{x:box.left+box.width/2,y:box.top+scrollY+box.height/2,width:box.width,height:box.height}});
   motion.current.illustrationCenters=motion.current.figureFrames.map(frame=>frame.y);progress();
  };
  measure();const trigger=ScrollTrigger.create({trigger:element,start:'top top',end:'bottom bottom',onRefresh:measure,onUpdate:self=>{progress();motion.current.velocity=Math.min(2,Math.abs(self.getVelocity())/1500);element.style.setProperty('--expertise-grid-y',`${-scrollY*.02}px`)}});
  const context=gsap.context(()=>{
   if(reduced)return;
   // Phase 9.0.2: parse every animated element's transform in one read-only pass before any tween
   // renders. GSAP caches the parse per element, so tween creation no longer alternates writes and
   // computed-style reads (measured ~1.1 s of forced style recalculation on route mount).
   for(const target of element.querySelectorAll<HTMLElement>('.character-reveal,.expertise-copy,.expertise-capabilities li'))gsap.getProperty(target,'y');
   gsap.fromTo(sections[0].querySelectorAll('.character-reveal'),{yPercent:105,opacity:0},{yPercent:0,opacity:1,duration:.8,stagger:.012,ease:'power4.out'});
   for(const section of sections){
    const copy=section.querySelector('.expertise-copy');if(copy)gsap.fromTo(copy,{y:16},{y:-24,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'bottom top',scrub:.2}});
    if(section!==sections[0])gsap.fromTo(section.querySelectorAll('.character-reveal'),{yPercent:105,opacity:.25},{yPercent:0,opacity:1,stagger:.009,ease:'none',scrollTrigger:{trigger:section,start:'top 98%',end:'top 55%',scrub:.18}});
    gsap.fromTo(section.querySelectorAll('.expertise-capabilities li'),{y:15,opacity:.25},{y:0,opacity:1,stagger:.04,ease:'none',scrollTrigger:{trigger:section,start:'top 85%',end:'top 38%',scrub:.2}});
   }
  },element);
  const refreshOwner={};const observer=new ResizeObserver(()=>requestScrollRefresh(refreshOwner));observer.observe(element);let alive=true;void document.fonts.ready.then(()=>{if(alive)requestScrollRefresh(refreshOwner)});
  return()=>{alive=false;cancelScrollRefresh(refreshOwner);observer.disconnect();trigger.kill();
   // Phase 9.0.2: when the page is leaving under the Creative Engine overlay its elements are about to be
   // unmounted, so restoring hundreds of inline styles (~360 ms measured) is wasted; stop without reverting.
   if(document.documentElement.dataset.creativeEngine==='active')context.kill(false);else context.revert()};
 },[root,motion,reduced]);
}
