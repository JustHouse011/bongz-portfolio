export type StudioQuality='auto'|'high'|'balanced'|'low'|'fallback';
export type RenderQuality=Exclude<StudioQuality,'auto'>;
export interface StudioSettings {atmosphere:number;speed:number;lighting:number;post:number;quality:StudioQuality;reveal:number|null;freeze:boolean;}
export const defaultStudioSettings:StudioSettings={atmosphere:1,speed:1,lighting:1,post:.45,quality:'auto',reveal:null,freeze:false};
export const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function ease(a:number,b:number,v:number){const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
/** Two mutually exclusive worlds with a deliberate atmospheric blackout between. */
export function studioTimeline(progress:number){const p=clamp(progress);return{
 progress:p,hero:1-ease(.19,.43,p),heroType:1-ease(.16,.31,p),heroCamera:ease(.13,.43,p),
 darkness:ease(.25,.45,p)*(1-ease(.53,.72,p)),atmosphere:ease(.29,.44,p)*(1-ease(.56,.72,p)),
 product:ease(.54,.84,p),reveal:ease(.55,.94,p),productType:ease(.79,.94,p),camera:ease(.55,.96,p),
 primary:ease(.55,.74,p),secondary:ease(.63,.83,p),desktop:ease(.68,.88,p),panel:ease(.76,.94,p),
}}
export function qualityProfile(tier:RenderQuality){return tier==='high'?{dpr:1.6,pixels:2300000,fps:60,layers:3}:tier==='balanced'?{dpr:1.25,pixels:1300000,fps:45,layers:2}:tier==='low'?{dpr:.85,pixels:600000,fps:30,layers:1}:{dpr:0,pixels:0,fps:60,layers:1}}
export function renderScale(width:number,height:number,tier:RenderQuality,software:boolean,deviceRatio:number,adaptive=1){const q=qualityProfile(tier);if(!q.dpr)return 0;const pixels=software?Math.min(q.pixels,tier==='high'?1000000:tier==='balanced'?650000:350000):q.pixels;return Math.min(q.dpr,deviceRatio,Math.sqrt(pixels/Math.max(1,width*height)))*adaptive}
export function distribution(samples:number[]){if(!samples.length)return{count:0,mean:0,p50:0,p95:0,p99:0,max:0};const a=samples.slice().sort((x,y)=>x-y),at=(p:number)=>a[Math.max(0,Math.min(a.length-1,Math.ceil(a.length*p)-1))];return{count:a.length,mean:a.reduce((x,y)=>x+y,0)/a.length,p50:at(.5),p95:at(.95),p99:at(.99),max:a[a.length-1]}}
export interface StudioMetrics {renderer:string;software:boolean;quality:RenderQuality;requested:StudioQuality;ticks:number;renders:number;progress:number;heroVisible:boolean;productVisible:boolean;paused:boolean;disposed:boolean;contextCount:number;textureCount:number;geometryCount:number;drawCalls:number;triangles:number;pixelRatio:number;entrance:number;tickIntervals:number[];renderIntervals:number[];cpuCallbacks:number[];}
