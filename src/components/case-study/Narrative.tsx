import {useId} from 'react';
import type {Evidence,InternalReview,NarrativeBlock,TextBlock} from '../../case-studies/types';
import {EvidenceView} from './EvidenceView';

function Text({block,internal}:{block:TextBlock;internal?:InternalReview}){
 return <>{block.lead&&<strong>{block.lead}</strong>}{block.lead&&' '}{block.text}{internal&&block.confirm?.map(id=><span key={id} className="case-tag" title={internal.confirm[id]}>Confirm {id}</span>)}</>;
}
function Table({head,rows}:{head:string[];rows:string[][]}){
 const id=useId();
 return <div className="case-table" role="region" aria-labelledby={id} tabIndex={0}><table><thead><tr>{head.map((cell,i)=><th key={i} scope="col" id={i===0?id:undefined}>{cell||<span className="case-hidden">Part of the screen</span>}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.join()}>{row.map((cell,i)=>i===0?<th key={i} scope="row">{cell}</th>:<td key={i} data-label={head[i]}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
type Part=Exclude<NarrativeBlock,{kind:'break'}>;
/** Renders approved narrative blocks in order, with evidence directly after the text it supports. */
export function Narrative({blocks,level,internal,visuals}:{blocks:NarrativeBlock[];level:3|4;internal?:InternalReview;visuals?:Record<string,Evidence>}){
 const Heading=`h${level}` as 'h3'|'h4',Label=`h${level+1}` as 'h4'|'h5',groups:{key:string;blocks:Part[]}[]=[{key:'',blocks:[]}];
 for(const block of blocks){
  if(block.kind==='break'){groups.push({key:'',blocks:[]});continue}
  if(block.kind==='h3')groups.push({key:block.text,blocks:[]});
  groups.at(-1)!.blocks.push(block);
 }
 // A subheading with one paragraph and no evidence reads as a row, not as a section of its own.
 return <>{groups.filter(group=>group.blocks.length).map((group,n)=><div className="case-group" key={n} data-brief={group.key!==''&&group.blocks.length===2&&!visuals?.[group.key]||undefined}>
  <div className="case-prose">{group.blocks.map((block,i)=>block.kind==='h3'?<Heading key={i}>{block.text}</Heading>:block.kind==='h4'?<Label key={i}>{block.text}</Label>:block.kind==='question'?<div key={i} className="case-question"><p>{block.lead}</p><p>{block.text}</p></div>:block.kind==='p'?<p key={i}><Text block={block} internal={internal}/></p>:block.kind==='table'?<Table key={i} {...block}/>:block.kind==='list'?<ul key={i}>{block.items.map(item=><li key={item.text}><Text block={item} internal={internal}/></li>)}</ul>:<ol key={i}>{block.items.map(item=><li key={item.text}><Text block={item} internal={internal}/></li>)}</ol>)}</div>
  {visuals?.[group.key]&&<EvidenceView evidence={visuals[group.key]} internal={internal}/>}
 </div>)}{visuals?.end&&<EvidenceView evidence={visuals.end} internal={internal}/>}</>;
}
