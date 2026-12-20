import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {yieldToBrowser} from '../../lib/renderPreparation';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {ShapeGeometry} from 'three';
import {samplePaths,samplePathsCooperatively,spacedVectorPoints,type VectorPath,type SampledPath} from '../expertise/ExpertisePaths';
import outlines from './inter-outlines.json';
import fingerprintPaths from './fingerprint-paths.json';
type Role=VectorPath['role'];
function drawing(behaviour:number){const paths:VectorPath[]=[];return{paths,add(id:string,d:string,role:Role='flow',tier=1,group=id){paths.push({id,d,role,tier,group,behaviour})}}}
const curve=(points:number[][],close=false)=>`M${points.map(p=>p.map(n=>n.toFixed(3)).join(' ')).join('L')}${close?'Z':''}`;
export function aboutPaths(){
 const portrait=drawing(0),pencilGuides=drawing(2),rings=drawing(2),type=drawing(3),finger=drawing(7);
 const P=(x:number,y:number)=>[300+(x-.5)*600*(1023/1537),600-y*600].join(' ');
 portrait.add('silhouette-head',`M${P(.34,.78)}C${P(.30,.85)} ${P(.36,.90)} ${P(.46,.90)}C${P(.56,.90)} ${P(.59,.85)} ${P(.57,.80)}M${P(.59,.78)}C${P(.63,.75)} ${P(.58,.69)} ${P(.54,.67)}`,'contour',0,'portrait-edge');
 portrait.add('silhouette-suit',`M${P(.39,.67)}C${P(.32,.65)} ${P(.30,.57)} ${P(.30,.46)}L${P(.30,.36)}L${P(.34,.32)}M${P(.56,.67)}C${P(.66,.65)} ${P(.76,.63)} ${P(.80,.58)}C${P(.80,.48)} ${P(.75,.34)} ${P(.70,.26)}`,'contour',0,'portrait-edge');
 portrait.add('silhouette-trousers',`M${P(.40,.33)}L${P(.40,.26)}L${P(.33,.21)}C${P(.28,.17)} ${P(.32,.15)} ${P(.38,.18)}L${P(.48,.26)}M${P(.61,.29)}L${P(.61,.16)}C${P(.63,.10)} ${P(.59,.06)} ${P(.55,.07)}C${P(.51,.10)} ${P(.53,.15)} ${P(.53,.20)}`,'contour',1,'portrait-edge');
 portrait.add('lapels',`M${P(.38,.65)}L${P(.44,.58)}L${P(.48,.64)}M${P(.55,.65)}L${P(.61,.59)}L${P(.49,.47)}L${P(.44,.58)}M${P(.48,.64)}L${P(.52,.58)}L${P(.48,.48)}`,'detail',1,'portrait-tailoring');
 for(const [i,y] of [.90,.66,.48,.27].entries())portrait.add(`thought-${i}`,`M${P(.25,y)}H${300+(.84-.5)*600*(1023/1537)}`,'flow',3,'portrait-registration');
 pencilGuides.add('thought-0','M28 152H560','flow',3,'writing-guides');pencilGuides.add('thought-1','M28 535H560','flow',3,'writing-guides');pencilGuides.add('thought-2','M28 152V535','flow',3,'writing-guides');
 for(let i=0;i<8;i++){
  const radius=150+i*16;
  for(let part=0;part<3;part++){
   const start=part*Math.PI*2/3+i*.13,end=start+Math.PI*.55;
   rings.add(`thought-${i*3+part}`,curve(Array.from({length:70},(_,j)=>{const a=start+j/69*(end-start);return[300+Math.cos(a)*radius,300+Math.sin(a)*radius]})),'flow',i%3?2:0,`ring-${i}`);
  }
 }
 for(let i=0;i<68;i++){const a=i/68*Math.PI*2,r=i%4?263:250;rings.add(`measure-${i}`,`M${300+Math.cos(a)*r} ${300+Math.sin(a)*r}L${300+Math.cos(a)*275} ${300+Math.sin(a)*275}`,'guide',i%4?3:1,'measurement')}
 for(let i=0;i<17;i++){const a=i/17*Math.PI*2;rings.add(`year-${i}`,curve(Array.from({length:5},(_,j)=>{const t=a+j/4*Math.PI*2;return[300+Math.cos(a)*230+Math.cos(t)*4,300+Math.sin(a)*230+Math.sin(t)*4]}),true),'control',0,`year-${i}`)}
 outlines.CREATE.forEach((d,i)=>type.add(`inter-${i}`,d,'glyph',0,`letter-${i}`));
 for(let i=0;i<12;i++)type.add(`thought-${i}`,`M30 ${200+i*16}H570`,'flow',i%4?3:1,'typography-guides');
 for(const [i,ridge] of fingerprintPaths.entries())finger.add(`synthetic-${ridge.id}`,ridge.d,'flow',i%8===0?0:1,'synthetic-fingerprint');
 return[portrait.paths,pencilGuides.paths,rings.paths,type.paths,finger.paths];
}
/** The original logo supplies both the final contours and the fill. */
export function sampleAboutLogo(svg:string,samples:number){
 const parsed=new SVGLoader().parse(svg),shapes=parsed.paths.flatMap(path=>SVGLoader.createShapes(path)),fill=new ShapeGeometry(shapes,48);fill.computeBoundingBox();
 const box=fill.boundingBox!,scale=1.48/Math.max(box.max.x-box.min.x,box.max.y-box.min.y),cx=(box.max.x+box.min.x)/2,cy=(box.max.y+box.min.y)/2;
 fill.translate(-cx,-cy,0);fill.scale(scale,-scale,1);
 const paths:SampledPath[]=parsed.paths.flatMap(path=>path.subPaths.filter(p=>p.getLength()>.01).map((p,i)=>({points:new Float32Array(spacedVectorPoints(p,samples).flatMap(v=>[(v.x-cx)*scale,(cy-v.y)*scale])),white:0,guide:0,role:'signature' as const,id:`logo-${pathsName(path.userData?.node?.id)}-${i}`,group:'signature',behaviour:8,tier:0,closed:p.autoClose,pivot:[0,0] as [number,number]})));
 // The settled artwork stays exact; only these separate registration corners respond and breathe.
 const guides=drawing(2);for(const [i,[x,y,sx,sy]] of [[60,60,1,1],[540,60,-1,1],[60,540,1,-1],[540,540,-1,-1]].entries())guides.add(`registration-${i}`,`M${x+sx*22} ${y}H${x}V${y+sy*22}`,'guide',3,'signature-registration');paths.push(...samplePaths(guides.paths,samples));
 return{paths,fill};
}
function pathsName(id:unknown){return typeof id==='string'?id:'original'}
export function sampledAboutStages(samples:number){return aboutPaths().map(paths=>samplePaths(paths,samples))}

