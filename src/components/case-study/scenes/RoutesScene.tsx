import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import gsap from 'gsap';
import type {JourneyStop,SceneOf} from '../../../case-studies/types';
import {useReducedMotion} from '../../../hooks/useReducedMotion';
import {useAutoplay,useMedia,useSeen} from './sceneHooks';
import {mapSize,stopPoint,trackPath} from './journeyLayout';
/** One map for every application. A traveller follows the chosen route, and only the steps it needs light up. */
export function RoutesScene({scene}:{scene:SceneOf<'routes'>}){
 const ref=useRef<HTMLElement>(null),line=useRef<SVGPathElement>(null),head=useRef<SVGGElement>(null),range=useRef<HTMLInputElement>(null),play=useRef({t:0}),lengths=useRef<number[]>([]);
 const seen=useSeen(ref),reduced=useReducedMotion(),narrow=useMedia('(max-width: 1000px)'),[chosen,setChosen]=useState(0),[at,setAt]=useState(0);
 const {stops,routes}=scene,route=routes[chosen],size=mapSize(stops,narrow);
 const path=useMemo(()=>route.stops.map(id=>stops.find(s=>s.id===id)!),[route,stops]),last=path.length-1;
 const network=useMemo(()=>{const pairs=new Map<string,JourneyStop[]>();for(const r of routes)r.stops.slice(1).forEach((id,i)=>pairs.set(`${r.stops[i]}>${id}`,[r.stops[i],id].map(x=>stops.find(s=>s.id===x)!)));return[...pairs.values()].map(pair=>trackPath(pair,narrow))},[routes,stops,narrow]);
 const draw=useCallback(()=>{
  const {t}=play.current,all=lengths.current,i=Math.min(all.length-2,Math.floor(t)),length=all[i]+(all[i+1]-all[i])*(t-i),point=line.current!.getPointAtLength(length);
  line.current!.style.strokeDasharray=`${length} 99999`;head.current!.setAttribute('transform',`translate(${point.x} ${point.y})`);if(range.current)range.current.value=String(t);setAt(Math.floor(t+.02));
 },[]);
 // Where each stop lies along the route. Measured once for every route and layout.
 useEffect(()=>{const ruler=document.createElementNS('http://www.w3.org/2000/svg','path');lengths.current=path.map((_,i)=>{if(!i)return 0;ruler.setAttribute('d',trackPath(path.slice(0,i+1),narrow));return ruler.getTotalLength()});play.current.t=Math.min(play.current.t,path.length-1);draw()},[path,narrow,draw]);
 useEffect(()=>{const state=play.current;return()=>gsap.killTweensOf(state)},[]);
 const travel=useCallback((index:number)=>{const state=play.current,end=routes[index].stops.length-1;gsap.killTweensOf(state);setChosen(index);if(narrow)return;state.t=reduced?end:0;if(!reduced)gsap.to(state,{t:end,duration:end*.3,ease:'none',delay:.15,onUpdate:draw})},[routes,reduced,narrow,draw]);
 // On a narrow screen the map is taller than the window, so the traveller keeps pace with the visitor's scrolling.
 useEffect(()=>{
  if(!narrow)return;const map=line.current!.ownerSVGElement!,state=play.current,along=path.map(s=>stopPoint(s,true).y);let previous=-1,running=false;gsap.killTweensOf(state);
  const tick=()=>{const box=map.getBoundingClientRect(),y=(innerHeight*.5-box.top)/box.height*size.height,i=along.findIndex(value=>value>y),t=i<0?last:i===0?0:i-1+(y-along[i-1])/(along[i]-along[i-1]);if(Math.abs(t-previous)<.004)return;previous=t;state.t=t;draw()};
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting===running)return;running=entry.isIntersecting;if(running)gsap.ticker.add(tick);else gsap.ticker.remove(tick)},{rootMargin:'10% 0px'});
  tick();observer.observe(map);return()=>{observer.disconnect();gsap.ticker.remove(tick)};
 },[narrow,path,last,size.height,draw]);
 const first=routes[0].stops.length*300+1100,take=useAutoplay(seen&&!reduced&&!narrow,[[300,0],[first,scene.second]],travel);
 const move=(t:number)=>{take();gsap.killTweensOf(play.current);play.current.t=Math.max(0,Math.min(last,t));draw()};
 const total=path.slice(0,at+1).reduce((sum,s)=>sum+s.asks,0),here=path[at]??path[last],on=new Set(path.slice(0,at+1).map(s=>s.id)),planned=new Set(route.stops);
 return <figure ref={ref} className="case-scene case-routes" data-seen={seen} data-series={route.series} data-narrow={narrow}>
  <div className="case-controls"><fieldset><legend>Follow</legend>{routes.map((r,i)=><button key={r.label} type="button" aria-pressed={i===chosen} onClick={()=>{take();travel(i)}}>{r.label}</button>)}</fieldset></div>
  <div className="case-routes-body">
   <svg className="case-routes-map" viewBox={`0 0 ${size.width} ${size.height}`} role="img" aria-label={scene.alt}>
    {network.map((d,i)=><path key={i} className="case-routes-track" d={d}/>)}
    <path ref={line} className="case-routes-line" d={trackPath(path,narrow)}/>
    {stops.map(stop=>{const p=stopPoint(stop,narrow),words=(stop.label??'').split('\n'),above=!narrow&&stop.lane<0;
     return <g key={stop.id} className="case-routes-stop" data-on={on.has(stop.id)||undefined} data-planned={planned.has(stop.id)||undefined} transform={`translate(${p.x} ${p.y})`}><circle r={stop.lane===0?7:6}/>
      {stop.label&&(narrow?<text>{words.map((word,i)=><tspan key={word} x={15} y={5+(i-(words.length-1)/2)*17}>{word}</tspan>)}</text>:<text textAnchor={stop.anchor??'middle'}>{words.map((word,i)=><tspan key={word} x={stop.anchor?stop.anchor==='end'?12:-10:0} y={above?-16-(words.length-1-i)*17:29+i*17+(stop.drop?22:0)}>{word}</tspan>)}</text>)}</g>})}
    <g ref={head} className="case-routes-head"><circle r={17}/><circle r={8}/></g>
   </svg>
   <div className="case-routes-now"><p><strong>{total}</strong> {scene.unit}</p><p>{here.name}</p></div>
  </div>
  {!narrow&&<input ref={range} className="case-range" type="range" min={0} max={last} step="any" defaultValue={0} aria-label={`Position on the route: ${route.label}`} aria-valuetext={`${here.name}, ${total} ${scene.unit}`}
   onInput={event=>move(Number(event.currentTarget.value))} onKeyDown={event=>{const by=({ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1} as Record<string,number>)[event.key];if(by){event.preventDefault();move(Math.round(play.current.t)+by)}}}/>}
  <figcaption aria-live="polite"><strong>{route.note}</strong> {scene.caption}</figcaption>
 </figure>;
}
