import {useEffect,useState} from 'react';
import {useChapterJump} from './useChapterJump';
import type {CaseStudySection} from '../../case-studies/types';
/** A sticky list beside the text on wide screens; a compact disclosure at the bottom edge on narrow ones. */
export function ChapterNav({sections}:{sections:CaseStudySection[]}){
 const [active,setActive]=useState(0),[open,setOpen]=useState(false),[reading,setReading]=useState(false),jump=useChapterJump();
 useEffect(()=>{
  const nodes=sections.map(s=>document.getElementById(s.id)!);
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)setActive(nodes.indexOf(entry.target as HTMLElement))},{rootMargin:'-35% 0px -64% 0px'});
  // Shown once the chapters fill the screen, however the reader got there (a link, a reload, or reduced motion).
  const body=new IntersectionObserver(([entry])=>setReading(entry.isIntersecting),{rootMargin:'0px 0px -50% 0px'});body.observe(nodes[0].parentElement!);
  nodes.forEach(node=>observer.observe(node));return()=>{observer.disconnect();body.disconnect()};
 },[sections]);
 const go=(event:React.MouseEvent,id:string)=>{event.preventDefault();setOpen(false);jump(id,()=>document.getElementById(`${id}-title`)?.focus({preventScroll:true}))};
 return <nav className="case-nav" aria-label="Case study sections" data-open={open} data-reading={reading||undefined} onKeyDown={event=>{if(event.key==='Escape')setOpen(false)}}>
  <button type="button" className="case-nav-toggle" aria-expanded={open} aria-controls="case-nav-list" onClick={()=>setOpen(!open)}><span>{active+1} / {sections.length}</span>{sections[active].nav}</button>
  <ol id="case-nav-list">{sections.map((s,i)=><li key={s.id}><a href={`#${s.id}`} aria-current={i===active?'location':undefined} onClick={event=>go(event,s.id)}>{s.nav}</a></li>)}</ol>
 </nav>;
}
