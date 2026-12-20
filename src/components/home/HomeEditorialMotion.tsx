import {useEffect,type RefObject} from 'react';
import {useReducedMotion} from '../../hooks/useReducedMotion';
import {subscribeHomeFrame} from './HomeFrameScheduler';
import {homePolish,editorialEase,editorialState,editorialClamp} from '../../config/homePolish';
import '../../styles/home-editorial.css';
export function HomeEditorialMotion({root,ready,paused}:{root:RefObject<HTMLElement|null>;ready:boolean;paused:boolean}){
 const reduced=useReducedMotion();
 useEffect(()=>{const element=root.current;if(!element||!ready||reduced)return;
  let dirty=true,lastScroll=NaN,height=innerHeight,mobile=innerWidth<=600;
  const chapters=[...element.querySelectorAll<HTMLElement>(':scope>section')].map((section,index)=>({section,index,heading:section.querySelector<HTMLElement>('.animated-heading')!,anchor:section.querySelector<HTMLElement>('[data-heading-exit]')!,groups:[] as HTMLElement[],groupSlots:[] as HTMLElement[][],slots:[...section.querySelectorAll<HTMLElement>('.character-slot')],support:[...section.querySelectorAll<HTMLElement>('[data-support-enter],[data-label-enter]')],outSupport:[...section.querySelectorAll<HTMLElement>('[data-support-exit],[data-label-exit],[data-controls-exit]')],lineHeight:0,lastKey:''}));
  const metrics={frames:0,writes:0,layouts:0,chapters:chapters.length};if(import.meta.env.DEV)Object.assign(element,{__editorialMetrics:metrics});
  const layout=()=>{height=innerHeight;mobile=innerWidth<=600;for(const c of chapters){const lines=[...c.heading.querySelectorAll<HTMLElement>('.heading-line-content')];c.groups=c.index===0&&!mobile?[...c.heading.querySelectorAll<HTMLElement>('.character-editorial')]:mobile||lines.length>1?lines:[...c.heading.querySelectorAll<HTMLElement>('.heading-word')];c.groupSlots=c.groups.map(g=>c.slots.filter(s=>g.contains(s)||s.contains(g)));c.lineHeight=parseFloat(getComputedStyle(c.heading).lineHeight);for(const old of c.heading.querySelectorAll<HTMLElement>('.character-editorial,.heading-line-content,.heading-word')){old.style.removeProperty('transform');old.style.removeProperty('opacity')}c.slots.forEach(s=>{delete s.dataset.editorialY;delete s.dataset.editorialParentY});c.lastKey=''}dirty=false;metrics.layouts++;lastScroll=NaN};
  const refresh=()=>{dirty=true};
  const tick=()=>{if(paused||document.hidden||document.documentElement.dataset.creativeEngine==='active')return;if(dirty)layout();const y=scrollY;if(y===lastScroll)return;lastScroll=y;metrics.frames++;
   for(const c of chapters){const local=y/height-c.index,previous=c.index?editorialClamp((local+1-.12)/.78):1,outgoing=c.index<chapters.length-1?editorialClamp((local-.12)/.78):0;
    const enter=c.index?previous:1;const fullyBefore=c.index>0&&local<-1;
    const hold=c.index===0?Math.min(y,height*.65):0,key=`${enter.toFixed(5)}:${outgoing.toFixed(5)}:${hold}`;if(key===c.lastKey)continue;c.lastKey=key;c.anchor.style.transform=`translate3d(0,${hold}px,0)`;
    c.groups.forEach((group,i)=>{const state=editorialState(outgoing,i,c.groups.length,mobile),arrival=c.index?editorialState(enter,i,c.groups.length,mobile).entrance:1;const distance=c.lineHeight*(mobile?1.02:homePolish.exitTravel),shift=(1-arrival)*distance+state.outgoing*distance;group.style.transform=`translate3d(0,${shift}px,0)`;group.style.opacity=String((fullyBefore?0:arrival)*(1-state.outgoing));group.style.willChange=shift>0&&arrival>0&&state.outgoing<1?'transform,opacity':'auto';for(const slot of c.groupSlots[i]){slot.dataset.editorialY=String(shift);slot.dataset.editorialParentY=String(group.contains(slot)?shift:0);}metrics.writes+=2});
    const supportIn=c.index?editorialEase(homePolish.supportStart,homePolish.supportEnd,enter):1,supportOut=1-editorialEase(.12,.52,outgoing);
    for(const support of c.support){support.style.transform=`translate3d(0,${(1-supportIn)*(mobile?8:14)}px,0)`;support.style.opacity=String(supportIn)}
    for(const support of c.outSupport){support.style.transform=`translate3d(0,${(c.index===0&&!support.hasAttribute('data-controls-exit')?hold:0)+(1-supportOut)*12}px,0)`;support.style.opacity=String(supportOut)}
    c.section.dataset.editorialState=fullyBefore?'before':outgoing>=.55?'exited':enter>=.99&&outgoing===0?'settled':'handover';
   }
  };
  const stop=subscribeHomeFrame(tick,20);window.addEventListener('resize',refresh);document.fonts.addEventListener('loadingdone',refresh);void document.fonts.ready.then(refresh);
  return()=>{stop();window.removeEventListener('resize',refresh);document.fonts.removeEventListener('loadingdone',refresh);for(const c of chapters){for(const group of [...c.groups,c.anchor,...c.support,...c.outSupport]){group.style.removeProperty('transform');group.style.removeProperty('opacity');group.style.removeProperty('will-change')}c.slots.forEach(s=>{delete s.dataset.editorialY;delete s.dataset.editorialParentY});delete c.section.dataset.editorialState}};
 },[root,ready,paused,reduced]);
 return null;
}
