import {useRef,useState,type CSSProperties} from 'react';
import type {SceneOf} from '../../../case-studies/types';
import {useReducedMotion} from '../../../hooks/useReducedMotion';
import {useAutoplay,useSceneProgress,useSeen} from './sceneHooks';
/** Pulls one screen apart into the frame that stays and the content that changes. */
export function FrameScene({scene}:{scene:SceneOf<'frame'>}){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref),reduced=useReducedMotion(),[active,setActive]=useState(0),count=scene.services.length;
 useSceneProgress(ref,reduced);const take=useAutoplay(seen&&!reduced,[[2600,1],[1900,2]],setActive);
 return <figure ref={ref} className="case-scene case-frame" data-seen={seen}>
  <div className="case-controls"><fieldset><legend>Service</legend>{scene.services.map((service,i)=><button key={service.label} type="button" aria-pressed={i===active} onClick={()=>{take();setActive(i)}}>{service.label}</button>)}</fieldset></div>
  <div className="case-frame-stage"><div className="case-frame-turn">
   <div className="case-frame-fixed"><img src={scene.services[active].src} alt={scene.frameAlt} width={1440} height={900} loading="lazy" decoding="async"/></div>
   {scene.services.map((service,i)=>{const depth=(i-active+count)%count;return <div key={service.label} className="case-frame-content" data-depth={depth} style={{'--d':depth,zIndex:count-depth} as CSSProperties}><img src={service.src} alt={depth===0?`${service.label} inside the shared frame`:''} width={1440} height={900} loading="lazy" decoding="async"/></div>})}
  </div></div>
  <div className="case-frame-notes"><p>{scene.fixed}</p><p>{scene.changing}</p><p><strong>{scene.count.value}</strong> {scene.count.label}</p></div>
 </figure>;
}
