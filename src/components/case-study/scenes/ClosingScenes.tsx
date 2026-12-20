import {useRef,type CSSProperties} from 'react';
import type {NarrativeBlock,SceneOf} from '../../../case-studies/types';
import {useSeen} from './sceneHooks';
/** What exists beside what does not, at the same size. */
export function LedgerScene({scene}:{scene:SceneOf<'ledger'>}){
 const ref=useRef<HTMLElement>(null),seen=useSeen(ref);
 return <figure ref={ref} className="case-scene case-ledger" data-seen={seen}>{scene.items.map(item=><p key={item.label} data-missing={!!item.missing}><span>{item.label}</span><strong>{item.value}</strong>{item.text}</p>)}</figure>;
}
/** The approved closing paragraphs as an ordered plan. Everything stops for the last line. */
export function PlanScene({blocks,measures}:{blocks:NarrativeBlock[];measures:{label:string;items:string[]}}){
 const ref=useRef<HTMLDivElement>(null),seen=useSeen(ref),text=blocks.flatMap(b=>b.kind==='p'?[b]:[]),steps=text.filter(b=>b.lead),rest=text.filter(b=>!b.lead);
 return <div ref={ref} className="case-scene case-plan" data-seen={seen} style={{'--count':steps.length} as CSSProperties}>
  <ol>{steps.map((step,i)=><li key={step.lead} style={{'--i':i} as CSSProperties}><p><strong>{step.lead}</strong> {step.text}</p>{measures.items[i]&&<details><summary>{measures.label}</summary><p>{measures.items[i]}</p></details>}</li>)}</ol>
  {rest.map(block=><p key={block.text} className="case-plan-end">{block.text}</p>)}
 </div>;
}
