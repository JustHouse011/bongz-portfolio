import * as THREE from 'three';
import type {AboutUniforms} from './AboutShaders';
export type Point3=[number,number,number];
export interface LineRecord{a:Point3;b:Point3;gridA?:Point3;gridB?:Point3;finalA?:Point3;finalB?:Point3;start?:number;end?:number;delay?:number;width?:number;kind?:number;path?:number}
/** One stable screen-space stroke batch. No per-frame buffer allocation. */
export function createLivingBatch(records:LineRecord[],shared:AboutUniforms,portrait:boolean){
 const arrays={position:[] as number[],aFromStart:[] as number[],aFromEnd:[] as number[],aGridStart:[] as number[],aGridEnd:[] as number[],aFinalStart:[] as number[],aFinalEnd:[] as number[],aData:[] as number[],aRange:[] as number[]};
 for(const r of records)for(const [endpoint,side]of [[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]){arrays.position.push(endpoint,side,0);arrays.aFromStart.push(...r.a);arrays.aFromEnd.push(...r.b);arrays.aGridStart.push(...(r.gridA??r.a));arrays.aGridEnd.push(...(r.gridB??r.b));arrays.aFinalStart.push(...(r.finalA??r.a));arrays.aFinalEnd.push(...(r.finalB??r.b));arrays.aData.push(r.delay??0,r.width??1,r.kind??0,r.path??0);arrays.aRange.push(r.start??0,r.end??1)}
 const geometry=new THREE.BufferGeometry();for(const [name,data]of Object.entries(arrays))geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,name==='aData'?4:name==='aRange'?2:3));
 const uniforms={...shared,uCentre:{value:new THREE.Vector2()},uSize:{value:200},uBuild:{value:1},uExit:{value:0},uAlpha:{value:1},uStage:{value:0},uYaw:{value:0},uPitch:{value:0},uIdle:{value:0}};
 const material=new THREE.ShaderMaterial({uniforms,defines:{PORTRAIT:portrait?1:0},transparent:true,depthTest:false,depthWrite:false,vertexShader:`
 attribute vec3 aFromStart,aFromEnd,aGridStart,aGridEnd,aFinalStart,aFinalEnd;attribute vec4 aData;attribute vec2 aRange;
 uniform float uSize,uBuild,uExit,uStage,uYaw,uPitch,uIdle,uTime,uAlpha,uInteractionStrength;uniform vec2 uCentre;varying float vAlpha,vProgress,vPath,vSide;
 vec3 rotatePoint(vec3 p){float cy=cos(uYaw+uIdle),sy=sin(uYaw+uIdle),cx=cos(uPitch),sx=sin(uPitch);p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);return vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);}
 void main(){float design=smoothstep(0.,1.,uStage),engineer=smoothstep(1.,2.,uStage);vec3 a=mix(mix(aFromStart,aGridStart,design),aFinalStart,engineer),b=mix(mix(aFromEnd,aGridEnd,design),aFinalEnd,engineer);a=rotatePoint(a);b=rotatePoint(b);vec2 delta=b.xy-a.xy,normal=normalize(vec2(-delta.y,delta.x)+vec2(.000001));vec3 p=mix(a,b,position.x);float t=mix(aRange.x,aRange.y,position.x),draw=1.,withdraw=0.,strength=1.;
 #if PORTRAIT == 1
 draw=smoothstep(aData.x,aData.x+.38,uBuild);withdraw=aData.z>.5?smoothstep(.5,1.,uExit):smoothstep(0.,.82,uExit);strength=1.-smoothstep(draw*(1.-withdraw)-.008,draw*(1.-withdraw)+.008,t);if(draw*(1.-withdraw)<.001)strength=0.;float pulse=exp(-pow((t-fract(uTime*.12+aData.w*.117))*38.,2.))*uInteractionStrength;vAlpha=uAlpha*strength*(.72+pulse*.28);
 #else
 strength=aData.z>.5?smoothstep(2.05,2.95,uStage):1.;float release=aData.z>.5?smoothstep(0.,.48,uExit):smoothstep(aData.w*.004,.72+aData.w*.004,uExit);strength*=1.-smoothstep(1.-release-.014,1.-release+.014,position.x);if(uExit<.001)strength=aData.z>.5?smoothstep(2.05,2.95,uStage):1.;if(uExit>.999)strength=0.;vAlpha=uAlpha*strength*(aData.z>.5?.52:.72);
 #endif
 float lineWidth=max(1.5,aData.y);vec2 tangent=normalize(delta+vec2(.000001));vec2 pixel=uCentre+p.xy*uSize+normal*position.y*lineWidth*.5+tangent*(position.x-.5)*lineWidth*.7;gl_Position=projectionMatrix*modelViewMatrix*vec4(pixel,p.z,1.);vProgress=t;vPath=aData.w;vSide=position.y;
 }`,fragmentShader:`uniform vec3 uBrandGold;varying float vAlpha,vSide;void main(){float alpha=vAlpha*(1.-smoothstep(.65,1.,abs(vSide)));if(alpha<.003)discard;gl_FragColor=vec4(uBrandGold,alpha);
 #include <colorspace_fragment>
 }`});
 const mesh=new THREE.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=4;
 return{mesh,uniforms,geometry,records:records.length,dispose(){geometry.dispose();material.dispose()}};
}
