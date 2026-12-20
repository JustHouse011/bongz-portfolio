import {BufferAttribute,BufferGeometry,InstancedBufferAttribute,InstancedBufferGeometry} from 'three';
import type {SampledPath} from './ExpertisePaths';
const isClosed=(path:SampledPath)=>path.closed??Math.hypot(path.points[0]-path.points[path.points.length-2],path.points[1]-path.points[path.points.length-1])<.0001;
const descriptors=new WeakMap<SampledPath,{x:number;y:number;length:number}>();
function descriptor(path:SampledPath){const cached=descriptors.get(path);if(cached)return cached;let x=0,y=0,length=0;for(let i=0;i<path.points.length;i+=2){x+=path.points[i];y+=path.points[i+1];if(i)length+=Math.hypot(path.points[i]-path.points[i-2],path.points[i+1]-path.points[i-1])}const value={x:x/(path.points.length/2),y:y/(path.points.length/2),length};descriptors.set(path,value);return value}
/** Keep direction and closed-loop phase coherent; never join independent strokes. */
export function alignPath(from:SampledPath,to:SampledPath):SampledPath{
 const count=to.points.length/2,closed=isClosed(to),unique=closed?count-1:count,step=Math.max(1,Math.floor(unique/20));
 let best=Infinity,offset=0,direction=1;
 const shifts=closed?unique:1;
 for(const sign of [1,-1])for(let shift=0;shift<shifts;shift++){
  let error=0;for(let i=0;i<unique;i+=step){const j=closed?(shift+sign*i+unique*2)%unique:sign===1?i:unique-1-i;error+=(from.points[i*2]-to.points[j*2])**2+(from.points[i*2+1]-to.points[j*2+1])**2}
  if(error<best){best=error;offset=shift;direction=sign}
 }
 const points=new Float32Array(to.points.length);
 for(let i=0;i<count;i++){const j=closed?(offset+direction*(i%unique)+unique*2)%unique:direction===1?i:count-1-i;points[i*2]=to.points[j*2];points[i*2+1]=to.points[j*2+1]}
 return{...to,points};
}
function correspondenceCost(from:SampledPath,to:SampledPath){
 if(isClosed(from)!==isClosed(to))return Infinity;
 if(from.id&&from.id===to.id&&from.role===to.role)return -100;
 const roleA=from.role??'flow',roleB=to.role??'flow';
 if(roleA!==roleB&&!(['flow','wave'].includes(roleA)&&['flow','wave'].includes(roleB)))return Infinity;
 if(['detail','tool','glyph','control'].includes(roleA))return Infinity;
 const a=descriptor(from),b=descriptor(to),distance=Math.hypot(a.x-b.x,a.y-b.y),ratio=Math.abs(Math.log(Math.max(.01,a.length)/Math.max(.01,b.length)));
 if(distance>1.1||ratio>1.8)return Infinity;
 return distance+ratio*.24+Math.abs((from.tier??1)-(to.tier??1))*.08;
}
export function semanticTracks(targets:SampledPath[][]){
 const aligned:Array<Array<SampledPath|undefined>>=[targets[0].slice()];let count=targets[0].length;
 for(let stage=1;stage<targets.length;stage++){
  const previous=aligned[stage-1],next:Array<SampledPath|undefined>=Array(count).fill(undefined),used=new Set<number>(),claimed=new Set<number>();
  const candidates:Array<{slot:number;path:number;cost:number}>=[];
  previous.forEach((from,slot)=>{if(from)targets[stage].forEach((to,path)=>{const cost=correspondenceCost(from,to);if(Number.isFinite(cost))candidates.push({slot,path,cost})})});
  candidates.sort((a,b)=>a.cost-b.cost);
  for(const candidate of candidates)if(!used.has(candidate.path)&&!claimed.has(candidate.slot)){
   next[candidate.slot]=alignPath(previous[candidate.slot]!,targets[stage][candidate.path]);used.add(candidate.path);claimed.add(candidate.slot);
  }
  targets[stage].forEach((path,index)=>{if(used.has(index))return;let slot=next.findIndex((value,i)=>!value&&!previous[i]);if(slot<0)slot=count++;next[slot]=path});
  aligned.push(next);
 }
 aligned.forEach(paths=>{while(paths.length<count)paths.push(undefined)});return aligned;
}
/** Stable semantic tracks, with independently segmented strokes and persistent GPU buffers. */
export class ExpertiseMorphEngine {
 readonly geometry:BufferGeometry;readonly count:number;readonly segmentCount:number;readonly targets:Array<Array<SampledPath|undefined>>;
 private readonly repeats:number;private pair=-1;
 constructor(readonly sourceTargets:SampledPath[][],readonly samples:number,readonly nativeLines=false){
  if(sourceTargets.some(paths=>paths.some(path=>path.points.length!==samples*2)))throw new Error('All stroke tracks must use the same GPU sample count');
  this.targets=semanticTracks(sourceTargets);this.count=this.targets[0].length;this.segmentCount=this.count*(samples-1);this.repeats=nativeLines?6:1;
  this.geometry=nativeLines?new BufferGeometry():new InstancedBufferGeometry();
  const primitive=[0,-1,0,1,-1,0,0,0,0,1,0,0,0,1,0,1,1,0];
  const positions=nativeLines?new Float32Array(this.segmentCount*primitive.length):new Float32Array([0,-1,0,1,-1,0,0,1,0,0,1,0,1,-1,0,1,1,0]);
  if(nativeLines)for(let segment=0;segment<this.segmentCount;segment++)positions.set(primitive,segment*primitive.length);else(this.geometry as InstancedBufferGeometry).instanceCount=this.segmentCount;
  this.geometry.setAttribute('position',new BufferAttribute(positions,3));
  const Attribute=nativeLines?BufferAttribute:InstancedBufferAttribute,count=this.segmentCount*this.repeats;
  for(const name of ['aFromStart','aFromEnd','aToStart','aToEnd'])this.geometry.setAttribute(name,new Attribute(new Float32Array(count*2),2));
  for(const name of ['aFromMeta','aToMeta','aPivot','aLinks'])this.geometry.setAttribute(name,new Attribute(new Float32Array(count*4),4));
  const ranges=new Float32Array(count*3);
  for(let path=0;path<this.count;path++)for(let point=0;point<samples-1;point++)for(let vertex=0;vertex<this.repeats;vertex++){const i=((path*(samples-1)+point)*this.repeats+vertex)*3;ranges.set([point/(samples-1),(point+1)/(samples-1),path],i)}
  this.geometry.setAttribute('aRange',new Attribute(ranges,3));this.select(0);
 }
 select(pair:number){
  pair=Math.max(0,Math.min(this.targets.length-2,pair));if(pair===this.pair)return;this.pair=pair;
  for(const [prefix,target] of [['From',this.targets[pair]],['To',this.targets[pair+1]]] as const){
   const start=this.geometry.getAttribute(`a${prefix}Start`),end=this.geometry.getAttribute(`a${prefix}End`),meta=this.geometry.getAttribute(`a${prefix}Meta`);
   for(let path=0;path<this.count;path++){
    const curve=target[path],other=this.targets[prefix==='From'?pair+1:pair][path],points=curve?.points??other?.points;
    for(let point=0;point<this.samples-1;point++)for(let vertex=0;vertex<this.repeats;vertex++){
     const index=(path*(this.samples-1)+point)*this.repeats+vertex;
     start.setXY(index,points?.[point*2]??0,points?.[point*2+1]??0);end.setXY(index,points?.[(point+1)*2]??0,points?.[(point+1)*2+1]??0);
     meta.setXYZW(index,curve?.behaviour??other?.behaviour??0,curve?.tier??other?.tier??1,curve?.white??other?.white??0,curve?1:0);
    }
   }
   start.needsUpdate=true;end.needsUpdate=true;meta.needsUpdate=true;
  }
  const pivot=this.geometry.getAttribute('aPivot'),links=this.geometry.getAttribute('aLinks');
  for(let path=0;path<this.count;path++){
   const from=this.targets[pair][path],to=this.targets[pair+1][path],a=from?.pivot??to?.pivot??[0,0],b=to?.pivot??a;
   for(let point=0;point<this.samples-1;point++)for(let vertex=0;vertex<this.repeats;vertex++){const index=(path*(this.samples-1)+point)*this.repeats+vertex;pivot.setXYZW(index,a[0],a[1],b[0],b[1]);links.setXYZW(index,from?.links?.[0]??-1,from?.links?.[1]??-1,to?.links?.[0]??-1,to?.links?.[1]??-1)}
  }
  pivot.needsUpdate=true;links.needsUpdate=true;
 }
 dispose(){this.geometry.dispose()}
}
