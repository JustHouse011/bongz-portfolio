import {Color,ShaderMaterial,Vector2,Vector4} from 'three';
import {aboutGold} from './aboutMotion';
export function aboutUniforms(){return{uTime:{value:0},uMouse:{value:new Vector2(-2000,-2000)},uPointerVelocity:{value:0},uScroll:{value:0},uScrollVelocity:{value:0},uSectionProgress:{value:0},uInteractionStrength:{value:1},uResolution:{value:new Vector2(1,1)},uTransitionProgress:{value:0},uRippleStrength:{value:1},uBrandGold:{value:new Color(aboutGold)},uPortraitExit:{value:0},uFingerprintMix:{value:0},uRipples:{value:Array.from({length:4},()=>new Vector4(-2000,-2000,-100,0))}}}
export type AboutUniforms=ReturnType<typeof aboutUniforms>;
const shared=`uniform float uTime,uPointerVelocity,uScrollVelocity,uInteractionStrength,uRippleStrength;uniform vec2 uMouse,uResolution;uniform vec4 uRipples[4];
float ripple(vec2 p){float v=0.;for(int i=0;i<4;i++){if(uRipples[i].w>.5&&uTime-uRipples[i].z<5.){float age=max(0.,uTime-uRipples[i].z),d=length(p-uRipples[i].xy);v+=sin(d*.035-age*5.)*exp(-age*1.8-d*.0018);}}return v*uRippleStrength;}`;
export function aboutLineMaterial(sharedUniforms:AboutUniforms){return new ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{...sharedUniforms,uMorph:{value:0},uCenter:{value:new Vector2()},uScale:{value:240},uAlpha:{value:1},uDraw:{value:1.1},uMode:{value:0},uToolsRect:{value:new Vector4()},uToolsMask:{value:0},uPencilRect:{value:new Vector4()},uPencilMask:{value:0}},vertexShader:`
attribute vec2 aFromStart,aFromEnd,aToStart,aToEnd;attribute vec4 aFromMeta,aToMeta,aPivot;attribute vec3 aRange;
uniform float uMorph,uScale,uAlpha,uDraw,uMode,uSectionProgress,uPortraitExit,uFingerprintMix;uniform vec2 uCenter;${shared}
varying float vAlpha;varying float vWhite;varying vec2 vScreen;
vec2 warp(vec2 p,vec2 pivot,float mode,float t){
 float clock=uTime*uInteractionStrength;vec2 world=uCenter+p*uScale,pixel=vec2(world.x+uResolution.x*.5,uResolution.y*.5-world.y),screenDelta=pixel-uMouse,delta=vec2(screenDelta.x,-screenDelta.y);float influence=exp(-dot(delta,delta)/20000.);
 if(mode<1.){vec2 uv=vec2(p.x/(1023./1537.)*.5+.5,p.y*.5+.5);float face=smoothstep(.95,1.18,length((uv-vec2(.47,.76))/vec2(.18,.15)));float band=uv.y*18.;p.x+=sin(band*2.39996)*smoothstep(.12,.85,uPortraitExit)*.133*face;p.y+=sin(band*.7)*smoothstep(.12,.85,uPortraitExit)*.017*face;p+=vec2(sin(p.y*4.+clock*.43),cos(p.x*4.-clock*.36))*.003;
  p-=delta/uScale*influence*.08*uInteractionStrength;
 }else if(mode<2.5){float angle=sin(clock*.09+aRange.z*.6)*.018+uScrollVelocity*.007;float c=cos(angle),s=sin(angle);p=mat2(c,-s,s,c)*p;p+=delta/uScale*influence*.035*uInteractionStrength;}
 else if(mode<4.){p.y+=sin(p.x*4.+clock*.7+aRange.z*.2)*.016;p.x+=(p.x-pivot.x)*abs(uScrollVelocity)*.035;p+=delta/uScale*influence*.045*uInteractionStrength;}
 else if(mode<7.9){p*=1.+sin(clock*.47+aRange.z*.075)*.007;p.y+=sin(p.x*6.+clock*.4)*.006;p+=delta/uScale*influence*(.065+uPointerVelocity*.03)*uInteractionStrength;}
 if(mode<7.9)p+=normalize(delta+vec2(.01))*ripple(pixel)*.012*uInteractionStrength;
 return p;
}
void main(){
 float present=max(aFromMeta.w,aToMeta.w);if(present<.5){gl_Position=vec4(2.,2.,2.,1.);vAlpha=0.;vWhite=0.;return;}
 float both=aFromMeta.w*aToMeta.w,blend=both>.5?uMorph:aToMeta.w;vec4 meta=mix(aFromMeta,aToMeta,blend);
 if(uFingerprintMix>.999&&meta.x>6.5&&meta.x<7.9){gl_Position=vec4(2.,2.,2.,1.);vAlpha=0.;vWhite=0.;vScreen=vec2(0.);return;}
 float t=mix(aRange.x,aRange.y,position.x),phase=fract(aRange.z*.381966);vec2 pivot=mix(aPivot.xy,aPivot.zw,uMorph);
 vec2 a=mix(aFromStart,aToStart,blend),b=mix(aFromEnd,aToEnd,blend),p=mix(a,b,position.x);float stroke=uDraw;
 if(both<.5){stroke*=aFromMeta.w>.5?1.-smoothstep(.42,.99,uMorph+phase*.04):smoothstep(.01,.63,uMorph-phase*.025);if(stroke<.001){gl_Position=vec4(2.,2.,2.,1.);vAlpha=0.;vWhite=0.;vScreen=vec2(0.);return;}}
 float reveal=smoothstep(t-.012,t+.012,stroke);p=mix(warp(p,pivot,aFromMeta.x,t),warp(p,pivot,aToMeta.x,t),both>.5?uMorph:blend);
 vec2 normal=normalize(vec2(-(b-a).y,(b-a).x)+vec2(.000001));float width=meta.y<.5?1.7:meta.y<1.5?1.:.45;
 vec2 pixel=uCenter+p*uScale+normal*position.y*width*.5;vScreen=vec2(pixel.x+uResolution.x*.5,uResolution.y*.5-pixel.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(pixel,0.,1.);
 float alpha=meta.y<.5?.92:meta.y<1.5?.63:meta.y<2.5?.3:.12;if(meta.x>6.5&&meta.x<7.9)alpha*=1.-uFingerprintMix;if(meta.x>7.9)alpha*=1.-smoothstep(4.85,5.,uSectionProgress);vAlpha=alpha*reveal*uAlpha;vWhite=meta.z;
}`,fragmentShader:`uniform vec3 uBrandGold;uniform vec4 uToolsRect,uPencilRect;uniform float uToolsMask,uPencilMask;varying float vAlpha,vWhite;varying vec2 vScreen;void main(){float alpha=vAlpha;if(uToolsMask>.5){vec2 a=smoothstep(uToolsRect.xy-vec2(14.),uToolsRect.xy,vScreen),b=vec2(1.)-smoothstep(uToolsRect.zw,uToolsRect.zw+vec2(14.),vScreen);alpha*=1.-a.x*a.y*b.x*b.y*.97;}if(uPencilMask>.001){vec2 a=smoothstep(uPencilRect.xy-vec2(12.),uPencilRect.xy,vScreen),b=vec2(1.)-smoothstep(uPencilRect.zw,uPencilRect.zw+vec2(12.),vScreen);alpha*=1.-a.x*a.y*b.x*b.y*uPencilMask*.985;}if(alpha<.004)discard;gl_FragColor=vec4(mix(uBrandGold,vec3(1.),vWhite),alpha);
#include <colorspace_fragment>
}`})}
export function portraitMaterial(uniforms:AboutUniforms){return new ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{...uniforms,uImage:{value:null},uImageRect:{value:new Vector4()},uExit:{value:0},uOpacity:{value:1},uReveal:{value:1}},vertexShader:`
attribute float aPhotoBand;varying vec2 vUv,vOriginalUv,vBackgroundUv;varying vec4 vMasks;varying float vBackgroundAlpha;uniform vec4 uImageRect;uniform float uExit;${shared}
float ellipse(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.92,1.08,length((p-c)/r));}
float capsule(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return 1.-smoothstep(r*.8,r*1.1,length(p-a-d*t));}
void main(){
 vec2 sampleUv=uv,pixel=uImageRect.xy+vec2(uv.x,1.-uv.y)*uImageRect.zw;
 // The head, eyes and glasses are a broad protected region, including the feathered boundary.
 float protection=1.-smoothstep(.95,1.18,length((uv-vec2(.47,.76))/vec2(.18,.15)));
 vec2 delta=(pixel-uMouse)/max(uImageRect.zw,vec2(1.));delta.y=-delta.y;float proximity=exp(-dot(delta,delta)/.035),strength=(1.-protection)*uInteractionStrength;
 vec2 fluid=delta*proximity*(.14+uPointerVelocity*.09)+vec2(sin(uv.y*23.+uTime*.7),cos(uv.x*17.-uTime*.5))*.004*proximity*uPointerVelocity;
 sampleUv+=strength*(fluid+vec2(sin(uv.y*15.+uTime*.5),cos(uv.x*11.+uTime*.37))*.0015+ripple(pixel)*vec2(.013,.008));
 vBackgroundUv=uv+fluid*1.7*uInteractionStrength+vec2(sin(uTime*.21),cos(uTime*.19))*.002*uInteractionStrength;
 float separation=smoothstep(.12,.85,uExit)*strength;vec3 p=position;p.x+=sin(aPhotoBand*2.39996)*separation*.10;p.y+=(fract(aPhotoBand*.381966)-.5)*separation*.035;
 float head=ellipse(sampleUv,vec2(.47,.77),vec2(.163,.145)),suit=ellipse(sampleUv,vec2(.55,.48),vec2(.27,.235));
 suit=max(suit,capsule(sampleUv,vec2(.34,.63),vec2(.315,.36),.06));suit=max(suit,capsule(sampleUv,vec2(.73,.58),vec2(.67,.27),.07));suit=max(suit,capsule(sampleUv,vec2(.48,.32),vec2(.35,.19),.075));suit=max(suit,capsule(sampleUv,vec2(.61,.30),vec2(.56,.08),.065));
 float hands=max(ellipse(sampleUv,vec2(.345,.335),vec2(.045,.035)),ellipse(sampleUv,vec2(.66,.245),vec2(.046,.04)));vMasks=vec4(head,suit,hands,ellipse(sampleUv,vec2(.47,.755),vec2(.142,.118)));
 vBackgroundAlpha=.025*exp(-dot((uv-.5)*vec2(1.4,1.),(uv-.5)*vec2(1.4,1.))*14.);vUv=sampleUv;vOriginalUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,fragmentShader:`
varying vec2 vUv,vOriginalUv,vBackgroundUv;varying vec4 vMasks;varying float vBackgroundAlpha;uniform sampler2D uImage;uniform float uOpacity,uReveal;
void main(){
 vec4 image=texture2D(uImage,vUv);float grey=dot(image.rgb,vec3(.2126,.7152,.0722));
 // Subject-aware matte, not four blurred rectangular edge fades. All pixels still come from the original photograph.
 float foreground=max(max(vMasks.w,vMasks.x*(1.-smoothstep(.25,.48,grey))),max(vMasks.z*(1.-smoothstep(.35,.60,grey)),vMasks.y*(1.-smoothstep(.26,.46,grey))));float alpha=foreground+(1.-foreground)*vBackgroundAlpha;
 vec3 back=texture2D(uImage,vBackgroundUv).rgb*vec3(.8388,.8388,.7991),body=vec3(grey)*vec3(.8388,.8388,.7991);vec3 rgb=mix(back,body,foreground/max(alpha,.00001));
 // Phase 9.3.2: the prepared portrait is revealed bottom-up (the approved image reveal), never as an unmatted rectangle.
 float edge=uReveal*1.12,wipe=1.-smoothstep(edge-.12,edge,vOriginalUv.y);
 gl_FragColor=vec4(rgb,uOpacity*alpha*wipe);
#include <colorspace_fragment>
}`})}
export function fabricMaterial(uniforms:AboutUniforms){return new ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{...uniforms,uDark:{value:1},uConverge:{value:0},uFocus:{value:new Vector2()}},vertexShader:`${shared}
uniform float uSectionProgress,uScroll,uDark,uConverge;uniform vec2 uFocus;varying float vAlpha;
void main(){vec2 p=position.xy;float section=uSectionProgress;float t=uTime*.09*uInteractionStrength;
 float frequency=3.+sin(section*.7)*1.2;float warp=sin(p.x*2.+t+sin(p.y*2.7-t)*.5);
 float amplitude=.075+.035*sin(section*1.3);p.y+=sin(p.x*frequency+t+section*.6+warp*.35)*amplitude+sin(p.x*6.-t*.7)*.025;
 p.x+=sin(p.y*3.+t*.4)*.03+cos(p.y*5.-p.x*2.+t*.2)*.012;p.y+=sin(p.y*2.+section*.8)*.03;
 vec2 pixel=vec2((p.x*.5+.5)*uResolution.x,(.5-p.y*.5)*uResolution.y);vec2 delta=pixel-uMouse;
 p+=delta/uResolution*exp(-dot(delta,delta)/48000.)*.09*uInteractionStrength;p.y+=ripple(pixel)*.014*uInteractionStrength;
 vec2 focusDelta=uFocus-p;p+=focusDelta*exp(-dot(focusDelta,focusDelta)*.5)*uConverge*.22;gl_Position=vec4(p,0.,1.);vec2 protectedDelta=(p-uFocus)/vec2(.5,.75);vAlpha=(.035+.045*smoothstep(-.6,.9,p.x))*uDark*(1.-uConverge*1.25*exp(-dot(protectedDelta,protectedDelta)));
}`,fragmentShader:`uniform vec3 uBrandGold;varying float vAlpha;void main(){gl_FragColor=vec4(uBrandGold,vAlpha);
#include <colorspace_fragment>
}`})}
