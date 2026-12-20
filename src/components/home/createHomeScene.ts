import {yieldToBrowser} from '../../lib/renderPreparation';
import * as THREE from 'three';
import {subscribeHomeFrame} from './HomeFrameScheduler';
import {photographicBlend} from '../../config/homePolish';
import {homeArtworks,coverRect} from '../../config/homeEffects';
import {homePointer} from './HomePointerController';
import {homeUniforms,photographMaterial} from './HomeShaders';
export interface HomeSceneController {dispose:()=>void;}
import {homeSignals} from './HomeSignals';
import {chapterTimeline} from './HomeScrollTimeline';
import {cinematicFrame} from './cinematicFrame';
import {textureTarget,photographBitmap,photographTexture,parseSrcset,chooseVariant,type TextureTarget,type ImageCandidate} from './homeTextures';
export async function createHomeScene(host:HTMLElement,root:HTMLElement,paused:()=>boolean,signal:AbortSignal):Promise<HomeSceneController>{
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:false});if(!gl)throw Error('WebGL unavailable');
 const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:false,powerPreference:'high-performance'});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 const debug=gl.getExtension('WEBGL_debug_renderer_info'),rendererName=debug?String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)):'unavailable',software=/swiftshader|llvmpipe|software/i.test(rendererName);
 let disposed=false,failed=false,width=innerWidth,height=innerHeight,time=performance.now()/1000,lastScroll=scrollY,scrollVelocity=0;const quality=1;
 let drawn=false,warmFrame=false,lastCoveredCheck=0;
 const pointer=homePointer(root),camera=new THREE.Camera(),quad=new THREE.PlaneGeometry(2,2),loader=new THREE.TextureLoader();
 const entries=homeArtworks.map((art,index)=>{
  const section=root.querySelector<HTMLElement>(`#${art.id}`)!,image=section.querySelector<HTMLImageElement>(index?'.project-background img':'.hero-photo')!,uniforms=homeUniforms(),scene=new THREE.Scene(),material=photographMaterial(uniforms,software),mesh=new THREE.Mesh(quad,material);
  uniforms.uPortrait.value=index===0?1:0;uniforms.uKind.value=index;uniforms.uAspect.value=art.aspect;scene.add(mesh);
  const reload=()=>{};
  return{art,section,image,uniforms,scene,material,mesh,reload,native:null as HTMLImageElement|null,sourceVersion:0,sourceUrl:'',natural:[0,0] as [number,number],target:null as TextureTarget|null,bitmap:null as ImageBitmap|null,uploaded:false,failed:false,ready:false,rendered:false,textures:[] as THREE.Texture[],rect:new THREE.Vector4(),top:0,bottom:0,explosion:0};
 });
 root.dataset.homeTier=software?'native-composite':'full-texture';
 const metrics={tier:software?'native-composite':'full-texture',frames:0,time,renderer:rendererName,cpuMilliseconds:0,activeSeconds:0,activeProject:0,scrollVelocity:0,pointer:[0,0],blueprint:0,explosion:0,transition:0,drawCalls:0,textures:0,geometries:0,paused:false,loaded:0,quality:1,chapter:0,chapterProgress:0};
 if(import.meta.env.DEV)Object.assign(canvas,{__homeMetrics:metrics,__homeEntries:entries});
 const fail=()=>{if(disposed)return;failed=true;canvas.style.visibility='hidden';entries.forEach(e=>{if(e.native)e.native.style.display='none';delete e.section.dataset.homeSurface});host.style.setProperty('--home-atmosphere','0');root.dataset.homeEngine='fallback';};renderer.debug.onShaderError=(context,program,vertex,fragment)=>{if(import.meta.env.DEV)console.error('Home shader:',context.getProgramInfoLog(program),context.getShaderInfoLog(vertex),context.getShaderInfoLog(fragment));fail()};
 const lost=(event:Event)=>{event.preventDefault();fail()};canvas.addEventListener('webglcontextlost',lost);
 // Phase 9.0.2 photograph pipeline: decode the SAME URL the DOM image selected (HTTP cache, no extra
 // download), size it to what the canvas can show, and upload from a pre-flipped ImageBitmap. The
 // bitmap upload is byte-identical to the previous HTMLImageElement flipY upload but ~10x cheaper.
 const anisotropy=software?1:Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const canvasSize=()=>{const ratio=renderer.getPixelRatio();return[Math.round(width*ratio),Math.round(height*ratio)] as const};
 type Prepared={url:string;native:HTMLImageElement;texture:THREE.Texture;bitmap:ImageBitmap|null;target:TextureTarget};
 // Only the hero breathes (<=0.55% zoom); project framing is static, so projects are sized to exact cover.
 const zoomFor=(entry:typeof entries[number])=>entry.art.personality==='portrait'?1.01:1;
 // Candidates from the srcset that is actually active for this image (<source media> first, then <img>).
 const candidatesFor=(image:HTMLImageElement):ImageCandidate[]=>{let srcset=image.srcset;const picture=image.parentElement;if(picture instanceof HTMLPictureElement)for(const source of picture.querySelectorAll('source')){if(!source.media||matchMedia(source.media).matches){srcset=source.srcset;break}}return parseSrcset(srcset)};
 const photograph=async(url:string,zoom:number,candidates:ImageCandidate[]):Promise<Prepared>=>{const native=new Image();native.decoding='async';native.src=url;await native.decode();
  const [canvasWidth,canvasHeight]=canvasSize(),need=textureTarget(native.naturalWidth,native.naturalHeight,canvasWidth,canvasHeight,{zoom,maxSize:renderer.capabilities.maxTextureSize});
  // Texture source: the smallest pre-generated variant covering the canvas (a cache hit when it equals the DOM choice).
  const variant=software?null:need.resized?chooseVariant(candidates,need.width)?.url??url:url;
  const encoded=variant?await fetch(variant).then(response=>response.ok?response.blob():null).catch(()=>null):null,bitmap=encoded?await photographBitmap(encoded):null;
  const target:TextureTarget=bitmap?{width:bitmap.width,height:bitmap.height,resized:bitmap.width<native.naturalWidth}:{width:native.naturalWidth,height:native.naturalHeight,resized:false};
  return{url,native,texture:photographTexture(bitmap??native,anisotropy),bitmap,target}};
 const release=(prepared:Prepared)=>{prepared.texture.dispose();prepared.bitmap?.close()};
 const adopt=(entry:typeof entries[number],prepared:Prepared)=>{const index=entry.textures.indexOf(entry.uniforms.uImage.value);if(index>=0){entry.textures[index].dispose();entry.textures.splice(index,1)}entry.bitmap?.close();entry.textures.push(prepared.texture);entry.uniforms.uImage.value=prepared.texture;entry.bitmap=prepared.bitmap;entry.target=prepared.target;entry.sourceUrl=prepared.url;entry.natural=[prepared.native.naturalWidth,prepared.native.naturalHeight];const native=prepared.native;native.className='home-native-image';native.alt='';native.draggable=false;native.setAttribute('aria-hidden','true');native.style.display='none';host.append(native);entry.native?.remove();entry.native=native};
 const refresh=(entry:typeof entries[number],force:boolean)=>{if(!entry.ready||disposed)return;const url=entry.image.currentSrc||entry.image.src;if(!force&&entry.sourceUrl===url)return;const version=++entry.sourceVersion;void photograph(url,zoomFor(entry),candidatesFor(entry.image)).then(prepared=>{if(disposed||version!==entry.sourceVersion){release(prepared);return;}adopt(entry,prepared);if(!software){const index=queue.indexOf(entry);if(index>=0)queue.splice(index,1);enqueue(entry)}}).catch(()=>{})};
 const resize=()=>{width=innerWidth;height=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,software?Math.min(1,Math.sqrt(1500000/(width*height))):1.5)*quality);renderer.setSize(width,height);entries.forEach(e=>e.uniforms.uResolution.value.set(width,height));if(!software){const [canvasWidth,canvasHeight]=canvasSize();for(const e of entries)if(e.ready&&e.target?.resized&&textureTarget(e.natural[0],e.natural[1],canvasWidth,canvasHeight,{zoom:zoomFor(e),maxSize:renderer.capabilities.maxTextureSize}).width>e.target.width*1.03)refresh(e,true)}};
 // Phase 9.0.2: readiness is a resource state, not a rendering side effect. It is published
 // whenever preparation completes and on every scheduler frame (including covered frames), so an
 // active transition overlay can never trap the destination in 'loading'.
 const prepared=(entry:typeof entries[number]|undefined)=>!entry||entry.failed||entry.ready&&(software||entry.uploaded);
 const publishReadiness=()=>{if(disposed||failed)return;const chapter=chapterTimeline(scrollY,height,entries.length).chapter,required=entries[chapter];
  // data-home-engine keeps its original visual meaning (CSS hands the photograph to the native layer).
  const state=required?.ready?'webgl':'loading';if(root.dataset.homeEngine!==state)root.dataset.homeEngine=state;
  // data-home-prepared: the visible chapter and its first cross-fade partner are already on the GPU.
  const ready=state==='webgl'&&prepared(required)&&prepared(entries[chapter+1])?'true':'false';if(root.dataset.homePrepared!==ready)root.dataset.homePrepared=ready};
 // Phase 9.0.2 controlled GPU preparation: one photograph upload per idle period, in section order,
 // never within 350 ms of user input or while the page is still scrolling. A started upload cannot be
 // interrupted, so each one is first made cheap (sized ImageBitmap, ~20-60 ms on Intel UHD).
 let lastInput=-1e9,pumpHandle=0,pumpIdle=false;const queue:(typeof entries[number])[]=[];
 const markInput=()=>{lastInput=performance.now()};const inputEvents=['wheel','touchstart','touchmove','pointerdown','keydown'] as const;inputEvents.forEach(type=>window.addEventListener(type,markInput,{passive:true,capture:true}));
 const cancelPump=()=>{if(!pumpHandle)return;if(pumpIdle&&'cancelIdleCallback' in window)cancelIdleCallback(pumpHandle);else clearTimeout(pumpHandle);pumpHandle=0};
 const schedulePump=(delay=0)=>{if(pumpHandle||disposed||!queue.length)return;const run=()=>{pumpHandle=0;pump()};if(!delay&&'requestIdleCallback' in window){pumpIdle=true;pumpHandle=requestIdleCallback(run,{timeout:600})}else{pumpIdle=false;pumpHandle=window.setTimeout(run,delay||50)}};
 const pump=()=>{if(disposed||failed||!queue.length)return;const covered=document.documentElement.dataset.creativeEngine==='active';if(!covered&&(performance.now()-lastInput<350||scrollVelocity>.02)){schedulePump(200);return}
  const entry=queue.shift()!;if(!entry.uploaded&&!entry.failed){for(const texture of entry.textures)renderer.initTexture(texture);entry.uploaded=true;entry.bitmap?.close();entry.bitmap=null;publishReadiness()}schedulePump()};
 const enqueue=(entry:typeof entries[number])=>{if(software){entry.uploaded=true;return}entry.uploaded=false;queue.push(entry);schedulePump()};
 const load=async(entry:typeof entries[number])=>{
  entry.image.loading='eager';await entry.image.decode();if(disposed||signal.aborted)return;
  // A srcset DOM image reports density-corrected natural dimensions; the prepared photograph decodes
  // a separate no-srcset image from the SAME selected URL so GPU storage uses real pixels.
  const prepared=await photograph(entry.image.currentSrc||entry.image.src,zoomFor(entry),candidatesFor(entry.image));if(disposed||signal.aborted){release(prepared);return;}adopt(entry,prepared);
  if(entry.art.personality==='portrait'){const depth=await loader.loadAsync('/images/hero/Bongz-subject-mask.png');if(disposed||signal.aborted){depth.dispose();return;}entry.textures.push(depth);entry.uniforms.uDepthMap.value=depth;}
  await renderer.compileAsync(entry.scene,camera);if(disposed||signal.aborted)return;entry.ready=true;entry.section.dataset.homeSurface='ready';metrics.loaded++;enqueue(entry);publishReadiness();if(entry===entries[0]){lastScroll=scrollY;scrollVelocity=0;warmFrame=true;tick(0,16.667);warmFrame=false}
 };
 const tick=(_seconds:number,delta:number)=>{
  if(disposed||failed)return;const covered=!warmFrame&&(paused()||document.hidden||document.documentElement.dataset.creativeEngine==='active');metrics.paused=covered;if(covered){const now=performance.now();if(root.dataset.homePrepared!=='true'&&now-lastCoveredCheck>100){lastCoveredCheck=now;publishReadiness()}return;}
  const begin=performance.now(),actualDelta=delta/1000||.016,dt=Math.min(.07,actualDelta);time+=actualDelta;pointer.update(dt);const sv=Math.min(3,Math.abs(scrollY-lastScroll)/Math.max(1,dt*height));scrollVelocity+=(sv-scrollVelocity)*(1-Math.exp(-dt*8));lastScroll=scrollY;
  homeSignals.pointerVelocity=pointer.velocity;homeSignals.scrollVelocity=scrollVelocity;homeSignals.beam=pointer.strength;homeSignals.time=time;
  renderer.setScissorTest(false);let calls=0;
  const timeline=chapterTimeline(scrollY,height,entries.length);
  metrics.chapter=timeline.chapter;metrics.chapterProgress=timeline.localProgress;
  const i=timeline.chapter,e=entries[i],next=timeline.incoming===null?undefined:entries[timeline.incoming];
  const chapterText=String(i),progressText=timeline.localProgress.toFixed(4),transitionText=timeline.transition.toFixed(4);if(root.dataset.homeChapter!==chapterText)root.dataset.homeChapter=chapterText;if(root.dataset.homeChapterProgress!==progressText)root.dataset.homeChapterProgress=progressText;if(root.dataset.homeTransition!==transitionText)root.dataset.homeTransition=transitionText;
  if(e?.ready){
   const u=e.uniforms,exit=timeline.transition;
   const fit=cinematicFrame(width,height,e.art.aspect,0,pointer.pointer.x,pointer.pointer.y,pointer.strength,i===0);
   u.uTime.value=time;u.uMouse.value.copy(pointer.pointer);u.uPointerVelocity.value=pointer.velocity;u.uScroll.value=scrollY;u.uScrollVelocity.value=scrollVelocity;u.uSectionProgress.value=timeline.localProgress;u.uPhotoRect.value.set(fit.x,fit.y,fit.width,fit.height);u.uInteractionStrength.value=pointer.strength;
   for(const entry of entries)if(entry.native){const show=entry===e||software&&entry===next;if((entry.native.style.display!=='none')!==show)entry.native.style.display=show?'block':'none'}
   if(e.native){e.native.style.transform=`translate3d(${fit.offsetX}px,${fit.offsetY}px,0) scale(${fit.zoom})`;e.native.style.opacity='1';e.native.style.zIndex='0'}
   const feather=Math.max(0,Math.min(1,(exit-.12)/.76)),a=feather*feather*(3-2*feather),b=Math.max(0,Math.min(1,(a-.42+.28)/.56));homeSignals.heroPresence=i===0?1-b*b*(3-2*b):0;Object.assign(homeSignals.heroFrame,fit);host.style.setProperty('--home-atmosphere',String(homeSignals.heroPresence));
   const aim=pointer.strength;
   u.uExplosionProgress.value=0;u.uBlueprintProgress.value=0;u.uTransitionProgress.value=next?.ready?exit:0;
   u.uPointerVelocity.value=Math.min(.35,aim*.35);
   for(let r=0;r<4;r++)u.uRipples.value[r].copy(pointer.ripples[r]);
   if(next?.ready){const nextFit=coverRect({x:0,y:0,width,height},next.art.aspect,[.5,.5]);u.uNext.value=next.uniforms.uImage.value;u.uNextRect.value.set(nextFit.x,nextFit.y,nextFit.width,nextFit.height);u.uHasNext.value=1;}else{u.uNextRect.value.set(fit.x,fit.y,fit.width,fit.height);u.uHasNext.value=0;}
   const nativeReady=e.native?.complete&&e.native.naturalWidth>0;
   if(software&&next?.ready&&next.native){next.native.style.transform='none';next.native.style.opacity=String(photographicBlend(exit));next.native.style.zIndex='1'}
   e.mesh.visible=!software&&(exit>.001||!nativeReady);if(e.mesh.visible){renderer.clear();renderer.render(e.scene,camera);calls+=renderer.info.render.calls;drawn=true;}else if(drawn){renderer.clear();drawn=false;}e.rendered=true;if(e.section.dataset.homeSurface!=='ready')e.section.dataset.homeSurface='ready';
   metrics.blueprint=u.uBlueprintProgress.value;metrics.explosion=e.explosion;metrics.transition=exit;metrics.activeProject=i;
  }
  if(!e?.ready){entries.forEach(e=>{if(e.native)e.native.style.display='none'});host.style.setProperty('--home-atmosphere','0');if(drawn){renderer.clear();drawn=false;}}publishReadiness();metrics.frames++;metrics.time=time;metrics.activeSeconds+=actualDelta;metrics.pointer[0]=pointer.pointer.x;metrics.pointer[1]=pointer.pointer.y;metrics.scrollVelocity=scrollVelocity;metrics.cpuMilliseconds+=performance.now()-begin;metrics.drawCalls=calls;metrics.textures=renderer.info.memory.textures;metrics.geometries=renderer.info.memory.geometries;metrics.quality=quality;

 };
 entries.forEach(entry=>{entry.reload=()=>refresh(entry,false);entry.image.addEventListener('load',entry.reload);});
 resize();host.append(canvas);root.dataset.homeEngine='loading';window.addEventListener('resize',resize);const unsubscribe=subscribeHomeFrame(tick,10);
 const start=chapterTimeline(scrollY,height,entries.length).chapter,order=[...entries.slice(start,start+2),...entries.slice(0,start),...entries.slice(start+2)];
 void(async()=>{for(const entry of order){await yieldToBrowser();if(disposed||signal.aborted)return;await load(entry).catch(()=>{entry.ready=false;entry.failed=true;delete entry.section.dataset.homeSurface;if(entry===entries[0])fail();else publishReadiness()})}})();
 const dispose=()=>{if(disposed)return;disposed=true;cancelPump();queue.length=0;inputEvents.forEach(type=>window.removeEventListener(type,markInput,{capture:true}));unsubscribe();pointer.dispose();window.removeEventListener('resize',resize);canvas.removeEventListener('webglcontextlost',lost);quad.dispose();entries.forEach(e=>{delete e.section.dataset.homeSurface;e.image.removeEventListener('load',e.reload);e.native?.remove();e.bitmap?.close();e.material.dispose();e.textures.forEach(t=>t.dispose())});renderer.dispose();renderer.forceContextLoss();canvas.remove();host.style.removeProperty('--home-atmosphere');delete root.dataset.homeEngine;delete root.dataset.homePrepared;delete root.dataset.homeTier;homeSignals.heroPresence=1;homeSignals.heroFrame.width=0;homeSignals.beam=0;homeSignals.pointerVelocity=0;homeSignals.scrollVelocity=0;};
 signal.addEventListener('abort',dispose,{once:true});return{dispose};
}
