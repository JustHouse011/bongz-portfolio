import {useLayoutEffect,useRef} from 'react';
import gsap from 'gsap';
import {site} from '../../config/site';
export function IntroFallback({onReveal,onComplete}:{onReveal:()=>void;onComplete:()=>void}){
  const ref=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const ctx=gsap.context(()=>{
      gsap.timeline().from('.fallback-outline',{opacity:0,scale:.97,stagger:.1,duration:.65})
        .from('.fallback-logo',{opacity:0,scale:.92,duration:1.05},.5)
        .to('.fallback-outline',{opacity:0,duration:.7},1.7)
        .call(onReveal,[],2.6).call(onComplete,[],3.5);
    },ref);
    return()=>ctx.revert();
  },[onReveal,onComplete]);
  return <div ref={ref} className="intro-fallback" aria-hidden="true">
    <div className="fallback-outline fallback-desktop"><i/><span/><span/><span/></div>
    <div className="fallback-outline fallback-mobile"><i/><span/><span/></div>
    <img className="fallback-logo" src={site.logo} alt=""/>
  </div>;
}
