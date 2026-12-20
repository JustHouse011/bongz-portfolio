import {yieldToBrowser} from '../../lib/renderPreparation';
import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {spacedVectorPoints} from '../expertise/ExpertisePaths';
import type {AboutUniforms} from './AboutShaders';
import glyphData from './code-glyphs.json';
import {creativeCode,writingPose,type WritingStroke,type WritingTravel,type WritingPose} from './creativeWriting';
const glyphs=glyphData as Record<string,{d:string;advance:number}>;
type PreparedGlyph={strokes:{length:number;raw:THREE.Vector2[]}[];fills:THREE.ShapeGeometry[]};
const preparedGlyphs=new Map<string,PreparedGlyph>();
function prepareGlyph(char:string){let value=preparedGlyphs.get(char);if(value)return value;const glyph=glyphs[char];if(!glyph?.d)return;
 const parsed=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${glyph.d}"/></svg>`),strokes:PreparedGlyph['strokes']=[],fills:THREE.ShapeGeometry[]=[];
 for(const shape of parsed.paths)for(const path of shape.subPaths){if(!path.curves.length)continue;const length=path.getLength()*21.5,count=Math.max(8,Math.ceil(length/1.5));strokes.push({length,raw:spacedVectorPoints(path,count)})}
 for(const shape of parsed.paths)for(const path of SVGLoader.createShapes(shape)){const geometry=new THREE.ShapeGeometry(path,8);geometry.scale(21.5,21.5,1);fills.push(geometry)}
 value={strokes,fills};preparedGlyphs.set(char,value);return value;
}
export async function prepareWritingGlyphs(){let slice=performance.now();for(const char of new Set(creativeCode)){prepareGlyph(char);if(performance.now()-slice>6){await yieldToBrowser();slice=performance.now()}}}
export function buildWriting(){
 const strokes:WritingStroke[]=[],travels:WritingTravel[]=[],fills:Array<{geometry:THREE.ShapeGeometry;completion:number;colour:number}>=[];
 const tokens=Array.from(creativeCode.matchAll(/\b(?:interface|const|string)\b|"[^"]*"/g));let line=0,column=0,cursor=0,last:[number,number]=[36,180];
 for(let character=0;character<creativeCode.length;character++){
  const char=creativeCode[character];if(char==='\n'){line++;column=0;continue}const x=36+column*12.9,y=180+line*25;column++;
  const glyph=glyphs[char];if(!glyph?.d)continue;
  const token=tokens.find(t=>character>=t.index&&character<t.index+t[0].length),colour=token?1:/[{}():;,.=+>]/.test(char)?.45:.85;
  const prepared=prepareGlyph(char)!;
  for(const {length,raw}of prepared.strokes){const points=new Float32Array(raw.flatMap(p=>[p.x*21.5+x,p.y*21.5+y]));
   const next:[number,number]=[points[0],points[1]],distance=Math.hypot(next[0]-last[0],next[1]-last[1]),travelStart=cursor;cursor+=distance*.36+2.2;travels.push({from:last,to:next,start:travelStart,end:cursor});const start=cursor;cursor+=length;strokes.push({points,start,end:cursor,character,line,column:column-1,colour});last=[points[points.length-2],points[points.length-1]];
  }
  for(const template of prepared.fills){const geometry=template.clone();geometry.translate(x,y,0);fills.push({geometry,completion:cursor,colour})}
 }
 for(const stroke of strokes){stroke.start/=cursor;stroke.end/=cursor}for(const travel of travels){travel.start/=cursor;travel.end/=cursor}for(const fill of fills)fill.completion/=cursor;
 return{strokes,travels,fills};
}
export async function createCreativePencil(shared:AboutUniforms){
 await yieldToBrowser();
 const writing=buildWriting(),group=new THREE.Group(),pose:WritingPose={x:36,y:180,lift:0,character:0,line:0,column:0,ink:true};
 const uniforms={...shared,uFrame:{value:new THREE.Vector3(0,0,1)},uWrite:{value:0},uAlpha:{value:0},uTip:{value:new THREE.Vector2(36,180)},uInclination:{value:.55}};
 const transform=`uniform vec3 uFrame;uniform vec2 uMouse,uResolution,uTip;uniform float uTime,uInteractionStrength,uPointerVelocity,uWrite,uAlpha,uInclination;varying float vAlpha,vGold;
 vec2 bend(vec2 p){vec2 screen=uFrame.xy+p*uFrame.z,delta=screen-uMouse;float influence=exp(-dot(delta,delta)/18000.);return p+delta/max(.1,uFrame.z)*influence*.025*uInteractionStrength;}
 vec4 project(vec2 p){vec2 screen=uFrame.xy+p*uFrame.z;return projectionMatrix*modelViewMatrix*vec4(screen.x-uResolution.x*.5,uResolution.y*.5-screen.y,0.,1.);}`;
 const fragment=`uniform vec3 uBrandGold;varying float vAlpha,vGold;void main(){if(vAlpha<.003)discard;gl_FragColor=vec4(mix(vec3(.88),uBrandGold,step(.95,vGold)),vAlpha);
#include <colorspace_fragment>
}`;
 const positions:number[]=[],progress:number[]=[],colours:number[]=[];
 for(const stroke of writing.strokes){const count=stroke.points.length/2;for(let i=0;i<count-1;i++)for(let k=0;k<2;k++){positions.push(stroke.points[(i+k)*2],stroke.points[(i+k)*2+1],0);progress.push(stroke.start+(stroke.end-stroke.start)*(i+k)/(count-1));colours.push(stroke.colour)}}
 const inkGeometry=new THREE.BufferGeometry();inkGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));inkGeometry.setAttribute('aProgress',new THREE.Float32BufferAttribute(progress,1));inkGeometry.setAttribute('aColour',new THREE.Float32BufferAttribute(colours,1));
 await yieldToBrowser();
 const inkMaterial=new THREE.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,vertexShader:`${transform}attribute float aProgress,aColour;void main(){gl_Position=project(bend(position.xy));vGold=aColour;vAlpha=uAlpha*(1.-smoothstep(uWrite-.00004,uWrite+.00004,aProgress))*.85;}`,fragmentShader:fragment});
 const ink=new THREE.LineSegments(inkGeometry,inkMaterial);ink.frustumCulled=false;group.add(ink);
 const fillPositions:number[]=[],fillCompletion:number[]=[],fillColours:number[]=[];
 for(const fill of writing.fills){const geometry=fill.geometry.toNonIndexed(),attr=geometry.getAttribute('position');for(let i=0;i<attr.count;i++){fillPositions.push(attr.getX(i),attr.getY(i),0);fillCompletion.push(fill.completion);fillColours.push(fill.colour)}geometry.dispose();fill.geometry.dispose()}
 const fillGeometry=new THREE.BufferGeometry();fillGeometry.setAttribute('position',new THREE.Float32BufferAttribute(fillPositions,3));fillGeometry.setAttribute('aCompletion',new THREE.Float32BufferAttribute(fillCompletion,1));fillGeometry.setAttribute('aColour',new THREE.Float32BufferAttribute(fillColours,1));
 await yieldToBrowser();
 const fillMaterial=new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,forceSinglePass:true,transparent:true,depthTest:false,depthWrite:false,vertexShader:`${transform}attribute float aCompletion,aColour;void main(){gl_Position=project(bend(position.xy));vGold=aColour;vAlpha=uAlpha*smoothstep(aCompletion-.0007,aCompletion,uWrite)*(aColour<.5?.6:1.);}`,fragmentShader:fragment});
 const fill=new THREE.Mesh(fillGeometry,fillMaterial);fill.frustumCulled=false;group.add(fill);
 const pencilPaths=[[[0,0],[-3,-13],[3,-13],[0,0]],[[-3,-13],[-10,-35],[10,-35],[3,-13]],[[-10,-35],[-10,-212],[-7,-222],[7,-222],[10,-212],[10,-35]],[[-3.4,-35],[-3.4,-216]],[[3.4,-35],[3.4,-216]],[[-10,-201],[10,-201]],[[-10,-207],[10,-207]],[[-10,-212],[10,-212]],[[-7,-222],[-7,-235],[7,-235],[7,-222]],[[-5,-229],[5,-229]]];
 const pencilPositions:number[]=[];for(const path of pencilPaths)for(let i=0;i<path.length-1;i++)pencilPositions.push(...path[i],0,...path[i+1],0);
 const pencilGeometry=new THREE.BufferGeometry();pencilGeometry.setAttribute('position',new THREE.Float32BufferAttribute(pencilPositions,3));
 const pencilMaterial=new THREE.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,vertexShader:`${transform}void main(){float angle=uInclination,s=sin(angle),c=cos(angle);vec2 tip=bend(uTip),p=tip+mat2(c,s,-s,c)*position.xy;gl_Position=project(p);vAlpha=uAlpha;vGold=1.;}`,fragmentShader:fragment});const pencil=new THREE.LineSegments(pencilGeometry,pencilMaterial);pencil.frustumCulled=false;group.add(pencil);group.renderOrder=5;
 return{group,writing,pose,uniforms,update(progress:number,left:number,top:number,width:number,alpha:number,time:number,reduced:boolean){uniforms.uFrame.value.set(left,top,width/600);uniforms.uWrite.value=reduced?1:progress;uniforms.uAlpha.value=alpha;writingPose(uniforms.uWrite.value,writing.strokes,writing.travels,pose);uniforms.uTip.value.set(pose.x,pose.y);uniforms.uInclination.value=.55+(reduced?0:Math.sin(time*.7)*.012+Math.max(-1,Math.min(1,(shared.uMouse.value.x-left-width/2)/width))*.045);group.visible=alpha>.002},dispose(){[inkGeometry,fillGeometry,pencilGeometry].forEach(g=>g.dispose());[inkMaterial,fillMaterial,pencilMaterial].forEach(m=>m.dispose())}};
}
