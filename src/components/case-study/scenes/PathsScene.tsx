import {useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import type {SceneOf} from '../../../case-studies/types';
import {phone,useSeen} from './sceneHooks';
/** Two journeys at one scale. Both start together; the longer one makes the visitor wait. */
export function PathsScene({scene}:{scene:SceneOf<'paths'>}){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref),[chosen,setChosen]=useState(scene.start);
 const most=Math.max(...scene.items.map(item=>item.steps.length)),item=scene.items[chosen.item],step=item.steps[chosen.step];
 const pick=(index:number,count:number)=>(event:PointerEvent<HTMLDivElement>)=>{
  if(event.type==='pointermove'&&event.pointerType!=='mouse')return;
  const box=event.currentTarget.getBoundingClientRect(),at=matchMedia(phone).matches?(event.clientY-box.top)/box.height:(event.clientX-box.left)/box.width;
  const next=Math.max(0,Math.min(count-1,Math.round(at*count-.5)));if(chosen.item!==index||chosen.step!==next)setChosen({item:index,step:next});
 };
 return <figure ref={ref} className="case-scene case-paths" data-seen={seen}>
  <div className="case-path-lines">{scene.items.map((path,i)=><div key={path.label} className="case-path" style={{'--steps':path.steps.length,'--most':most} as CSSProperties}>
   <p>{path.label} <span>{path.steps.length} {scene.unit}</span></p>
   <div className="case-path-line" onPointerMove={pick(i,path.steps.length)} onPointerDown={pick(i,path.steps.length)}>
    <i aria-hidden="true">{path.steps.map((_,at)=><b key={at} data-on={chosen.item===i&&chosen.step===at} style={{'--i':at} as CSSProperties}/>)}</i>
    <input type="range" min={1} max={path.steps.length} value={chosen.item===i?chosen.step+1:1} aria-label={`${path.label}: screens in order`} aria-valuetext={`${chosen.item===i?chosen.step+1:1}: ${path.steps[chosen.item===i?chosen.step:0].name}`} onFocus={()=>{if(chosen.item!==i)setChosen({item:i,step:0})}} onChange={event=>setChosen({item:i,step:Number(event.target.value)-1})}/>
   </div>
  </div>)}</div>
  <div className="case-path-screen">
   {step.src?<img src={step.src} alt={`Screen: ${step.name}`} width={320} height={430} loading="lazy" decoding="async"/>:<div className="case-path-empty">{scene.missing}</div>}
   <p><strong>{step.name}</strong><span>{item.label}, {chosen.step+1} of {item.steps.length}</span></p>
  </div>
  <figcaption>{scene.caption}</figcaption>
 </figure>;
}
