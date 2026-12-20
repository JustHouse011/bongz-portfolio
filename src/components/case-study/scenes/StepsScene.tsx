import {useRef,useState,type CSSProperties} from 'react';
import {ArrowLeft,ArrowRight} from 'lucide-react';
import type {SceneOf} from '../../../case-studies/types';
import {place} from './sceneLayout';
import {useReducedMotion} from '../../../hooks/useReducedMotion';
import {useAutoplay,useSeen} from './sceneHooks';
/** A long form split into screens, with one answer carried from the screen that asks to the screen that uses it. */
export function StepsScene({scene}:{scene:SceneOf<'steps'>}){
 const ref=useRef<HTMLElement>(null),track=useRef<HTMLDivElement>(null),seen=useSeen(ref),reduced=useReducedMotion(),[index,setIndex]=useState(0),aim=useRef<number|null>(null),settle=useRef(0);
 const last=scene.cards.length-1,{from,to}=scene.carry;
 // One card at a time is centred; when several fit, the buttons share out the whole distance.
 const stops=()=>{const element=track.current!,room=element.scrollWidth-element.clientWidth,cards=[...element.querySelectorAll<HTMLElement>('[data-active]')];return cards.map((c,i)=>c.offsetWidth*1.6>element.clientWidth?Math.max(0,Math.min(room,c.offsetLeft-(element.clientWidth-c.offsetWidth)/2)):room*i/last)};
 const go=(next:number)=>{const element=track.current!;aim.current=next;clearTimeout(settle.current);settle.current=window.setTimeout(()=>{aim.current=null},900);setIndex(next);element.scrollTo({left:stops()[next],behavior:reduced?'auto':'smooth'})};
 const take=useAutoplay(seen&&!reduced,[[1900,from],[1300,from+1],[1000,from+2],[1000,to]],go);
 const scrolled=()=>{if(aim.current!==null)return;const left=track.current!.scrollLeft,away=stops().map(stop=>Math.abs(stop-left));setIndex(away.indexOf(Math.min(...away)))};
 return <figure ref={ref} className="case-scene case-steps" data-seen={seen} onPointerDown={take} onKeyDown={take} onWheel={event=>{if(Math.abs(event.deltaX)>Math.abs(event.deltaY))take()}}>
  <div className="case-steps-track" ref={track} onScroll={scrolled} tabIndex={0} role="region" aria-label={scene.label}>
   <ol style={{'--from':from,'--to':to,'--at':Math.max(from,Math.min(to,index))} as CSSProperties} data-carrying={index>=from} data-arrived={index>=to}>
    <li className="case-steps-long" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i}/>)}<span>{scene.alternative}</span></li>
    {scene.cards.map((card,i)=><li key={card.src} data-active={i===index} style={{'--i':i} as CSSProperties}>
     <div className="case-steps-card"><img src={card.src} alt={card.alt} width={card.width} height={card.height} loading="lazy" decoding="async"/>{card.field&&<b data-on={index>=i} style={place(card.field,card.width,card.height)}>{i===from?scene.carry.entered:scene.carry.used}</b>}</div>
     <p>{card.caption}</p>
    </li>)}
    <li className="case-steps-rail" aria-hidden="true"><i/><em>{index>=to?scene.carry.used:scene.carry.entered}</em></li>
   </ol>
  </div>
  <div className="case-steps-buttons"><button type="button" aria-label="Previous screen" disabled={index===0} onClick={()=>go(index-1)}><ArrowLeft size={18} aria-hidden="true"/></button><button type="button" aria-label="Next screen" disabled={index===last} onClick={()=>go(index+1)}><ArrowRight size={18} aria-hidden="true"/></button><p aria-live="polite">{index+1} of {last+1}: {scene.cards[index].caption}</p></div>
  <figcaption>{scene.caption}</figcaption>
 </figure>;
}
