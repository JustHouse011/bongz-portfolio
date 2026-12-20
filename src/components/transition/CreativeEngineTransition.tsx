import { forwardRef, useImperativeHandle, useRef, useState, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { TransitionCodePanels } from './TransitionCodePanels';
import { TransitionWireframes } from './TransitionWireframes';
import { TransitionSlogan } from './TransitionSlogan';
import { typographyReveal } from '../../config/typography';
import '../../styles/creative-engine.css';

export interface CreativeEngineTransitionOptions {
  title: string;
  duration: number;
  onNavigate?: () => void | Promise<void>;
  onComplete: () => void;
}

export interface CreativeEngineTransitionHandle {
  cancel: () => void;
  run: (options: CreativeEngineTransitionOptions) => void;
}

export const CreativeEngineTransition = forwardRef<CreativeEngineTransitionHandle>(function CreativeEngineTransition(_, ref) {
  const root = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(false);
  const running = useRef(false);
  const revealRef=useRef<gsap.core.Timeline|null>(null),runId=useRef(0);
  const timelineRef=useRef<gsap.core.Timeline|null>(null),frames=useRef<number[]>([]);
  const cancel=useCallback(()=>{runId.current++;revealRef.current?.kill();revealRef.current=null;frames.current.forEach(cancelAnimationFrame);frames.current=[];timelineRef.current?.kill();timelineRef.current=null;running.current=false;setActive(false);gsap.set(document.querySelectorAll('main'),{clearProps:'transform,opacity,filter'});},[]);
  useEffect(()=>()=>{frames.current.forEach(cancelAnimationFrame);timelineRef.current?.kill();revealRef.current?.kill()},[]);

  useImperativeHandle(ref, () => ({
    cancel,
    run: (options) => {
      if (running.current) return;
      const id=++runId.current;
      running.current = true;
      setActive(true);
      if (titleRef.current) titleRef.current.textContent = options.title;

      frames.current.push(requestAnimationFrame(() => {frames.current.push(requestAnimationFrame(() => {
        const element = root.current;
        if (!element) {running.current=false;options.onComplete();return;}
        const duration = reduced ? Math.min(options.duration, .38) : options.duration;
        const content = document.querySelector<HTMLElement>('main');
        const grid = element.querySelector<HTMLElement>('.engine-grid');
        const code = element.querySelector<HTMLElement>('.engine-code-stage');
        const panels = element.querySelectorAll<HTMLElement>('.engine-code-panel');
        const wire = element.querySelector<HTMLElement>('.engine-wire-stage');
        const wireStrokes = element.querySelectorAll<SVGGeometryElement>('.engine-wireframe path, .engine-wireframe rect, .engine-wireframe circle');
        const slogan = element.querySelector<HTMLElement>('.engine-slogan');
        const label = element.querySelector<HTMLElement>('.engine-destination');
        const line1 = element.querySelectorAll<HTMLElement>('.engine-slogan-line-1 .engine-slogan-content');
        const line2 = element.querySelectorAll<HTMLElement>('.engine-slogan-line-2 .engine-slogan-word');
        const line3 = element.querySelectorAll<HTMLElement>('.engine-slogan-line-3 .engine-slogan-char');
        const glyphs = [...line1, ...line2, ...line3];
        // Reset before any timeline is built, so from() tweens never inherit a cancelled run's state.
        gsap.set(glyphs, { clearProps: 'transform,opacity' });
        const mask = element.querySelector<HTMLElement>('.engine-reveal-mask');

        if (reduced) {
          const timeline = timelineRef.current = gsap.timeline({ onComplete: () => {
            setActive(false); running.current = false; timelineRef.current=null;frames.current=[];options.onComplete();
          } });
          // Reduced motion: the completed slogan appears still, with a short fade only.
          timeline.set(element, { display: 'block', visibility: 'visible', opacity: 1, pointerEvents: 'auto' })
            .set(grid, { opacity: 1 })
            .fromTo([slogan, label], { opacity: 0 }, { opacity: 1, duration: .1 }, 0)
            .fromTo(mask, { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: .18, ease: 'power2.out' }, 0)
            .addPause(.12, () => {
              void Promise.resolve().then(() => options.onNavigate?.()).catch(() => undefined).finally(() => {if(id===runId.current&&running.current)timeline.resume()});
            })
            .to(slogan, { opacity: 0, duration: .12 }, .22)
            .to(mask, { scaleX: 0, transformOrigin: 'right', duration: .12 }, .26)
            .set(element, { opacity: 0, pointerEvents: 'none' });
          return;
        }

        const timeline = timelineRef.current = gsap.timeline();
        let destinationReady:Promise<unknown>=Promise.resolve();
        const revealDestination=()=>{
          if(id!==runId.current||!running.current)return;
          const entrance=revealRef.current=gsap.timeline({onComplete:()=>{
            if(id!==runId.current)return;
            gsap.set([content,grid,code,...panels,wire,...wireStrokes,slogan,label,...glyphs,mask],{clearProps:'transform,filter,opacity,clipPath,strokeDasharray,strokeDashoffset'});
            setActive(false);running.current=false;timelineRef.current=null;revealRef.current=null;frames.current=[];options.onComplete();
          }});
          entrance.set(mask,{opacity:1,transformOrigin:'left'})
            .fromTo(mask,{scaleX:0},{scaleX:1,duration:duration*.16,ease:'power4.inOut'},0)
            .to(content,{scale:1,y:0,opacity:1,rotateX:0,duration:duration*.18,ease:'power3.out'},duration*.04)
            .to(element,{opacity:0,duration:duration*.18,ease:'power2.in'},duration*.04)
            .set(element,{pointerEvents:'none'});
        };
        const wireLengths = Array.from(wireStrokes, stroke => stroke.getTotalLength());
        gsap.set(wireStrokes, {
          strokeDasharray: index => wireLengths[index],
          strokeDashoffset: index => wireLengths[index],
        });

        // Phase 9.2: the brand slogan is the principal composition. Code panels and the
        // wireframe remain as a brief, dimmed prelude. Hand-off and reveal timing are unchanged,
        // so a slow destination holds the completed slogan rather than restarting it.
        const tilt = matchMedia('(max-width: 600px)').matches ? 0 : typographyReveal.tilt;
        timeline.set(element, { display: 'block', visibility: 'visible', opacity: 1, pointerEvents: 'auto' })
          .set([grid, slogan, label], { opacity: 0 })
          .set([code, wire, mask], { clearProps: 'transform,opacity,clipPath' })
          .addLabel('deconstruct', 0)
          .addLabel('code', duration * .04)
          .addLabel('wireframe', duration * .14)
          .addLabel('slogan', duration * .16)
          .addLabel('handoff', duration * .64)
          .addLabel('reveal', duration * .78)
          .to(content, { scale: .982, y: 9, opacity: .84, perspective: 1200, rotateX: 1, duration: duration * .18, ease: 'power3.inOut' }, 'deconstruct')
          .to(grid, { opacity: 1, duration: duration * .14, ease: 'power2.out' }, 'deconstruct')
          .to(grid, { opacity: .35, duration: duration * .2, ease: 'power2.inOut' }, duration * .2)
          .to(code, { opacity: 1, duration: duration * .1, ease: 'sine.out' }, 'code')
          .fromTo(panels, { opacity: 0, y: 54, rotateX: -7, rotateY: -4, scale: .92 }, { opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1, duration: duration * .2, stagger: .05, ease: 'power4.out' }, 'code')
          .to(panels, { opacity: 0, y: -30, scale: 1.04, duration: duration * .12, ease: 'power3.in' }, duration * .17)
          .fromTo(wire, { opacity: 0, scale: .82, rotateY: 7, clipPath: 'inset(18% 18% 18% 18%)' }, { opacity: 1, scale: 1, rotateY: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: duration * .24, ease: 'power4.inOut' }, 'wireframe')
          .to(wireStrokes, { strokeDashoffset: 0, duration: duration * .24, stagger: .006, ease: 'power2.out' }, duration * .18)
          .to(wire, { opacity: .1, scale: 1.06, duration: duration * .22, ease: 'power2.inOut' }, duration * .26)
          .set(slogan, { opacity: 1 }, 'slogan')
          .fromTo(label, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: duration * .14, ease: 'power3.out' }, 'slogan')
          .from(line1, { yPercent: typographyReveal.yPercent, duration: duration * .26, stagger: .06, ease: typographyReveal.ease }, duration * .18)
          .from(line2, { yPercent: typographyReveal.yPercent, opacity: 0, duration: duration * .22, stagger: .045, ease: typographyReveal.ease }, duration * .26)
          .from(line3, { yPercent: typographyReveal.yPercent, opacity: 0, rotateX: tilt, transformOrigin: typographyReveal.transformOrigin, duration: duration * .22, stagger: .014, ease: typographyReveal.ease }, duration * .34)
          .call(() => {destinationReady=Promise.resolve().then(()=>options.onNavigate?.()).catch(()=>undefined)}, [], 'handoff')
          .call(()=>{void destinationReady.finally(revealDestination)},[],'reveal');
      }));}));
    },
  }), [reduced,cancel]);

  return <div ref={root} className="creative-engine-transition" data-active={active} aria-hidden="true">
    <div className="engine-grid" style={active ? { display: 'block' } : undefined} />
    <TransitionCodePanels active={active} />
    <TransitionWireframes active={active} />
    <TransitionSlogan labelRef={titleRef} />
    <div className="engine-reveal-mask" />
  </div>;
});
