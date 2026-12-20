import {useRef} from 'react';
import type {InternalReview,SceneOf} from '../../../case-studies/types';
import {useSeen} from './sceneHooks';
/** Where the work came from and which part is claimed. Meant to be read, so it only fades in. */
export function CreditScene({scene,internal}:{scene:SceneOf<'credit'>;internal?:InternalReview}){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref);
 return <figure ref={ref} className="case-scene case-credit" data-seen={seen}>{scene.items.map(item=><div key={item.title} data-claimed={!!item.claim}>
  <p className="case-credit-box"><strong>{item.title}</strong><span>{item.text}</span></p>
  {item.claim&&<p className="case-credit-claim"><strong>{item.claim.title}</strong><span>{item.claim.text}{internal&&item.claim.confirm&&<span className="case-tag" title={internal.confirm[item.claim.confirm]}>Confirm {item.claim.confirm}</span>}</span>{item.claim.note&&<small>{item.claim.note}</small>}</p>}
 </div>)}</figure>;
}
