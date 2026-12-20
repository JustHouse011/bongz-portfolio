import {useRef,type CSSProperties} from 'react';
import type {SceneOf} from '../../../case-studies/types';
import {useSeen} from './sceneHooks';
/** One idea: some things pass through the interface to the customer, the rest stop inside it. */
export function FlowScene({scene}:{scene:SceneOf<'flow'>}){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref);
 const rays=(side:string,count:number)=><div className="case-rays" data-side={side} aria-hidden="true">{Array.from({length:count},(_,i)=><i key={i} style={{'--i':i} as CSSProperties}/>)}</div>;
 return <figure ref={ref} className="case-scene case-flow" data-seen={seen}>
  {([['through',scene.through],['absorbed',scene.absorbed]] as const).map(([kind,group])=><div key={kind} className="case-flow-group" data-kind={kind}>
   <ul>{group.items.map(text=><li key={text}>{text}</li>)}</ul>{rays('in',group.items.length)}{kind==='through'&&rays('out',group.items.length)}<p>{group.result}</p>
  </div>)}
  <div className="case-flow-gate"><span>{scene.gate}</span></div>
 </figure>;
}
