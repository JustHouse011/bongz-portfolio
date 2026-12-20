import {Suspense} from 'react';
import type {Evidence,InternalReview} from '../../case-studies/types';
import {PathsScene} from './scenes/PathsScene';
import {FlowScene} from './scenes/FlowScene';
import {CreditScene} from './scenes/CreditScene';
import {StepsScene} from './scenes/StepsScene';
import {FactsScene} from './scenes/FactsScene';
import {FrameScene} from './scenes/FrameScene';
import {TrackScene} from './scenes/TrackScene';
import {ReachScene} from './scenes/ReachScene';
import {EffortScene} from './scenes/EffortScene';
import {RoutesScene} from './scenes/RoutesScene';
import {LedgerScene} from './scenes/ClosingScenes';

export function EvidenceView({evidence,internal}:{evidence:Evidence;internal?:InternalReview}){
 switch(evidence.type){
  case 'stills':return <div className="case-stills" data-count={evidence.items.length}>{evidence.items.map(item=><figure key={item.src}><img src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async"/><figcaption>{item.caption}</figcaption></figure>)}</div>;
  case 'paths':return <PathsScene scene={evidence}/>;
  case 'flow':return <FlowScene scene={evidence}/>;
  case 'credit':return <CreditScene scene={evidence} internal={internal}/>;
  case 'steps':return <StepsScene scene={evidence}/>;
  case 'facts':return <FactsScene scene={evidence}/>;
  case 'frame':return <FrameScene scene={evidence}/>;
  case 'track':return <TrackScene scene={evidence}/>;
  case 'reach':return <ReachScene scene={evidence}/>;
  case 'effort':return <EffortScene scene={evidence}/>;
  case 'routes':return <RoutesScene scene={evidence}/>;
  case 'ledger':return <LedgerScene scene={evidence}/>;
  case 'project':return <Suspense fallback={null}><evidence.Scene/></Suspense>;
 }
}
