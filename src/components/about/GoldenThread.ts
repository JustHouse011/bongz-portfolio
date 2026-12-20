import * as THREE from 'three';
import type {AboutUniforms} from './AboutShaders';
import type {Point3} from './LivingLineBatch';
import type {SampledPath} from '../expertise/ExpertisePaths';
const lanes=5,segments=56;
export function createGoldenThread(shared:AboutUniforms,portrait:Point3[],logoPaths:SampledPath[]){
 const positions:number[]=[],starts:number[]=[],ends:number[]=[],data:number[]=[];
 const logo=logoPaths.filter(p=>p.role==='signature');
 const ring=(i:number):Point3=>[Math.cos(i/lanes*Math.PI*2)*.86,Math.sin(i/lanes*Math.PI*2)*.86,0];
 const flow=(i:number):Point3=>[-.95+i/(lanes-1)*1.9,(i%3-1)*.12,0];
 const grid=(i:number):Point3=>[(i%3-1)*1.05+(i%2?.22:-.22),(Math.floor(i/3)%3-1)*1.05+.22,(i%2?1:-1)*1.05];
 const signature=(i:number):Point3=>{const p=logo[i%logo.length].points,n=p.length/2,j=Math.floor(n*(i%3+1)/4)*2;return[p[j],p[j+1],0]};
 const ordered=(points:Point3[])=>points.slice().sort((a,b)=>a[0]-.55*a[2]-(b[0]-.55*b[2]));
 const faces=ordered(portrait),glasses=ordered(portrait.slice(0,4)),modules=ordered(Array.from({length:lanes},(_,i)=>grid(i))),signatures=ordered(Array.from({length:lanes},(_,i)=>signature(i)));
 for(let pair=0;pair<6;pair++)for(let lane=0;lane<lanes;lane++){
  const face=faces[Math.round(lane/(lanes-1)*(faces.length-1))],from=pair===0?[-.4+lane*.065,-.2-lane*.045,0] as Point3:pair===1?flow(lane):pair===2?ring(lane):pair===3?[.35+lane*.08,(lane-2)*.025,0] as Point3:pair===4?face:modules[lane].map(v=>v*.7) as Point3;
  const to=pair===0?flow(lane):pair===1?ring(lane):pair===2?flow(lane):pair===3?glasses[Math.round(lane/(lanes-1)*(glasses.length-1))]:pair===4?modules[lane]:signatures[lane];
  for(let segment=0;segment<segments;segment++)for(const [end,side]of [[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]){positions.push((segment+end)/segments,side,0);starts.push(...from);ends.push(...to);data.push(pair,lane/(lanes-1));}
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('aStart',new THREE.Float32BufferAttribute(starts,3));geometry.setAttribute('aEnd',new THREE.Float32BufferAttribute(ends,3));geometry.setAttribute('aData',new THREE.Float32BufferAttribute(data,2));
 const uniforms={...shared,uToolsRect:{value:new THREE.Vector4()},uFrom:{value:Array.from({length:6},()=>new THREE.Vector4())},uTo:{value:Array.from({length:6},()=>new THREE.Vector4())},uPhase:{value:Array.from({length:6},()=>new THREE.Vector2())},uAngles:{value:Array.from({length:6},()=>new THREE.Vector4())}};
 const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,vertexShader:`
 attribute vec3 aStart,aEnd;attribute vec2 aData;uniform vec4 uFrom[6],uTo[6],uAngles[6];uniform vec2 uPhase[6],uResolution;varying float vAlpha,vSide;varying vec2 vScreen;
 vec2 orient(vec3 p,vec2 angles){float cy=cos(angles.x),sy=sin(angles.x),cx=cos(angles.y),sx=sin(angles.y);p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);return vec2(p.x,cx*p.y-sx*p.z);}
 vec2 strand(float t,vec2 a,vec2 b,float lane,float phase){vec2 d=b-a;float bend=min(160.,length(d)*.28)*(1.+lane*.1);vec2 c=a+vec2(d.x*.28,d.y*.30)+vec2(bend,0.),e=a+vec2(d.x*.72,d.y*.73)-vec2(bend*.65,0.);float q=1.-t;return q*q*q*a+3.*q*q*t*c+3.*q*t*t*e+t*t*t*b;}
 void main(){int i=int(aData.x);vec2 phase=uPhase[i];if(phase.y<.001){gl_Position=vec4(2.,2.,2.,1.);vAlpha=0.;vSide=0.;vScreen=vec2(0.);return;}vec4 f=uFrom[i],g=uTo[i];vec2 a=f.xy+orient(aStart,uAngles[i].xy)*f.z,b=g.xy+orient(aEnd,uAngles[i].zw)*g.z;float lane=aData.y,t=position.x;vec2 p=strand(t,a,b,lane,phase.x),before=strand(max(0.,t-.002),a,b,lane,phase.x),after=strand(min(1.,t+.002),a,b,lane,phase.x),normal=normalize(vec2(-(after-before).y,(after-before).x)+vec2(.00001));p+=normal*position.y*.8;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);vScreen=vec2(p.x+uResolution.x*.5,uResolution.y*.5-p.y);float head=clamp(phase.x*1.75-lane*.12,0.,1.),tail=clamp((phase.x-.27)*1.5-lane*.08,0.,1.);vAlpha=phase.y*(.26+lane*.1)*smoothstep(t-.018,t+.018,head)*(1.-smoothstep(t-.018,t+.018,tail));vSide=position.y;
 }`,fragmentShader:`uniform vec3 uBrandGold;uniform vec4 uToolsRect;varying float vAlpha,vSide;varying vec2 vScreen;void main(){vec2 low=smoothstep(uToolsRect.xy-vec2(12.),uToolsRect.xy,vScreen),high=vec2(1.)-smoothstep(uToolsRect.zw,uToolsRect.zw+vec2(12.),vScreen);float a=vAlpha*(1.-smoothstep(.6,1.,abs(vSide)))*(1.-low.x*low.y*high.x*high.y*.97);if(a<.003)discard;gl_FragColor=vec4(uBrandGold,a);
 #include <colorspace_fragment>
 }`});
 const mesh=new THREE.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=3;
 let activeStart=-1,activeEnd=-1;
 return{mesh,uniforms,strands:lanes*6,segments:lanes*segments*6,setActive(first:number,last:number){if(first===activeStart&&last===activeEnd)return;activeStart=first;activeEnd=last;geometry.setDrawRange(Math.max(0,first)*lanes*segments*6,first<0?0:(last-first+1)*lanes*segments*6)},dispose(){geometry.dispose();material.dispose()}};
}
