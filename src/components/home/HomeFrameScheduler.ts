import gsap from 'gsap';
type Work=(time:number,delta:number)=>void;
const clients=new Map<Work,number>();
const metrics={frames:0,clients:0,priorities:[] as number[],intervals:[] as number[]};let previous=0;let ordered:Work[]=[];
function tick(time:number,delta:number){const now=performance.now();if(previous){metrics.intervals.push(now-previous);if(metrics.intervals.length>600)metrics.intervals.shift()}previous=now;metrics.frames++;for(const work of ordered)work(time,delta)}
export function subscribeHomeFrame(work:Work,priority:number){if(!clients.size){previous=0;gsap.ticker.add(tick)}clients.set(work,priority);ordered=[...clients].sort((a,b)=>a[1]-b[1]).map(([work])=>work);metrics.clients=clients.size;metrics.priorities=[...clients.values()];if(import.meta.env.DEV)Object.assign(window,{__homeScheduler:metrics});return()=>{clients.delete(work);ordered=[...clients].sort((a,b)=>a[1]-b[1]).map(([work])=>work);metrics.clients=clients.size;metrics.priorities=[...clients.values()];if(!clients.size){gsap.ticker.remove(tick);previous=0}}}
