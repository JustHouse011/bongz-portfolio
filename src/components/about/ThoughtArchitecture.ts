import {createLivingBatch,type LineRecord,type Point3} from './LivingLineBatch';
import type {AboutUniforms} from './AboutShaders';
const corners:Point3[]=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
export function thoughtRecords(){const records:LineRecord[]=[];let module=0;
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
  const point=(p:Point3,stage:number):Point3=>{const spacing=stage===0?1.05:stage===1?.78:.56,size=stage===2?.28:.22,angle=stage===0?(x-z)*.17:0,c=Math.cos(angle),s=Math.sin(angle);return[x*spacing+(p[0]*c-p[1]*s)*size,y*spacing+(p[0]*s+p[1]*c)*size,z*spacing+p[2]*size]};
  for(const [a,b]of edges)records.push({a:point(corners[a],0),b:point(corners[b],0),gridA:point(corners[a],1),gridB:point(corners[b],1),finalA:point(corners[a],2),finalB:point(corners[b],2),width:.95,path:module});module++;
 }
 const guide=(a:Point3,b:Point3)=>records.push({a,b,kind:1,width:.8});
 guide([-1.1,-1.1,.86],[1.1,-1.1,.86]);guide([-1.1,-1.1,.86],[-1.1,1.1,.86]);guide([1.1,-1.1,.86],[1.1,-1.1,-1.1]);
 for(const x of [-.84,-.28,.28,.84]){guide([x,-1.16,.86],[x,-1.04,.86]);guide([-1.16,x,.86],[-1.04,x,.86]);}
 for(let i=0;i<64;i++){const a=i/64*Math.PI*2,b=(i+1)/64*Math.PI*2;guide([Math.cos(a)*1.38,Math.sin(a)*1.38,0],[Math.cos(b)*1.38,Math.sin(b)*1.38,0]);}
 return records;
}
export function createThoughtArchitecture(shared:AboutUniforms){return createLivingBatch(thoughtRecords(),shared,false)}
