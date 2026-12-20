import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {spacedVectorPoints} from '../expertise/ExpertisePaths';
import type {AboutUniforms} from './AboutShaders';
import paths from './fingerprint-paths.json';
export function createCreativeFingerprint(shared:AboutUniforms){
 const position:number[]=[],ranges:number[]=[],normals:number[]=[],offsets:number[]=[],loader=new SVGLoader();
 for(const [ridge,source] of paths.entries())for(const path of loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${source.d}"/></svg>`).paths)for(const subpath of path.subPaths){const samples=Math.max(32,Math.min(180,Math.ceil(subpath.getLength()/3))),points=spacedVectorPoints(subpath,samples);for(let i=0;i<points.length-1;i++){const dx=points[i+1].x-points[i].x,dy=points[i+1].y-points[i].y,length=Math.max(.0001,Math.hypot(dx,dy));for(const offset of [-.35,0,.35])for(let k=0;k<2;k++){position.push((points[i+k].x-300)/300,(300-points[i+k].y)/300,0);ranges.push((i+k)/(samples-1),ridge/paths.length);normals.push(dy/length,dx/length);offsets.push(offset)}}}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('aRidge',new THREE.Float32BufferAttribute(ranges,2));geometry.setAttribute('aNormal',new THREE.Float32BufferAttribute(normals,2));geometry.setAttribute('aOffset',new THREE.Float32BufferAttribute(offsets,1));
 const uniforms={...shared,uCentre:{value:new THREE.Vector2()},uScale:{value:160},uDraw:{value:1},uAlpha:{value:0},uScanStart:{value:-10}};
 const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,vertexShader:`attribute vec2 aRidge,aNormal;attribute float aOffset;uniform vec2 uCentre,uMouse,uResolution;uniform float uTime,uScale,uDraw,uAlpha,uInteractionStrength,uPointerVelocity;uniform vec4 uRipples[4];varying float vAlpha,vY;void main(){
 vec2 p=position.xy,world=uCentre+p*uScale,screen=vec2(world.x+uResolution.x*.5,uResolution.y*.5-world.y),delta=screen-uMouse;
 float influence=exp(-dot(delta,delta)/13000.);vec2 local=vec2(delta.x,-delta.y)/max(uScale,1.);p+=local*influence*.085*uInteractionStrength;
 float clock=uTime*uInteractionStrength;p*=1.+sin(clock*.51)*.003;p.y+=sin(p.x*4.+clock*.43)*.003;
 for(int i=0;i<4;i++)if(uRipples[i].w>.5&&uTime-uRipples[i].z<4.){float age=max(0.,uTime-uRipples[i].z),d=length(screen-uRipples[i].xy);p+=normalize(local+vec2(.001))*sin(d*.04-age*5.)*exp(-age*1.8-d*.002)*.014*uInteractionStrength;}
 gl_Position=projectionMatrix*modelViewMatrix*vec4(uCentre+p*uScale+aNormal*aOffset,0.,1.);float drawing=clamp(uDraw*1.45-aRidge.y*.35,0.,1.1);vAlpha=(1.-smoothstep(drawing-.012,drawing+.012,aRidge.x))*uAlpha;vY=position.y;
}`,fragmentShader:`uniform vec3 uBrandGold;uniform float uTime,uScanStart;varying float vAlpha,vY;void main(){float age=uTime-uScanStart,scan=exp(-pow((vY-(1.-age*1.2))*14.,2.))*step(0.,age)*(1.-step(1.8,age));float alpha=vAlpha*(.82+scan*.18);if(alpha<.004)discard;gl_FragColor=vec4(uBrandGold,alpha);
#include <colorspace_fragment>
}`});
 const mesh=new THREE.LineSegments(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=4;let active=false;
 return{mesh,uniforms,update(x:number,y:number,scale:number,draw:number,alpha:number,time:number){uniforms.uCentre.value.set(x,y);uniforms.uScale.value=scale;uniforms.uDraw.value=draw;uniforms.uAlpha.value=alpha;if(alpha>.5&&!active){uniforms.uScanStart.value=time;active=true}else if(alpha<.1)active=false;mesh.visible=alpha>.002},dispose(){geometry.dispose();material.dispose()}};
}
