import {useRef,useState,type CSSProperties} from 'react';
import type {SceneOf} from '../../../case-studies/types';
import {useReducedMotion} from '../../../hooks/useReducedMotion';
import {useAutoplay,useSeen} from './sceneHooks';
/** A check that passed and a screen that failed. On a phone the visitor's own screen edge does the cutting. */
export function ReachScene({scene}:{scene:SceneOf<'reach'>}){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref),reduced=useReducedMotion(),[view,setView]=useState(0),{row}=scene,stage=scene.views[view];
 const take=useAutoplay(seen&&!reduced,[[2900,1],[3600,2]],setView);
 const pills=(live:boolean)=>row.items.map((item,i)=><span key={item.label} data-out={row.left+item.x>row.edge} style={{'--cut':Math.max(0,row.left+item.x+item.w-row.edge),'--x':item.x,'--w':item.w,'--i':i,backgroundImage:`url(${row.src})`} as CSSProperties}>{live&&<em className="case-hidden">{item.label}</em>}</span>);
 return <figure ref={ref} className="case-scene case-reach" data-seen={seen} data-view={view} onPointerDown={take}>
  <div className="case-controls"><fieldset><legend>View</legend>{scene.views.map((item,i)=><button key={item.label} type="button" aria-pressed={i===view} onClick={()=>{take();setView(i)}}>{item.label}</button>)}</fieldset></div>
  <div className="case-reach-stage">
   <div className="case-reach-phone" style={{'--left':row.left,'--top':row.top,'--strip':row.width,'--strip-h':row.height} as CSSProperties}>
    <div className="case-reach-screen"><img src={scene.screen.src} alt={scene.screen.alt} width={scene.screen.width} height={scene.screen.height} loading="lazy" decoding="async"/><i/>{view===2&&<div className="case-reach-row" tabIndex={0} role="region" aria-label={scene.swipe}><div>{pills(true)}</div></div>}</div>
    {view!==2&&<div className="case-reach-all" aria-hidden="true">{pills(false)}</div>}
   </div>
   <div className="case-reach-answer" aria-live="polite"><p>{stage.question}</p><strong data-bad={view===1}>{stage.answer}</strong><p>{stage.text}</p></div>
  </div>
  <figcaption>{scene.caption}</figcaption>
 </figure>;
}
