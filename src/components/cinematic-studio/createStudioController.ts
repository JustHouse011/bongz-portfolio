import gsap from 'gsap';
import {studioTimeline,ease,qualityProfile,defaultStudioSettings,type StudioSettings,type RenderQuality,type StudioMetrics} from './studioModel';
import type {StudioProduct} from './createStudioProduct';
export interface StudioController {configure:(patch:Partial<StudioSettings>)=>void;dispose:()=>void;metrics:StudioMetrics;}
export async function createStudioController(root:HTMLElement,host:HTMLDivElement,signal:AbortSignal,onTier:(tier:RenderQuality)=>void):Promise<StudioController>{
 const module=await import('./createStudioProduct');if(signal.aborted)throw new Error('Aborted');
 const gpu=module.probeStudioGPU(),settings={...defaultStudioSettings};
 let tier:RenderQuality=!gpu.available||gpu.software?'fallback':innerWidth<700?'balanced':/NVIDIA|AMD|Apple M|Radeon|GeForce/i.test(gpu.renderer)?'high':'balanced';
 const metrics:StudioMetrics={renderer:gpu.renderer,software:gpu.software,requested:'auto',quality:tier,ticks:0,renders:0,progress:0,heroVisible:true,productVisible:false,paused:false,disposed:false,contextCount:0,textureCount:0,geometryCount:0,drawCalls:0,triangles:0,pixelRatio:0,entrance:0,tickIntervals:[],renderIntervals:[],cpuCallbacks:[]};
 const image=root.querySelector<HTMLImageElement>('.studio-portrait')!,smoke=[...root.querySelectorAll<HTMLElement>('.studio-smoke-plane')];
 let product:StudioProduct|undefined,resourceAbort:AbortController|undefined,generation=0,disposed=false,time=0,intro=0,last=0,lastRender=0,lastPanel=0,px=0,py=0,targetX=0,targetY=0,productFailed=false;
 const diagnostic={settings,photoFrozen:false,metrics,faceRect:()=>{
  const r=image.getBoundingClientRect(),w=Math.max(r.width,r.height*4000/2251),h=w*2251/4000,x=r.x+(r.width-w)/2,y=r.y+(r.height-h)/2;
  return{x:Math.ceil(x+w*.445),y:Math.ceil(y+h*.16),width:Math.floor(w*.06),height:Math.floor(h*.15)};
 }};
 Object.assign(root,{__studioMetrics:metrics,__studioReview:diagnostic});
 function select(next:RenderQuality){tier=next;metrics.quality=next;if(next==='fallback'){metrics.drawCalls=0;metrics.triangles=0}root.dataset.quality=next;root.dataset.productMode=next==='fallback'?'css':'loading';root.style.setProperty('--smoke-layers',String(qualityProfile(next).layers));onTier(next)}
 async function rebuild(next:RenderQuality){const current=++generation;resourceAbort?.abort();product?.dispose();product=undefined;metrics.contextCount=0;metrics.pixelRatio=0;lastRender=0;select(next);
  if(next==='fallback'||disposed)return;const abort=new AbortController();resourceAbort=abort;
  try{const value=await module.createStudioProduct(host,next,metrics,abort.signal,()=>{productFailed=true;void rebuild('fallback')});if(disposed||current!==generation){value.dispose();return}product=value;root.dataset.productMode='webgl';}
  catch{if(!disposed&&current===generation){productFailed=true;select('fallback')}}
 }
 function frame(){product?.resize()}
 function pointer(e:PointerEvent){if(e.pointerType==='touch')return;targetX=e.clientX/innerWidth-.5;targetY=e.clientY/innerHeight-.5}
 function leave(){targetX=targetY=0}
 const sample=(list:number[],v:number)=>{list.push(v);if(list.length>600)list.shift()};
 function tick(){if(disposed||document.hidden)return;const now=performance.now(),start=now;if(document.documentElement.dataset.creativeEngine==='active'||root.dataset.reviewBlocked==='true'){last=0;product?.suspend();metrics.paused=true;return}
  metrics.paused=false;const elapsed=last?(now-last)/1000:1/60;if(last)sample(metrics.tickIntervals,now-last);last=now;const dt=settings.freeze?0:Math.min(.1,elapsed);time+=dt;intro=Math.min(3,intro+dt);metrics.entrance=intro;
  px+=(targetX-px)*(1-Math.exp(-dt*3));py+=(targetY-py)*(1-Math.exp(-dt*3));
  const progress=Math.max(0,Math.min(1,(scrollY-root.offsetTop)/Math.max(1,root.offsetHeight-innerHeight))),s=studioTimeline(progress),opening=ease(0,.6,intro),portrait=ease(.35,1.5,intro),type=ease(1.1,2.2,intro),support=ease(1.8,2.8,intro);
  const reveal=settings.reveal;
  const primary=reveal===null?s.primary:ease(0,.55,reveal),secondary=reveal===null?s.secondary:ease(.2,.75,reveal),desktop=reveal===null?s.desktop:ease(.35,.9,reveal),panel=reveal===null?s.panel:ease(.6,1,reveal);
  metrics.progress=progress;metrics.heroVisible=s.hero>.001;metrics.productVisible=s.product>.001;
  root.style.setProperty('--studio-opening',String(opening));root.style.setProperty('--studio-photo',String(s.hero*portrait));root.style.setProperty('--studio-type',String(s.heroType*type));root.style.setProperty('--studio-support',String(s.heroType*support));root.style.setProperty('--studio-dark',String(s.darkness));root.style.setProperty('--studio-transition-fog',String(s.atmosphere*settings.atmosphere));root.style.setProperty('--studio-product',String(s.product));root.style.setProperty('--studio-product-type',String(s.productType));root.style.setProperty('--studio-post',String(settings.post));root.style.setProperty('--studio-intro-shift',`${(1-type)*8}px`);root.style.setProperty('--studio-type-depth',`${-s.heroCamera*35}px`);root.style.setProperty('--studio-progress',`${progress*100}%`);
  root.style.setProperty('--studio-primary',String(primary));root.style.setProperty('--studio-secondary',String(secondary));root.style.setProperty('--studio-desktop',String(desktop));root.style.setProperty('--studio-panel',String(panel));
  root.style.setProperty('--studio-lighting',String(settings.lighting));root.style.setProperty('--studio-camera',String(s.camera));
  root.dataset.copy=s.heroType>.05?'hero':s.productType>.05?'product':'none';root.dataset.stage=progress<.44?'hero':progress<.54?'darkness':'product';
  if(!diagnostic.photoFrozen){const scale=1.003+(tier==='fallback'?0:Math.sin(time*.18)*.001)+s.heroCamera*.018;image.style.transform=`translate3d(${px*1.1}px,${py*.7}px,0) scale(${scale})`}
  const motion=time*settings.speed;smoke.forEach((plane,i)=>{const foreground=i===2;const shown=i<qualityProfile(tier).layers;plane.style.display=shown?'':'none';plane.style.opacity=String(settings.atmosphere*(foreground?.34:.66)*portrait*s.hero);plane.style.transform=`translate3d(${Math.sin(motion*(.022+i*.004)+i)*32+px*(i+1)*2}px,${Math.cos(motion*.019+i)*16+py*2}px,0) rotate(${Math.sin(motion*.013+i)*2}deg) scale(${1.04+Math.sin(motion*.023+i)*.025})`;});
  if(product&&s.product>.001&&now-lastRender>=1000/qualityProfile(tier).fps-1){lastRender=now;product.render({primary,secondary,desktop,panel,camera:s.camera},time,settings);
   if(settings.quality==='auto'&&metrics.renderIntervals.length>=60&&metrics.renders%30===0){const tail=metrics.renderIntervals.slice(-45),mean=tail.reduce((a,b)=>a+b,0)/tail.length;if(mean>100)void rebuild('fallback')}
  }else if(!s.product){product?.suspend();lastRender=0}
  metrics.ticks++;sample(metrics.cpuCallbacks,performance.now()-start);
  if(now-lastPanel>500){lastPanel=now;root.dispatchEvent(new CustomEvent('studio-diagnostics'))}
 }
 function visibility(){gsap.ticker.remove(tick);last=0;lastRender=0;product?.suspend();metrics.paused=document.hidden;if(!document.hidden&&!disposed)gsap.ticker.add(tick)}
 frame();select(tier);void rebuild(tier);root.dataset.studio='ready';root.dataset.gpu=gpu.software?'software':gpu.available?'hardware':'unavailable';
 window.addEventListener('resize',frame);window.addEventListener('pointermove',pointer,{passive:true});document.documentElement.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',visibility);visibility();
 function configure(patch:Partial<StudioSettings>){const old=settings.quality;Object.assign(settings,patch);metrics.requested=settings.quality;if(settings.quality!==old){productFailed=false;const next=settings.quality==='auto'?(!gpu.available||gpu.software?'fallback':innerWidth<700?'balanced':'high'):settings.quality;void rebuild(next)}root.dataset.failure=productFailed?'true':'false'}
 function dispose(){if(disposed)return;disposed=true;metrics.disposed=true;generation++;resourceAbort?.abort();product?.dispose();product=undefined;gsap.ticker.remove(tick);window.removeEventListener('resize',frame);window.removeEventListener('pointermove',pointer);document.documentElement.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',visibility);metrics.contextCount=0;}
 signal.addEventListener('abort',dispose,{once:true});return{configure,dispose,metrics};
}
