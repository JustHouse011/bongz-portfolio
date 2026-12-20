import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {spacedVectorPoints} from '../expertise/ExpertisePaths';
import {createLivingBatch,type LineRecord,type Point3} from './LivingLineBatch';
import type {AboutUniforms} from './AboutShaders';
/** Reads the owner's approved SVG; the source and all original paths stay untouched. */
export function createNerdPortrait(source:string,shared:AboutUniforms){
 const parsed=new SVGLoader().parse(source),records:LineRecord[]=[],groups=new Set<string>(),anchors:Array<{group:string;point:Point3}>=[];let pathIndex=0;
 for(const path of parsed.paths){const node:unknown=path.userData?.node;if(!(node instanceof SVGElement))continue;const group=node.closest('g')?.id??'contour';groups.add(group);const glasses=group==='glasses'||group==='glasses-bridge';const width=Number(node.getAttribute('stroke-width')??node.closest('g')?.getAttribute('stroke-width')??1.65);
  for(const curve of path.subPaths){const count=Math.max(12,Math.min(220,Math.ceil(curve.getLength()/2.7))),points=spacedVectorPoints(curve,count),anchor=points[Math.floor(points.length*.6)];anchors.push({group,point:[(anchor.x-461)/370,(578-anchor.y)/370,0]});for(let i=0;i<points.length-1;i++)records.push({a:[(points[i].x-461)/370,(578-points[i].y)/370,0],b:[(points[i+1].x-461)/370,(578-points[i+1].y)/370,0],start:i/(points.length-1),end:(i+1)/(points.length-1),delay:glasses?(group==='glasses-bridge'?.015:0):.24+['hairline','head-contour','eyebrows','nose','lips','moustache','beard','jawline','neck','shoulders'].indexOf(group)*.025,width:width*.9,kind:glasses?1:0,path:pathIndex});}pathIndex++;
 }
 return{...createLivingBatch(records,shared,true),threadAnchors:['glasses','glasses-bridge','head-contour','jawline','hairline','neck','shoulders'].flatMap(group=>anchors.filter(a=>a.group===group).map(a=>a.point)),sourcePaths:pathIndex,groups:groups.size};
}
