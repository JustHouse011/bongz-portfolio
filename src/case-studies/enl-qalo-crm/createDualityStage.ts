import * as T from 'three';
import type {ViewportImage} from '../types';
import type {DeviceStage,StageFrame} from '../../components/case-study/createDeviceStage';
import {ease} from '../../components/case-study/openingTimeline';
import {brand,picture} from './storyFiles';

/**
 * Duality, the approved opening (Phase 13.4, scene 01). The eNL and Qalo identities arrive on their own, become their two
 * real sign-in environments, slide together into the outline of the one shared shell, and the two real dashboards rise in it.
 * One world unit is one CSS pixel, so the choreography reads in screen terms. Same contract as the shared device stage:
 * the page loads, pauses and releases it in the same way, and it returns null without hardware WebGL.
 */
const shell:[number,number,number,number,number][]=[[12,12,256,876,22],[280,12,1148,66,16],[280,88,1148,62,16],[304,358,263,174,22],[583,358,263,174,22],[862,358,263,174,22],[1141,358,263,174,22],[304,665,1100,223,22]];
const brands={
 enl:{logo:'enl' as const,label:'BANKING SUPPORT',width:380,share:.34,glow:[.2,.3],edge:'#3a1658',mid:'#652d8d',core:'#7a3aa8',mint:0},
 qalo:{logo:'qalo' as const,label:'ECONOMIC GROWTH',width:270,share:.24,glow:[.7,.3],edge:'#4c1d50',mid:'#933f98',core:'#a650ab',mint:.55},
};
const vertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
/** One quad per panel: brand light and logo, the real sign-in page over it, a wipe and rounded corners. */
const panelFragment=`precision highp float;varying vec2 vUv;
uniform sampler2D uLogo,uShot;uniform vec2 uSize,uLogoSize,uLogoAt,uGlow;uniform vec4 uClip;uniform vec3 uEdge,uMid,uCore;uniform float uMint,uRadius,uShotMix,uLogoMix,uOpacity,uShotAspect;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 if(vUv.x<uClip.x||vUv.y<uClip.y||vUv.x>uClip.z||vUv.y>uClip.w)discard;
 vec2 px=vUv*uSize;float aspect=uSize.x/uSize.y;
 float d=length((vUv-uGlow)*vec2(aspect,1.)*.85);
 vec3 c=mix(uCore,uMid,smoothstep(0.,.45,d));c=mix(c,uEdge,smoothstep(.45,1.,d));
 c=mix(c,vec3(.549,.804,.671),uMint*(1.-smoothstep(0.,.6,length((vUv-vec2(.8,.25))*vec2(aspect,1.)))));
 vec2 lu=(px-uSize*uLogoAt)/uLogoSize+.5;
 if(lu.x>0.&&lu.x<1.&&lu.y>0.&&lu.y<1.){vec4 logo=texture2D(uLogo,lu);c=mix(c,logo.rgb,logo.a*uLogoMix);}
 vec2 cover=aspect>uShotAspect?vec2(1.,uShotAspect/aspect):vec2(aspect/uShotAspect,1.);
 c=mix(c,texture2D(uShot,vec2(vUv.x*cover.x,1.-(1.-vUv.y)*cover.y)).rgb,uShotMix);
 float a=1.-smoothstep(-.75,.75,box(px-uSize*.5,uSize*.5,uRadius));
 gl_FragColor=vec4(c,a*uOpacity);
 #include <colorspace_fragment>
}`;
const imageFragment=`precision highp float;varying vec2 vUv;uniform sampler2D uMap;uniform vec2 uSize;uniform float uRadius,uOpacity,uBright;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 px=vUv*uSize;vec3 c=texture2D(uMap,vUv).rgb*uBright;float a=1.-smoothstep(-.75,.75,box(px-uSize*.5,uSize*.5,uRadius));gl_FragColor=vec4(c,a*uOpacity);
#include <colorspace_fragment>
}`;

async function logoTexture(name:'enl'|'qalo',label:string){
 const image=new Image();image.decoding='async';image.src=brand(name);await image.decode();
 const width=1024,ratio=(image.naturalHeight||1)/(image.naturalWidth||1),logoHeight=width*ratio,height=Math.ceil(logoHeight+120);
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const c=canvas.getContext('2d')!;
 c.drawImage(image,0,0,width,logoHeight);
 await document.fonts.load("400 44px 'IBM Plex Mono'").catch(()=>undefined);
 c.fillStyle='rgba(255,255,255,.75)';c.font="400 44px 'IBM Plex Mono', ui-monospace, monospace";c.textAlign='center';c.textBaseline='alphabetic';
 if('letterSpacing' in c)(c as CanvasRenderingContext2D&{letterSpacing:string}).letterSpacing='5px';
 c.fillText(label,width/2,height-24);
 return{canvas,aspect:width/height};
}
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const seg=(p:number,a:number,b:number)=>clamp((p-a)/(b-a));
const smooth=(t:number)=>ease(0,1,t);
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
type Box={x:number;y:number;w:number;h:number;r:number};
const mix=(a:Box,b:Box,t:number):Box=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),w:lerp(a.w,b.w,t),h:lerp(a.h,b.h,t),r:lerp(a.r,b.r,t)});

