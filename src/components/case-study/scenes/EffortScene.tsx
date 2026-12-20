import {useCallback,useEffect,useMemo,useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import gsap from 'gsap';
import type {SceneOf} from '../../../case-studies/types';
import {useReducedMotion} from '../../../hooks/useReducedMotion';
import {useSeen} from './sceneHooks';
import {journeyCurve} from './journeyLayout';
/** Journeys as curves: how much every screen asks for. All of them start together and move at the same pace. */
export function EffortScene({scene}:{scene:SceneOf<'effort'>}){
 const ref=useRef<HTMLElement>(null),plot=useRef<HTMLDivElement>(null),play=useRef({t:0}),taken=useRef(false),seen=useSeen(ref),reduced=useReducedMotion();
 const {series,top}=scene,count=Math.max(...series.map(s=>s.steps.length)),[at,setAt]=useState(0);
 const curves=useMemo(()=>series.map(s=>journeyCurve(s.steps.map(step=>step.asks))),[series]);
 const x=(t:number)=>(t+.5)/count*100,y=(v:number)=>100-v/top*100;
 const lines=useMemo(()=>series.map((s,i)=>{const last=s.steps.length-1,n=last*10;return Array.from({length:n+1},(_,k)=>`${((k/10+.5)/count*100).toFixed(2)} ${(100-curves[i](k/10)/top*100).toFixed(2)}`).join('L')}),[series,curves,count,top]);
 /** `t` is where the marker stands; `reveal` is how much of every line has been drawn. */
 const draw=useCallback((t:number,reveal:number)=>{
  const box=plot.current!;box.style.setProperty('--at',`${(t+.5)/count*100}%`);box.style.setProperty('--reveal',`${100-(reveal+.5)/count*100}%`);
  box.querySelectorAll<HTMLElement>('.case-effort-head').forEach((head,i)=>{const end=Math.min(t,series[i].steps.length-1);head.style.left=`${(end+.5)/count*100}%`;head.style.top=`${100-curves[i](end)/top*100}%`});
  setAt(Math.round(t));
 },[count,curves,series,top]);
 const run=useCallback(()=>{const state=play.current;gsap.killTweensOf(state);state.t=0;if(reduced){draw(count-1,count-1);return}draw(0,0);gsap.to(state,{t:count-1,duration:count*.27,ease:'none',onUpdate:()=>draw(state.t,state.t)})},[count,draw,reduced]);
 useEffect(()=>{const state=play.current;if(seen&&!taken.current)run();return()=>{gsap.killTweensOf(state)}},[seen,run]);
 const choose=(next:number)=>{taken.current=true;gsap.killTweensOf(play.current);draw(Math.max(0,Math.min(count-1,next)),count-1)};
 const pick=(event:PointerEvent<HTMLDivElement>)=>{if(event.type==='pointermove'&&event.pointerType!=='mouse'||!seen)return;const box=event.currentTarget.getBoundingClientRect();choose(Math.round((event.clientX-box.left)/box.width*count-.5))};
 const now=(i:number)=>{const step=series[i].steps[at];return step?`${step.name}: ${step.asks}`:`Finished after ${series[i].steps.length} screens`};
 return <figure ref={ref} className="case-scene case-effort" data-seen={seen}>
  <div className="case-effort-keys">{series.map((s,i)=><div key={s.label} data-series={i} data-done={at>=s.steps.length||undefined}>
   <p>{s.label}</p><p><strong>{s.steps.slice(0,at+1).reduce((sum,step)=>sum+step.asks,0)}</strong> {scene.unit}</p><p>{now(i)}</p>
  </div>)}</div>
  <div ref={plot} className="case-effort-plot" style={{'--at':`${x(0)}%`,'--reveal':'100%'} as CSSProperties} onPointerMove={pick} onPointerDown={pick}>
   {scene.ticks.map(tick=><span key={tick} className="case-effort-tick" style={{top:`${y(tick)}%`}}><em>{tick}</em></span>)}
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{series.map((s,i)=><g key={s.label} data-series={i}>
    {i===scene.wash&&<path className="case-effort-wash" d={`M${x(0)} 100L${lines[i]}L${x(s.steps.length-1)} 100Z`}/>}<path className="case-effort-line" d={`M${lines[i]}`}/>
   </g>)}</svg>
   {scene.peaks.map(peak=><p key={peak.text} className="case-effort-peak" data-side={peak.side} data-on={at>=peak.step||undefined} style={{left:`${x(peak.step)}%`,top:`${y(series[peak.series].steps[peak.step].asks)}%`}}>{peak.text}</p>)}
   <i className="case-effort-cursor" aria-hidden="true"/>{series.map((s,i)=><b key={s.label} className="case-effort-head" data-series={i} aria-hidden="true"/>)}
   <input type="range" min={1} max={count} value={at+1} aria-label="Screen in the journey" aria-valuetext={`Screen ${at+1}. ${series.map((s,i)=>`${s.label}, ${now(i)}`).join('. ')}`} onChange={event=>choose(Number(event.target.value)-1)}/>
  </div>
  <p className="case-effort-axis" aria-hidden="true"><span>First screen</span><span>Reading screen {at+1}</span><span>Screen {count}</span></p>
  <figcaption>{scene.caption}</figcaption>
  <div className="case-effort-more"><button type="button" onClick={()=>{taken.current=true;run()}}>Play again</button>
   <details><summary>See the numbers</summary><div className="case-table" role="region" aria-label="What every screen asks for" tabIndex={0}><table><thead><tr><th scope="col">Screen</th>{series.map(s=><th key={s.label} scope="col">{s.label}</th>)}</tr></thead>
    <tbody>{Array.from({length:count},(_,n)=><tr key={n}><th scope="row">{n+1}</th>{series.map(s=><td key={s.label} data-label={s.label}>{s.steps[n]?`${s.steps[n].name}: ${s.steps[n].asks}`:'–'}</td>)}</tr>)}</tbody></table></div></details></div>
 </figure>;
}
