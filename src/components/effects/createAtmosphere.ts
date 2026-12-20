import * as THREE from 'three';
import {subscribeHomeFrame} from '../home/HomeFrameScheduler';
import {homePolish} from '../../config/homePolish';
import {homeSignals} from '../home/HomeSignals';
import vertexShader from '../../shaders/smoke/smoke.vert.glsl?raw';
import fragmentShader from '../../shaders/smoke/smoke.frag.glsl?raw';
import noise from '../../shaders/smoke/noise.glsl?raw';
import {atmosphere,atmosphereResolution} from '../../config/atmosphere';

export interface SmokeMetrics {frames:number;time:number;width:number;height:number;layers:number;octaves:number;pixelBudget:number;cpuMilliseconds:number;activeSeconds:number;pointer:[number,number];scroll:number;renderer:string;}
export interface AtmosphereController {setActive:(active:boolean)=>void;dispose:()=>void;}
export async function createAtmosphere(surface:HTMLDivElement,hero:HTMLElement,onFailure:()=>void,signal?:AbortSignal):Promise<AtmosphereController>{
  const noop={setActive:()=>{},dispose:()=>{}};
  const mask=await new THREE.TextureLoader().loadAsync(atmosphere.mask).catch(()=>null);
  if(signal?.aborted){mask?.dispose();return noop;}
  if(!mask){onFailure();return noop;}
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false});
  if(!gl){mask.dispose();onFailure();return noop;}
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:false,powerPreference:innerWidth<600?'low-power':'default'});}catch{mask.dispose();gl.getExtension('WEBGL_lose_context')?.loseContext();onFailure();return noop;}
  renderer.setClearColor(0,0);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene(),camera=new THREE.Camera(),geometry=new THREE.PlaneGeometry(2,2);
  mask.colorSpace=THREE.NoColorSpace;mask.minFilter=THREE.LinearFilter;mask.magFilter=THREE.LinearFilter;mask.generateMipmaps=false;
  const uniforms={uPhotoRect:{value:new THREE.Vector4()},uTextRect:{value:new THREE.Vector4()},uSceneOpacity:{value:1},uHomeVelocity:{value:0},uHomeScrollVelocity:{value:0},uHomeBeam:{value:0},uTime:{value:4.3},uResolution:{value:new THREE.Vector2(1,1)},uPointer:{value:new THREE.Vector2(.5,.5)},uObjectPosition:{value:new THREE.Vector2(.5,.5)},uScrollProgress:{value:0},uLightIntensity:{value:atmosphere.lightIntensity},uReveal:{value:0},uPointerStrength:{value:0},uBeamY:{value:atmosphere.beamY},uImageAspect:{value:atmosphere.imageAspect},uSubjectMask:{value:mask},uLayer:{value:atmosphere.layers.map(layer=>new THREE.Vector4(layer.density,layer.opacity,layer.speed,layer.turbulence))},uDepth:{value:atmosphere.layers.map(layer=>new THREE.Vector2(layer.depth,layer.pointerInfluence))}};
  const material=new THREE.ShaderMaterial({vertexShader,fragmentShader:noise+'\n'+fragmentShader,uniforms:{...uniforms,uIntensity:{value:homePolish.intensity},uDiagnostic:{value:atmosphere.diagnostic?1:0},uScrollInfluence:{value:atmosphere.scrollInfluence}},transparent:true,depthTest:false,depthWrite:false,defines:{SMOKE_LAYERS:3,FBM_OCTAVES:4}});
  surface.dataset.smokeMode=atmosphere.diagnostic?'diagnostic':'cinematic';
  scene.add(new THREE.Mesh(geometry,material));
  const metrics:SmokeMetrics={frames:0,time:4.3,width:0,height:0,layers:3,octaves:4,pixelBudget:0,cpuMilliseconds:0,activeSeconds:0,pointer:[.5,.5],scroll:0,renderer:''};
  const context=renderer.getContext(),debug=context.getExtension('WEBGL_debug_renderer_info');metrics.renderer=debug?String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)):'unavailable';
  const software=/SwiftShader|llvmpipe|Software|WARP/i.test(metrics.renderer);
  if(import.meta.env.DEV)Object.assign(canvas,{__smokeMetrics:metrics,__smokeUniforms:uniforms});
  let disposed=false,failed=false,wanted=false,frame=0,lastTime=0,revealed=false,pixelBudget=0,lastAdapt=0,samples=0,frameSum=0;
  let targetX=.5,targetY=.5,targetStrength=0;
  let profile=atmosphere.desktop;
  const image=hero.querySelector<HTMLImageElement>('.hero-photo')!,home=hero.closest<HTMLElement>('.home-exhibition');
  let heroTop=0,heroHeight=1;
  let stopFrame:(()=>void)|undefined,layoutDirty=true,cachedImage=new DOMRect();
  const cacheLayout=()=>{const heroBox=hero.getBoundingClientRect();heroTop=heroBox.top+scrollY;heroHeight=heroBox.height||1;cachedImage=image.getBoundingClientRect();const text=hero.querySelector('.hero-content')?.getBoundingClientRect();if(text)uniforms.uTextRect.value.set(text.left,text.top,text.right,text.bottom);layoutDirty=false};
  const parsePosition=(value:string,axis:number)=>{const part=value.split(' ')[axis]??'50%';return part==='center' ? .5 : part==='left'||part==='top'?0:part==='right'||part==='bottom'?1:parseFloat(part)/100};
  const resolution=()=>{
    const width=surface.clientWidth,height=surface.clientHeight;
    layoutDirty=true;
    if(!width||!height)return;
    const selected=innerWidth<=600?atmosphere.mobile:innerWidth<=1024?atmosphere.tablet:atmosphere.desktop;
    if(profile!==selected||!pixelBudget){profile=selected;pixelBudget=software?Math.min(profile.pixels,innerWidth<=600?70000:innerWidth>=2400?45000:110000):profile.pixels;}
    const size=atmosphereResolution(width,height,pixelBudget,profile.maxWidth);renderer.setSize(size.width,size.height,false);
    uniforms.uResolution.value.set(width,height);
    const objectPosition=getComputedStyle(image).objectPosition;uniforms.uObjectPosition.value.set(parsePosition(objectPosition,0),parsePosition(objectPosition,1));
    const layers=innerWidth<=600?2:3;
    const octaves=software?2:profile.octaves;
    atmosphere.layers.forEach((layer,index)=>uniforms.uLayer.value[index].set(layer.density*profile.density*homePolish.smokeDepthGain[index],layer.opacity,layer.speed,layer.turbulence));
    if(material.defines.SMOKE_LAYERS!==layers||material.defines.FBM_OCTAVES!==octaves){material.defines={SMOKE_LAYERS:layers,FBM_OCTAVES:octaves};material.needsUpdate=true;}
    metrics.width=size.width;metrics.height=size.height;metrics.layers=layers;metrics.octaves=octaves;metrics.pixelBudget=pixelBudget;
    surface.dataset.renderSize=`${size.width}x${size.height}`;
  };
  const scroll=()=>{uniforms.uScrollProgress.value=Math.min(1,Math.max(0,(scrollY-heroTop)/heroHeight));metrics.scroll=uniforms.uScrollProgress.value;if(home?.dataset.homeEngine!=='webgl')layoutDirty=true};
  const pointer=(event:PointerEvent)=>{
    if(event.pointerType==='touch'||!matchMedia('(pointer:fine)').matches||innerWidth<=600)return;
    const box=surface.getBoundingClientRect();targetX=(event.clientX-box.left)/box.width;targetY=1-(event.clientY-box.top)/box.height;targetStrength=1;
  };
  const leave=()=>{targetX=.5;targetY=.5;targetStrength=0};
  const fail=()=>{failed=true;wanted=false;stop();onFailure();};
  renderer.debug.onShaderError=fail;
  const render=(timestamp:number)=>{
    if(disposed||failed||!wanted||document.hidden)return;
    const actualDelta=lastTime?(timestamp-lastTime)/1000:1/60,dt=Math.min(actualDelta,.1);lastTime=timestamp;
    uniforms.uTime.value+=actualDelta*homePolish.speed*(atmosphere.diagnostic?4:1);material.uniforms.uIntensity.value=homePolish.intensity;uniforms.uReveal.value=Math.min(1,uniforms.uReveal.value+actualDelta*.9);
    const damping=1-Math.exp(-dt*2.4);uniforms.uPointer.value.x+=(targetX-uniforms.uPointer.value.x)*damping;uniforms.uPointer.value.y+=(targetY-uniforms.uPointer.value.y)*damping;uniforms.uPointerStrength.value+=(targetStrength-uniforms.uPointerStrength.value)*damping;
    uniforms.uHomeVelocity.value=homeSignals.pointerVelocity;uniforms.uHomeScrollVelocity.value=homeSignals.scrollVelocity;uniforms.uHomeBeam.value=homeSignals.beam;
    const fixed=home?.dataset.homeEngine==='webgl'&&homeSignals.heroFrame.width>0;
    if(layoutDirty)cacheLayout();
    if(fixed){const r=homeSignals.heroFrame;uniforms.uPhotoRect.value.set(r.x,r.y,r.width,r.height);uniforms.uSceneOpacity.value=homeSignals.heroPresence;}else{const r=cachedImage,aspect=atmosphere.imageAspect,h=Math.max(r.width/aspect,r.height),w=h*aspect;uniforms.uPhotoRect.value.set(r.x+(r.width-w)*uniforms.uObjectPosition.value.x,r.y+(r.height-h)*(1-uniforms.uObjectPosition.value.y),w,h);uniforms.uSceneOpacity.value=1;}
    const begin=performance.now();try{renderer.render(scene,camera);}catch{fail();return;}if(failed)return;metrics.cpuMilliseconds+=performance.now()-begin;
    metrics.frames++;metrics.activeSeconds+=actualDelta;metrics.time=uniforms.uTime.value;metrics.pointer[0]=uniforms.uPointer.value.x;metrics.pointer[1]=uniforms.uPointer.value.y;
    if(!revealed){revealed=true;surface.dataset.smokeState='running';surface.classList.add('smoke-ready');}
    samples++;frameSum+=actualDelta;
    if(samples>=8&&timestamp-lastAdapt>2000){const minimum=software?45000:90000;if(frameSum/samples>.029&&pixelBudget>minimum){pixelBudget=Math.max(minimum,Math.floor(pixelBudget*.7));resolution();}lastAdapt=timestamp;samples=0;frameSum=0;}

  };
  const tick=(time:number)=>render(time*1000);
  function stop(){stopFrame?.();stopFrame=undefined;frame=0;lastTime=0;surface.dataset.smokeState=failed?'fallback':revealed?'paused':'ready'}
  // Phase 9.0.2: frames start only after an asynchronous compile and one invisible warm draw, so the
  // driver's draw-time shader build and the mask upload never land in a visible entrance frame.
  let warmed=false;
  const update=()=>{if(wanted&&warmed&&!document.hidden&&!disposed&&!failed){if(!frame){lastTime=0;layoutDirty=true;if(revealed)surface.dataset.smokeState='running';frame=1;stopFrame=subscribeHomeFrame(tick,30)}}else stop()};
  const lost=(event:Event)=>{event.preventDefault();fail()};
  const observer=new ResizeObserver(resolution);observer.observe(surface);
  window.addEventListener('resize',resolution);window.addEventListener('scroll',scroll,{passive:true});document.addEventListener('visibilitychange',update);hero.addEventListener('pointermove',pointer);hero.addEventListener('pointerleave',leave);canvas.addEventListener('webglcontextlost',lost);
  resolution();cacheLayout();scroll();surface.appendChild(canvas);surface.dataset.smokeState='ready';
  void renderer.compileAsync(scene,camera).then(()=>{if(disposed||failed)return;try{renderer.render(scene,camera);renderer.clear()}catch{fail();return}warmed=true;update()}).catch(()=>{if(!disposed){warmed=true;update()}});
  return{
    setActive:(value:boolean)=>{wanted=value;update()},
    dispose:()=>{if(disposed)return;disposed=true;wanted=false;stop();observer.disconnect();window.removeEventListener('resize',resolution);window.removeEventListener('scroll',scroll);document.removeEventListener('visibilitychange',update);hero.removeEventListener('pointermove',pointer);hero.removeEventListener('pointerleave',leave);canvas.removeEventListener('webglcontextlost',lost);geometry.dispose();material.dispose();mask.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();surface.dataset.smokeState='disposed'},
  };
}