export async function createDualityStage(host:HTMLElement,devices:ViewportImage[],signal:AbortSignal,onLoss:()=>void):Promise<DeviceStage|null>{
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});if(!gl)return null;
 const info=gl.getExtension('WEBGL_debug_renderer_info'),name=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'';
 const release=()=>gl.getExtension('WEBGL_lose_context')?.loseContext(),force=import.meta.env.DEV&&new URLSearchParams(location.search).has('forceWebgl');
 if(/SwiftShader|llvmpipe|Software|WARP|Basic Render/i.test(name)&&!force){release();return null}
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});renderer.setClearColor(0,0);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,1,20000),owned:{dispose:()=>void}[]=[],own=<R extends {dispose:()=>void}>(r:R)=>{owned.push(r);return r};
 let disposed=false;
 const lost=(event:Event)=>{event.preventDefault();if(!disposed)onLoss()};canvas.addEventListener('webglcontextlost',lost);
 const dispose=()=>{if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',lost);owned.forEach(r=>r.dispose());renderer.dispose();release();canvas.remove()};
 signal.addEventListener('abort',dispose,{once:true});
 try{
  const loader=new T.TextureLoader();
  const [enlShot,qaloShot,enlDash,qaloDash,enlLogo,qaloLogo]=await Promise.all([
   loader.loadAsync(picture('app-enl-signin')),loader.loadAsync(picture('app-qalo-signin')),loader.loadAsync(picture('fig-enl-overview')),loader.loadAsync(picture('fig-qalo-overview')),
   logoTexture('enl',brands.enl.label),logoTexture('qalo',brands.qalo.label)]);
  const textures=[enlShot,qaloShot,enlDash,qaloDash].map(own),logos=[enlLogo,qaloLogo].map(l=>({texture:own(new T.CanvasTexture(l.canvas)),aspect:l.aspect}));
  if(signal.aborted||disposed){dispose();return null}
  for(const t of[...textures,...logos.map(l=>l.texture)]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())}
  const quad=own(new T.PlaneGeometry(1,1)),color=(hex:string)=>new T.Color(hex).convertSRGBToLinear();
  const panels=(['enl','qalo'] as const).map((key,i)=>{const b=brands[key];
   const material=own(new T.ShaderMaterial({vertexShader:vertex,fragmentShader:panelFragment,transparent:true,depthWrite:false,uniforms:{
    uLogo:{value:logos[i].texture},uShot:{value:textures[i]},uSize:{value:new T.Vector2(1,1)},uLogoSize:{value:new T.Vector2(1,1)},uLogoAt:{value:new T.Vector2(.5,.5)},uGlow:{value:new T.Vector2(...b.glow)},uClip:{value:new T.Vector4(0,0,1,1)},
    uEdge:{value:color(b.edge)},uMid:{value:color(b.mid)},uCore:{value:color(b.core)},uMint:{value:b.mint},uRadius:{value:0},uShotMix:{value:0},uLogoMix:{value:1},uOpacity:{value:1},uShotAspect:{value:1440/900}}}));
   const mesh=new T.Mesh(quad,material);mesh.renderOrder=1;scene.add(mesh);return{mesh,material,brand:b,aspect:logos[i].aspect}});
  const dashes=[2,3].map(i=>{const material=own(new T.ShaderMaterial({vertexShader:vertex,fragmentShader:imageFragment,transparent:true,depthWrite:false,uniforms:{uMap:{value:textures[i]},uSize:{value:new T.Vector2(1,1)},uRadius:{value:12},uOpacity:{value:0},uBright:{value:1}}}));
   const mesh=new T.Mesh(quad,material);mesh.renderOrder=3;scene.add(mesh);return{mesh,material}});
  // The shared shell, measured on the 1440 × 900 overview, drawn as outlines that trace themselves.
  const outline=new T.Group();scene.add(outline);
  const lines=shell.map(([x,y,w,h,r])=>{const s=new T.Shape(),X=x-720,Y=450-y;
   s.moveTo(X+r,Y);s.lineTo(X+w-r,Y);s.quadraticCurveTo(X+w,Y,X+w,Y-r);s.lineTo(X+w,Y-h+r);s.quadraticCurveTo(X+w,Y-h,X+w-r,Y-h);s.lineTo(X+r,Y-h);s.quadraticCurveTo(X,Y-h,X,Y-h+r);s.lineTo(X,Y-r);s.quadraticCurveTo(X,Y,X+r,Y);
   const geometry=own(new T.BufferGeometry().setFromPoints(s.getPoints(6))),material=own(new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));
   const line=new T.Line(geometry,material);line.renderOrder=2;outline.add(line);return{line,count:geometry.attributes.position.count}});
  let width=1,height=1;
  const resize=()=>{width=host.clientWidth||1;height=host.clientHeight||1;renderer.setPixelRatio(Math.min(devicePixelRatio,width<700?2:1.75));renderer.setSize(width,height,false);
   camera.aspect=width/height;camera.position.set(0,0,height/2/Math.tan(T.MathUtils.degToRad(15)));camera.near=10;camera.far=camera.position.z*4;camera.updateProjectionMatrix()};
  const place=(mesh:T.Mesh,material:T.ShaderMaterial,b:Box)=>{const vw=width/100,vh=height/100,w=b.w*vw,h=b.h*vh;
   mesh.position.set(b.x*vw+w/2-width/2,height/2-(b.y*vh+h/2),0);mesh.scale.set(w,h,1);material.uniforms.uSize.value.set(w,h);material.uniforms.uRadius.value=b.r};
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function render({progress,entrance,pointerX,pointerY}:StageFrame){
   // Editorial text and brand imagery never share the screen. The pitch is read over the two brand fields alone; the
   // logos arrive only once it has gone (0.16), then the sign-in pages, the shared shell and the two dashboards follow.
   // With reduced motion the stage holds the opening composition: the fields behind the readable pitch, nothing else.
   const done=still(),p=done?0:progress,n=width<760,vw=width/100;
   const a=done?1:smooth(seg(entrance,0,.55)),b=done?1:Math.max(smooth(seg(entrance,.45,1)),smooth(seg(p,.03,.12)));
   const logoIn=smooth(seg(p,.16,.28)),c=smooth(seg(p,.3,.44)),d=smooth(seg(p,.46,.58)),e=smooth(seg(p,.62,.8)),f=smooth(seg(p,.82,.94));
   const E0={x:0,y:0,w:50,h:100,r:0},Q0={x:50,y:0,w:50,h:100,r:0};
   const E1=n?{x:8,y:10,w:84,h:36,r:16}:{x:7,y:20,w:41,h:58,r:18},Q1=n?{x:8,y:54,w:84,h:36,r:16}:{x:52,y:20,w:41,h:58,r:18};
   // The panels merge into the outline of the shared shell, which keeps the 1440 × 900 proportion of the real screens.
   const W=Math.min(width*(n?.9:.76),1100,height*.62*1.6),M={x:(width-W)/2/vw,y:(height-W/1.6)/2/(height/100),w:W/vw,h:W/1.6/(height/100),r:14};
   const fade=1-smooth(seg(p,.54,.66));
   panels.forEach(({mesh,material,brand:br,aspect},i)=>{
    const from=i?Q0:E0,to=i?Q1:E1,wipe=i?b:a,box=mix(mix(from,to,c),M,d);
    place(mesh,material,box);mesh.visible=wipe>.001&&fade>.001;
    // The wipe uncovers a panel that is already in place: eNL from the left, Qalo from the right.
    const u=material.uniforms,logoWidth=Math.min(br.share*width,br.width*(n?.8:1));
    u.uClip.value.set(i?1-wipe:0,0,i?1:wipe,1);u.uLogoSize.value.set(logoWidth,logoWidth/aspect);
    // Each logo is centred in its own half; by then the pitch has left the screen, so nothing can sit under it.
    u.uLogoAt.value.set(.5,.5);
    u.uShotMix.value=c*(1-d*.4);u.uLogoMix.value=logoIn*(1-c);// While the pitch is on screen the fields are dimmed, so white text stays legible over the pale Qalo light.
    u.uOpacity.value=fade*(1-.45*(1-logoIn));
   });
   const sOpacity=seg(p,.48,.52)*(1-smooth(seg(p,.64,.72)));
   outline.scale.setScalar(W/1440);outline.position.set(0,0,0);
   lines.forEach(({line,count},i)=>{(line.material as T.LineBasicMaterial).opacity=.55*sOpacity;line.geometry.setDrawRange(0,Math.ceil(count*smooth(seg(p,.49+i*.012,.62+i*.012))))});
   const dw=n?84:44;
   dashes.forEach(({mesh,material},i)=>{const w=dw*vw,h=w*.625,cx=(n?8:i?52:4)*vw+w/2,cy=(n?(i?62:34):50)*height/100;
    const slide=(i?1:-1)*lerp(n?30:12,0,e)*vw;mesh.position.set(cx+slide-width/2+pointerX*-14,height/2-cy+pointerY*10,i?-1:0);mesh.scale.set(w,h,1);
    mesh.rotation.y=n?0:(i?-1:1)*T.MathUtils.degToRad(lerp(18,9,e));
    material.uniforms.uSize.value.set(w,h);material.uniforms.uOpacity.value=e;material.uniforms.uBright.value=1-f*.2;mesh.visible=e>.001});
   renderer.render(scene,camera);return[];
  }
  resize();renderer.compile(scene,camera);
  if(signal.aborted||disposed)return null;
  host.append(canvas);return{render,resize,dispose};
 }catch(error){dispose();throw error}
}
