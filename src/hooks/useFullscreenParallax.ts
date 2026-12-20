import {requestScrollRefresh,cancelScrollRefresh} from '../lib/scrollRefresh';
import {useEffect,type RefObject} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {fullscreenParallax,type FullscreenParallaxOptions,safeBackgroundTravel} from '../config/parallax';
import {useReducedMotion} from './useReducedMotion';
import {useFinePointer} from './useFinePointer';
import {useInViewport} from './useInViewport';
gsap.registerPlugin(ScrollTrigger);

/** One section owns scroll state. Every transform owner has its own nested layer. */
export function useFullscreenParallax(sectionRef:RefObject<HTMLElement|null>,{
  ready,paused=false,initial=false,intensity=1,options=fullscreenParallax,editorial=false,
}:{ready:boolean;paused?:boolean;initial?:boolean;intensity?:number;options?:FullscreenParallaxOptions;editorial?:boolean}){
  const reduced=useReducedMotion(),fine=useFinePointer(),visible=useInViewport(sectionRef);
  useEffect(()=>{
    // Passive effect intentionally waits until all ancestor/child refs are committed.
    const section=sectionRef.current;if(!section)return;
    const names=['--parallax-overscan','--parallax-mobile-overscan','--parallax-pointer-inset'];
    const old=names.map(name=>section.style.getPropertyValue(name));
    [options.overscan*100+'%',options.mobileOverscan*100+'%',options.pointerIntensity+8+'px'].forEach((value,index)=>section.style.setProperty(names[index],value));
    const restore=()=>names.forEach((name,index)=>{if(old[index])section.style.setProperty(name,old[index]);else section.style.removeProperty(name)});
    if(!ready||reduced)return restore;
    const layer=section.querySelector<HTMLElement>('[data-parallax-background]');
    const scale=section.querySelector<HTMLElement>('[data-parallax-scale]');
    if(!layer||!scale)return restore;
    const select=(value:string)=>section.querySelector<HTMLElement>(value);
    const enterHeading=select('[data-heading-enter]'),exitHeading=select('[data-heading-exit]');
    const labelEnter=select('[data-label-enter]'),labelExit=select('[data-label-exit]');
    const supportEnter=select('[data-support-enter]'),supportExit=select('[data-support-exit]');
    const controls=select('[data-controls-exit]');
    let disposed=false;const refreshOwner={};let documentTop=section.getBoundingClientRect().top+scrollY;
    const media=gsap.matchMedia();
    media.add({desktop:'(min-width:1100px)',tablet:'(min-width:601px) and (max-width:1099px)',mobile:'(max-width:600px)'},({conditions})=>{
      const mobile=!!conditions?.mobile,factor=mobile ? options.mobileIntensity : conditions?.tablet ? .75 : 1;
      const desired=()=> (mobile?options.mobileTravel:options.backgroundTravel*factor)*Math.min(1,Math.max(0,intensity));
      const travel=()=>safeBackgroundTravel(section.clientHeight,layer.offsetHeight,desired());
      const chars=Array.from(section.querySelectorAll<HTMLElement>('.character-reveal'));
      const life=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{id:`${section.id}-background`,trigger:section,start:initial?'top top':'top bottom',end:'bottom top',scrub:options.scrub,invalidateOnRefresh:true}});
      life.fromTo(layer,{y:()=>initial?0:-travel()},{y:()=>travel(),duration:1,
        modifiers:initial?{y:(value:string)=>`${Math.min(parseFloat(value),Math.max(0,scrollY-documentTop)+8)}px`}:undefined,
      },0);
      if(initial)life.fromTo(scale,{scale:1},{scale:options.backgroundScale,duration:1},0);
      else{
        life.fromTo(scale,{scale:options.backgroundScale},{scale:1,duration:.5},0)
          .to(scale,{scale:options.backgroundScale,duration:.5},.5);
        if(!editorial){const entrance=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{id:`${section.id}-entrance`,trigger:section,start:'top 90%',end:'top 8%',scrub:options.scrub,invalidateOnRefresh:true}});
        if(enterHeading)entrance.fromTo(enterHeading,{y:options.entranceDistance*factor,x:mobile?18:28,opacity:0},{x:0,y:0,opacity:1,duration:.78},.06);
        if(chars.length)entrance.fromTo(chars,{yPercent:mobile?6:3,xPercent:mobile?4:6,opacity:0,rotateX:0},{xPercent:0,yPercent:0,opacity:1,duration:.9,stagger:.028,transformOrigin:'50% 100%'},.06);
        if(labelEnter)entrance.fromTo(labelEnter,{x:18*factor,opacity:0},{x:0,opacity:1,duration:.44},0);
        if(supportEnter)entrance.fromTo(supportEnter,{x:22*factor,opacity:0},{x:0,opacity:1,duration:.32},.67);}
      }
      if(!editorial){const exit=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{id:`${section.id}-exit`,trigger:section,start:'top top',end:'bottom top',scrub:options.scrub,invalidateOnRefresh:true}});
      if(exitHeading)exit.fromTo(exitHeading,{x:0,y:0,scale:1,opacity:1},{x:factor*(-18),y:-options.exitDistance*factor,scale:.985,opacity:options.typographyOpacity,duration:.8},.2);
      for(const supporting of [labelExit,supportExit,controls])if(supporting)exit.fromTo(supporting,{x:0,y:0,opacity:1},{x:factor*(-12),y:-options.supportTravel*factor,opacity:0,duration:.65},.35);}
    });
    const scheduleRefresh=()=>{if(!disposed){documentTop=section.getBoundingClientRect().top+scrollY;requestScrollRefresh(refreshOwner)}};
    const images=Array.from(section.querySelectorAll('img'));
    images.forEach(image=>image.addEventListener('load',scheduleRefresh));
    void document.fonts.ready.then(scheduleRefresh);
    document.fonts.addEventListener('loadingdone',scheduleRefresh);
    const observer=new ResizeObserver(scheduleRefresh);observer.observe(section);
    scheduleRefresh();
    return()=>{
      disposed=true;cancelScrollRefresh(refreshOwner);
      images.forEach(image=>image.removeEventListener('load',scheduleRefresh));
      document.fonts.removeEventListener('loadingdone',scheduleRefresh);observer.disconnect();media.revert();restore();
    };
  },[sectionRef,ready,reduced,initial,intensity,options,editorial]);
  useEffect(()=>{
    const section=sectionRef.current;
    const layer=section?.querySelector<HTMLElement>('[data-parallax-pointer]');
    if(!section||!layer||!ready||reduced||!fine||paused||!visible)return;
    const x=gsap.quickTo(layer,'x',{duration:.9,ease:'power3.out'}),y=gsap.quickTo(layer,'y',{duration:.9,ease:'power3.out'});
    let box=section.getBoundingClientRect(),frame=0;
    const measure=()=>{box=section.getBoundingClientRect()};
    const move=(event:PointerEvent)=>{
      if(document.hidden||event.pointerType==='touch')return;
      if(frame)cancelAnimationFrame(frame);
      const px=event.clientX,py=event.clientY;
      frame=requestAnimationFrame(()=>{frame=0;measure();const strength=options.pointerIntensity*(innerWidth<1100 ? .65 : 1);x(((px-box.left)/box.width-.5)*strength*2);y(((py-box.top)/box.height-.5)*strength*2)});
    };
    const reset=()=>{if(frame)cancelAnimationFrame(frame);frame=0;x(0);y(0)};
    const hidden=()=>{if(document.hidden)reset()};
    section.addEventListener('pointermove',move);section.addEventListener('pointerleave',reset);document.addEventListener('visibilitychange',hidden);
    return()=>{section.removeEventListener('pointermove',move);section.removeEventListener('pointerleave',reset);document.removeEventListener('visibilitychange',hidden);if(frame)cancelAnimationFrame(frame);x.tween.kill();y.tween.kill();gsap.set(layer,{clearProps:'transform'})};
  },[sectionRef,ready,reduced,fine,paused,visible,options]);
  return visible;
}
