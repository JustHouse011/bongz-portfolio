import {useEffect,useRef,useId} from 'react';
import {ArrowDown} from 'lucide-react';
import gsap from 'gsap';
import {useSmoothScroll} from '../../providers/SmoothScrollProvider';
import {useReducedMotion} from '../../hooks/useReducedMotion';
import {useFinePointer} from '../../hooks/useFinePointer';
import {site} from '../../config/site';
export function ScrollIndicator({active=false,running=true,targetId=site.nextSectionId,label='Scroll to featured project',featured=false}:{active?:boolean;running?:boolean;targetId?:string;label?:string;featured?:boolean}){
  const pathId=useId().replaceAll(':','');
  const {scrollTo}=useSmoothScroll(),ref=useRef<HTMLAnchorElement>(null);
  const reduced=useReducedMotion(),fine=useFinePointer();
  useEffect(()=>{
    const element=ref.current;if(!element||!active||!running||reduced||!fine)return;
    const x=gsap.quickTo(element,'x',{duration:.6,ease:'power3.out'}),y=gsap.quickTo(element,'y',{duration:.6,ease:'power3.out'});
    const move=(event:PointerEvent)=>{const rect=element.getBoundingClientRect(),strength=featured?.055:.18;x((event.clientX-rect.left-rect.width/2)*strength);y((event.clientY-rect.top-rect.height/2)*strength)};
    const reset=()=>{x(0);y(0)};
    element.addEventListener('pointermove',move);element.addEventListener('pointerleave',reset);
    return()=>{element.removeEventListener('pointermove',move);element.removeEventListener('pointerleave',reset);x.tween.kill();y.tween.kill();gsap.set(element,{clearProps:'transform'})};
  },[active,running,reduced,fine,featured]);
  return active?<div className={`scroll-indicator-position${featured?' featured-indicator-position':''}`} data-controls-exit data-running={running}>
    <a ref={ref} className={`scroll-indicator${featured?' featured-scroll':''}`} href={`#${targetId}`} aria-label={label} onClick={event=>{
      event.preventDefault();scrollTo(`#${targetId}`,{onComplete:()=>document.getElementById(targetId)?.querySelector<HTMLElement>('h2')?.focus({preventScroll:true})});
    }}>{featured&&<svg className="featured-orbit" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><defs><path id={pathId} d="M60 14a46 46 0 1 1 0 92a46 46 0 1 1 0-92"/></defs><text><textPath href={`#${pathId}`} textLength="282" lengthAdjust="spacing">FEATURED PROJECTS · FEATURED PROJECTS ·</textPath></text></svg>}<span className="scroll-indicator-bounce"><span className="scroll-indicator-ring"><span className="scroll-indicator-pulse" aria-hidden="true"/><ArrowDown className="scroll-arrow" size={20} aria-hidden="true"/></span></span></a>
  </div>:null;
}
