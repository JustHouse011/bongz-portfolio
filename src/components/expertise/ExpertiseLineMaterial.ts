import {Color,ShaderMaterial,Vector2,Vector3} from 'three';
import {expertiseGold} from '../../config/expertise';
export function expertiseLineMaterial(){return new ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{
 uMorph:{value:0},uTime:{value:0},uDraw:{value:0},uMotion:{value:1},uScale:{value:250},uCenter:{value:new Vector2()},uPointer:{value:new Vector2(9,9)},uPointerSpeed:{value:0},uVelocity:{value:0},uStage:{value:0},uNodeId:{value:-1},uNative:{value:0},uImpulse:{value:new Vector3(9,9,-100)},uGold:{value:new Color(expertiseGold)},
},vertexShader:`
attribute vec2 aFromStart,aFromEnd,aToStart,aToEnd;
attribute vec4 aFromMeta,aToMeta,aPivot,aLinks;attribute vec3 aRange;
uniform float uMorph,uTime,uDraw,uMotion,uScale,uVelocity,uStage,uPointerSpeed,uNodeId,uNative;
uniform vec2 uCenter,uPointer;uniform vec3 uImpulse;
varying float vAlpha,vWhite;
mat2 rotation(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
vec2 deform(vec2 p,vec2 pivot,float behaviour,float t){
 vec2 delta=p-uPointer;float influence=1./(1.+dot(delta,delta)*17.);
 if(behaviour<.5){p*=1.+sin(uTime*.73)*.006;p+=vec2(sin(p.y*7.+uTime*.55),cos(p.x*6.+uTime*.61))*.003;p+=delta*influence*.07;}
 else if(behaviour<1.5){float phase=pivot.x*7.+pivot.y*4.;p=pivot+rotation(sin(uTime*.49+phase)*.012)*(p-pivot);p+=vec2(sin(uTime*.51+phase),cos(uTime*.43+phase))*.009;}
 else if(behaviour<2.5){p=pivot+rotation(sin(uTime*.11)*.025)*(p-pivot);}
 else if(behaviour<3.5){p+=vec2(sin(p.x*5.+uTime*.6),cos(p.y*5.+uTime*.48))*.004;p-=delta*influence*(.12+uPointerSpeed*.04);
  if(behaviour>3.1&&behaviour<3.3){vec2 c1=behaviour<3.2?vec2(-.477,.003):vec2(-.36,-.75),c2=behaviour<3.2?vec2(.253,-.893):vec2(.11,-.077);float h1=1./(1.+dot(c1-uPointer,c1-uPointer)*24.),h2=1./(1.+dot(c2-uPointer,c2-uPointer)*24.);p+=3.*(1.-t)*(1.-t)*t*(uPointer-c1)*h1*.24+3.*(1.-t)*t*t*(uPointer-c2)*h2*.24;}
 }
 else if(behaviour<4.5){float h=1./(1.+dot(pivot-uPointer,pivot-uPointer)*10.);p=pivot+(p-pivot)*(1.+h*.065);p+=pivot*(h*.065+sin(uTime*.6+pivot.x*3.)*.004);}
 else if(behaviour<5.5){p+=vec2(sin(uTime*.6+pivot.y*2.),cos(uTime*.45+pivot.x*2.))*.003;p+=delta*influence*.018;}
 else if(behaviour<6.5){p+=vec2(sin(uTime*.55+p.y*3.),cos(uTime*.5+p.x*3.))*.002;p+=delta*influence*.10;}
 else if(behaviour<7.95){
  // Shared affine control drift keeps the curve, handles and node rings joined.
  if(behaviour>7.25&&behaviour<7.65){
   p.x*=1.+sin(uTime*.61)*.012;
   p.y+=sin(uTime*.53)*.008+p.x*sin(uTime*.47)*.009;
   float age=max(0.,uTime-uImpulse.z);p.y+=sin(age*4.)*exp(-age*2.)*.004;
  }
  vec2 tilt=length(uPointer)<2.5?clamp(uPointer,vec2(-1.),vec2(1.)):vec2(0.);
  p.x+=p.y*tilt.x*.014;p.y+=p.x*tilt.y*.009;
 }

 return p;
}
void main(){
 if(max(aFromMeta.w,aToMeta.w)<.5){gl_Position=vec4(2.,2.,2.,1.);vAlpha=0.;vWhite=0.;return;}
 float both=aFromMeta.w*aToMeta.w;
 float blend=both>.5?uMorph:aToMeta.w;
 vec4 meta=mix(aFromMeta,aToMeta,blend);vec2 pivot=mix(aPivot.xy,aPivot.zw,uMorph);
 vec2 start=mix(aFromStart,aToStart,blend),end=mix(aFromEnd,aToEnd,blend);
 vec2 normal=vec2(-(end-start).y,(end-start).x)/max(length(end-start),.00001);
 vec2 p=mix(start,end,position.x);float progress=mix(aRange.x,aRange.y,position.x);
 float phase=fract(aRange.z*.381966),draw=smoothstep(progress-.012,progress+.012,uDraw-meta.y*.025-phase*.04);
 if(both<.5){
  float stroke=aFromMeta.w>.5?1.-smoothstep(.38,.98,uMorph+phase*.07):smoothstep(.025,.66,uMorph-phase*.07);
  if(stroke<.001){gl_Position=vec4(2.,2.,2.,1.);vAlpha=0.;vWhite=0.;return;}
  draw*=smoothstep(progress-.012,progress+.012,stroke);
  p=pivot+(p-pivot)*mix(.94,1.,aFromMeta.w>.5?1.-uMorph:uMorph);
 }
 if(uMotion>.5){vec2 fromMotion=deform(p,pivot,aFromMeta.x,progress);p=both>.5&&abs(aFromMeta.x-aToMeta.x)>.01?mix(fromMotion,deform(p,pivot,aToMeta.x,progress),uMorph):fromMotion;}
 float width=meta.y<.5?mix(2.35,1.5,uNative):meta.y<1.5?mix(1.4,.75,uNative):meta.y<2.5?mix(.9,0.,uNative):mix(.6,0.,uNative);
 p=uCenter+p*uScale+normal*position.y*width*.5;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);
 float alpha=meta.y<.5?.98:meta.y<1.5?.82:meta.y<2.5?.43:.20;
 if(uNative>.5&&meta.y>1.5)alpha*=.38;
 if(meta.x>5.5&&meta.x<6.5&&uNodeId>=0.){
  vec2 links=mix(aLinks.xy,aLinks.zw,step(.5,uMorph));float related=1.-step(.1,min(abs(links.x-uNodeId),abs(links.y-uNodeId)));alpha*=mix(.22,1.,related);
 }
 // Path construction/retraction is independent of the outer spatial parent.
 float fromBulb=step(6.95,aFromMeta.x)*(1.-step(7.95,aFromMeta.x))*aFromMeta.w;
 float toBulb=step(6.95,aToMeta.x)*(1.-step(7.95,aToMeta.x))*aToMeta.w;
 float bulbWeight=both>.5?mix(fromBulb,toBulb,uMorph):max(fromBulb,toBulb);
 if(bulbWeight>.001){
  float kind=fromBulb>.5?aFromMeta.x:aToMeta.x;
  float entry=smoothstep(4.05,4.98,uStage),exit=smoothstep(5.02,5.85,uStage);
  float construction=smoothstep(0.,.48,entry)*(1.-smoothstep(.48,1.,exit));
  if(kind>7.05&&kind<7.25)construction=smoothstep(.15,.64,entry)*(1.-smoothstep(.35,.9,exit));
  if(kind>7.25&&kind<7.65)construction=smoothstep(.35,.82,entry)*(1.-smoothstep(.12,.68,exit));
  if(kind>7.65){float order=clamp((kind-7.7)/.2,0.,1.);construction=smoothstep(.64+order*.18,.80+order*.18,entry)*(1.-smoothstep(order*.08,.32+order*.08,exit));}
  float reveal=smoothstep(progress-.012,progress+.012,construction*1.04);
  draw*=mix(1.,reveal,bulbWeight);
  if(uMotion>.5){
   float energy=pow(max(0.,cos((progress-fract(uTime*.16))*6.283185)),18.);
   float breathing=.90+.10*sin(uTime*.85);
   if(kind>7.25&&kind<7.65)alpha*=mix(1.,.68+.32*energy,bulbWeight);
   if(kind>7.55)alpha*=mix(1.,breathing,bulbWeight);
  }
 }
 vAlpha=alpha*draw*max(aFromMeta.w,aToMeta.w);vWhite=meta.z;
}`,fragmentShader:`
precision highp float;uniform vec3 uGold;varying float vAlpha,vWhite;
void main(){if(vAlpha<.005)discard;gl_FragColor=vec4(mix(uGold,vec3(1.),vWhite),vAlpha);
#include <colorspace_fragment>
}`});}