const preparedStages=new Map<number,Promise<SampledPath[][]>>();
export function prepareAboutStages(samples:number){let promise=preparedStages.get(samples);if(!promise){promise=(async()=>{const result=[];for(const paths of aboutPaths())result.push(await samplePathsCooperatively(paths,samples));return result})();preparedStages.set(samples,promise);void promise.catch(()=>preparedStages.delete(samples))}return promise}

const preparedLogos=new Map<string,Promise<{paths:SampledPath[];fill:ReturnType<typeof mergeGeometries>}>>();
export async function prepareAboutLogo(svg:string,samples:number){const key=`${samples}:${svg}`;let promise=preparedLogos.get(key);if(!promise){promise=(async()=>{
 const parsed=new SVGLoader().parse(svg),shapes=parsed.paths.flatMap(path=>SVGLoader.createShapes(path)),parts:ShapeGeometry[]=[];
 for(const shape of shapes){parts.push(new ShapeGeometry(shape,48));await yieldToBrowser()}
 const fill=mergeGeometries(parts,true);parts.forEach(p=>p.dispose());if(!fill)throw Error('Logo geometry unavailable');fill.computeBoundingBox();const box=fill.boundingBox!,scale=1.48/Math.max(box.max.x-box.min.x,box.max.y-box.min.y),cx=(box.max.x+box.min.x)/2,cy=(box.max.y+box.min.y)/2;fill.translate(-cx,-cy,0);fill.scale(scale,-scale,1);const paths:SampledPath[]=[];
 for(const path of parsed.paths){for(const [i,p]of path.subPaths.filter(p=>p.getLength()>.01).entries()){paths.push({points:new Float32Array(spacedVectorPoints(p,samples).flatMap(v=>[(v.x-cx)*scale,(cy-v.y)*scale])),white:0,guide:0,role:'signature',id:`logo-${pathsName(path.userData?.node?.id)}-${i}`,group:'signature',behaviour:8,tier:0,closed:p.autoClose,pivot:[0,0]})}await yieldToBrowser()}
 const guides=drawing(2);for(const [i,[x,y,sx,sy]] of [[60,60,1,1],[540,60,-1,1],[60,540,1,-1],[540,540,-1,-1]].entries())guides.add(`registration-${i}`,`M${x+sx*22} ${y}H${x}V${y+sy*22}`,'guide',3,'signature-registration');paths.push(...samplePaths(guides.paths,samples));return{paths,fill};})();preparedLogos.set(key,promise);void promise.catch(()=>preparedLogos.delete(key))}
 const result=await promise;if(!result.fill)throw Error('Logo geometry unavailable');return{paths:result.paths.map(p=>({...p})),fill:result.fill.clone()};
}
