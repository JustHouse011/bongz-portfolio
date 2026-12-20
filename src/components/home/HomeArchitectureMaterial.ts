import {ShaderMaterial} from 'three';
import type {HomeUniforms} from './HomeShaders';
export function architecturalMaterial(uniforms:HomeUniforms){return new ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,vertexShader:`
 attribute vec3 aTarget;attribute float aPhase,aMatched,aFlow;uniform vec4 uPhotoRect,uNextRect;uniform vec2 uResolution,uMouse;uniform float uTime,uTransitionProgress,uBlueprintProgress,uInteractionStrength,uKind;varying float vAlpha;
 vec2 projectPoint(vec2 p,vec4 r){return r.xy+p*r.zw;}
 void main(){float t=uTransitionProgress; vec2 p=projectPoint(position.xy,uPhotoRect),target=projectPoint(aTarget.xy,uNextRect);float morph=smoothstep(.18,.85,t)*aMatched;p=mix(p,target,morph);vec2 d=(p-uMouse)/uResolution.y;float influence=exp(-dot(d,d)*16.)*uInteractionStrength;
 float idleFrequency=uKind<1.5?.22:(uKind<2.5?.38:(uKind<3.5?.31:.27));
 vec2 idle=vec2(sin(position.y*21.+uTime*idleFrequency+aPhase*3.),cos(position.x*18.-uTime*idleFrequency*.83+aPhase*2.))*(1.2+influence*4.);
 p+=idle;
 float lens=(1.-smoothstep(.1,.32,length(d)))*uBlueprintProgress;float transition=sin(t*3.14159265);float retract=1.-smoothstep(.35,.72,t);vAlpha=max(lens*.75,transition*.55)*mix(retract,1.,aMatched);float marker=pow(max(0.,1.-abs(fract(aPhase-uTime*.18)-.5)*12.),3.)*aFlow;vAlpha*=1.+marker*.5;if(aPhase>mix(1.,1.-t,step(.5,transition))&&aMatched<.5)vAlpha=0.;gl_Position=vec4(p.x/uResolution.x*2.-1.,1.-p.y/uResolution.y*2.,0.,1.);}
 `,fragmentShader:`uniform vec3 uBrandGold;varying float vAlpha;void main(){if(vAlpha<.005)discard;gl_FragColor=vec4(uBrandGold,vAlpha);
#include <colorspace_fragment>
}`});}
