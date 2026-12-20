import type {InternalReview,NarrativeChapter} from '../../case-studies/types';
import {Narrative} from './Narrative';
/** The optional detail behind one chapter. Native details keep it searchable and keyboard friendly. */
export function DeepDive({detail,open,onToggle,internal}:{detail:NonNullable<NarrativeChapter['detail']>;open:boolean;onToggle:(open:boolean)=>void;internal?:InternalReview}){
 return <details className="case-deep" open={open} onToggle={event=>onToggle(event.currentTarget.open)}>
  <summary><h3>{detail.title}</h3></summary>
  <div className="case-deep-body"><Narrative blocks={detail.blocks} level={4} internal={internal}/></div>
 </details>;
}
