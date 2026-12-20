import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {qualityProfile,renderScale,type RenderQuality,type StudioSettings,type StudioMetrics} from './studioModel';

export interface ProductFrame {primary:number;secondary:number;desktop:number;panel:number;camera:number;}
export interface StudioProduct {render:(frame:ProductFrame,time:number,settings:StudioSettings)=>void;resize:()=>void;quality:(tier:RenderQuality)=>void;suspend:()=>void;dispose:()=>void;}
export function probeStudioGPU(){const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{powerPreference:'default'});if(!gl)return{available:false,renderer:'WebGL unavailable',software:false};const debug=gl.getExtension('WEBGL_debug_renderer_info'),renderer=debug?String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)):'Unknown WebGL2 renderer',software=/SwiftShader|llvmpipe|Software|WARP/i.test(renderer);gl.getExtension('WEBGL_lose_context')?.loseContext();return{available:true,renderer,software}}
export async function createStudioProduct(host:HTMLDivElement,initialTier:RenderQuality,metrics:StudioMetrics,signal:AbortSignal,onLoss:()=>void):Promise<StudioProduct>{
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');canvas.className='studio-product-canvas';
 const resources={disposed:false,geometryCount:0,textureCount:0};if(import.meta.env.DEV)Object.assign(canvas,{__studioResources:resources});
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});if(!gl)throw new Error('WebGL unavailable');
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.setClearColor(0,0);
 metrics.contextCount=1;const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,60),stage=new T.Group();scene.add(stage);
 const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>();let environment:T.WebGLRenderTarget|undefined,tier=initialTier,disposed=false,released=false,mobile=false,adaptive=1,renderCount=0,previous=0,lossHandler:((event:Event)=>void)|undefined;
 const add=<G extends T.BufferGeometry>(g:G)=>{geometries.add(g);return g},mat=<M extends T.Material>(m:M)=>{materials.add(m);return m};
 const free=()=>{if(released)return;released=true;if(lossHandler){canvas.removeEventListener('webglcontextlost',lossHandler);lossHandler=undefined}geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());environment?.dispose();renderer.dispose();gl.getExtension('WEBGL_lose_context')?.loseContext();canvas.remove();metrics.contextCount=0;metrics.textureCount=0;metrics.geometryCount=0;resources.disposed=true;resources.geometryCount=0;resources.textureCount=0;};
 signal.addEventListener('abort',()=>{disposed=true;free()},{once:true});
 const loader=new T.TextureLoader();async function load(name:string){const texture=await loader.loadAsync(`/images/cinematic-lab/${name}.webp`);if(signal.aborted||disposed){texture.dispose();throw new Error('Aborted')}textures.add(texture);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(metrics.software?2:8,renderer.capabilities.getMaxAnisotropy());return texture}
 const results=await Promise.allSettled(['phone-home','phone-account','desktop','transfer'].map(load));if(signal.aborted||results.some(r=>r.status==='rejected')){disposed=true;free();throw new Error('Product imagery unavailable')}
 const images=results.map(r=>(r as PromiseFulfilledResult<T.Texture>).value);
 try{
 // Reflections come from restrained neutral studio softboxes, never neon trim.
 const reflection=document.createElement('canvas');reflection.width=256;reflection.height=256;const ctx=reflection.getContext('2d')!;
 ctx.fillStyle='#242429';ctx.fillRect(0,0,256,256);const gradient=ctx.createRadialGradient(92,70,4,128,128,165);gradient.addColorStop(0,'#bfc0c8');gradient.addColorStop(.35,'#62636b');gradient.addColorStop(1,'#101014');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
 for(const [x,y,w,h]of [[25,25,24,150],[170,10,30,190],[70,20,110,12]]){const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#707179');g.addColorStop(.5,'#eeedf2');g.addColorStop(1,'#777880');ctx.fillStyle=g;ctx.fillRect(x,y,w,h)}
 const matcap=new T.CanvasTexture(reflection);matcap.colorSpace=T.SRGBColorSpace;textures.add(matcap);
 const standard=mat(new T.MeshStandardMaterial({color:'#68686e',metalness:.88,roughness:.25})),satin=mat(new T.MeshMatcapMaterial({matcap,color:'#babac1'})),black=mat(new T.MeshMatcapMaterial({matcap,color:'#111115'}));
 const lightRig=new T.Group();scene.add(lightRig);const ambient=new T.HemisphereLight('#f1eff5','#17151c',1.2),key=new T.DirectionalLight('#fff9f3',3),rim=new T.DirectionalLight('#d5d2e3',2);key.position.set(-4,6,9);rim.position.set(6,2,-2);lightRig.add(ambient,key,rim);
 if(initialTier==='high'){
  const envCanvas=document.createElement('canvas');envCanvas.width=512;envCanvas.height=256;const c=envCanvas.getContext('2d')!;c.fillStyle='#242429';c.fillRect(0,0,512,256);const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#98979b');g.addColorStop(.45,'#36343c');g.addColorStop(1,'#08080a');c.fillStyle=g;c.fillRect(0,0,512,256);c.fillStyle='#f0edf0';c.fillRect(70,45,45,120);c.fillStyle='#b9b4c1';c.fillRect(315,30,80,45);
  const e=new T.CanvasTexture(envCanvas);e.mapping=T.EquirectangularReflectionMapping;e.colorSpace=T.SRGBColorSpace;textures.add(e);const generator=new T.PMREMGenerator(renderer);environment=generator.fromEquirectangular(e);generator.dispose();scene.environment=environment.texture;scene.environmentIntensity=.5;
 }
 type Item={group:T.Group;part:keyof Omit<ProductFrame,'camera'>;materials:T.Material[];position:T.Vector3;rotation:T.Euler;};const items:Item[]=[];let building:T.Material[]=[];
 const object=(geometry:T.BufferGeometry,material:T.Material,parent:T.Object3D)=>{const owned=mat(material.clone());if(owned instanceof T.MeshMatcapMaterial)owned.userData.studioBaseColor=owned.color.clone();building.push(owned);const m=new T.Mesh(add(geometry),owned);parent.add(m);return m};
 const round=(w:number,h:number,d:number,r=.09)=>new RoundedBoxGeometry(w,h,d,3,r);
 function screen(texture:T.Texture,w:number,h:number,parent:T.Object3D,z:number,r=.08){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const geo=new T.ShapeGeometry(s,10),pos=geo.getAttribute('position'),uv=geo.getAttribute('uv');for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+w/2)/w,(pos.getY(i)+h/2)/h);const m=object(geo,new T.MeshBasicMaterial({map:texture,toneMapped:false}),parent);m.position.z=z;}
 function remember(group:T.Group,part:Item['part']){items.push({group,part,materials:building,position:group.position.clone(),rotation:group.rotation.clone()});building=[];}
 function phone(texture:T.Texture,w:number,part:Item['part']){const group=new T.Group();stage.add(group);const h=w/(texture.image.width/texture.image.height);object(round(w+.13,h+.15,.17,.13),tier==='high'?standard:satin,group);const lip=object(round(w+.075,h+.09,.18,.105),black,group);lip.position.z=.012;screen(texture,w,h,group,.108,.095);const button=object(new T.BoxGeometry(.025,.25,.07),satin,group);button.position.set((w+.16)/2,.45,0);const port=object(new T.BoxGeometry(.2,.012,.035),black,group);port.position.set(0,-(h+.15)/2-.002,0);remember(group,part);return group}
 phone(images[0],1.82,'primary');phone(images[1],1.15,'secondary');
 const display=new T.Group();stage.add(display);const dw=4.8,dh=dw/(images[2].image.width/images[2].image.height);object(round(dw+.16,dh+.17,.16,.1),tier==='high'?standard:satin,display);screen(images[2],dw,dh,display,.095,.035);const stand=object(round(.27,.65,.15,.04),satin,display);stand.position.set(0,-dh/2-.3,-.035);const foot=object(round(1.55,.055,.62,.025),satin,display);foot.position.set(0,-dh/2-.62,.1);remember(display,'desktop');
 const panel=new T.Group();stage.add(panel);const pw=2.25,ph=pw/(images[3].image.width/images[3].image.height);object(round(pw+.045,ph+.045,.045,.045),black,panel);screen(images[3],pw,ph,panel,.034,.025);remember(panel,'panel');
 function compose(){
  const poses=mobile?{
   primary:[.43,-.03,1.1,-.11,0],secondary:[-.79,-.48,-.45,.16,-.025],desktop:[.16,1.02,-2.4,-.11,0],panel:[1.15,-1.02,-1.1,-.15,0],
  }:{primary:[1.08,-.06,1.65,-.12,.005],secondary:[-.65,-.55,-.15,.18,-.018],desktop:[2.65,.57,-2.3,-.16,0],panel:[3.55,-1.16,.0,-.15,.005]};
  for(const item of items){const [x,y,z,ry,rz]=poses[item.part];item.position.set(x,y,z);item.rotation.set(-.018,ry,rz);item.group.scale.setScalar(mobile?(item.part==='primary'?.88:item.part==='desktop'?.67:.83):1)}
 }
 function resize(){mobile=innerWidth<700;const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/Math.max(1,h);camera.fov=mobile?37:35;camera.updateProjectionMatrix();const dpr=renderScale(w,h,tier,metrics.software,devicePixelRatio,adaptive);renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);metrics.pixelRatio=dpr;compose()}
 function setQuality(next:RenderQuality){tier=next;adaptive=1;resize()}
 const cameraPath=new T.CatmullRomCurve3([new T.Vector3(.26,.28,12.6),new T.Vector3(.12,.22,11.6),new T.Vector3(.08,.16,10.6)]),position=new T.Vector3();
 function render(frame:ProductFrame,time:number,settings:StudioSettings){if(disposed)return;const now=performance.now();if(previous){metrics.renderIntervals.push(now-previous);if(metrics.renderIntervals.length>600)metrics.renderIntervals.shift()}previous=now;
  cameraPath.getPointAt(frame.camera,position);if(mobile)position.set(.04,.14,10.0-frame.camera*.6);position.x+=Math.sin(time*.13)*.014;position.y+=Math.cos(time*.15)*.008;camera.position.copy(position);camera.lookAt(mobile?.05:.65,.08,0);
  for(const item of items){const reveal=frame[item.part],remainder=1-reveal;item.group.visible=reveal>.002&&(item.part!=='panel'||tier==='high')&&(item.part!=='desktop'||!mobile||tier!=='low');item.group.position.copy(item.position);item.group.position.y-=remainder*.26;item.group.position.z-=remainder*.6;item.group.position.y+=Math.sin(time*.28+item.position.x)*.004*reveal;item.group.rotation.copy(item.rotation);item.group.rotation.y+=remainder*.055;for(const material of item.materials){material.transparent=reveal<.999;material.opacity=reveal;material.depthWrite=true;if(material instanceof T.MeshMatcapMaterial)material.color.copy(material.userData.studioBaseColor).multiplyScalar(.7+settings.lighting*.3);}}
  key.intensity=3*settings.lighting;rim.intensity=2*settings.lighting;ambient.intensity=1.2*settings.lighting;
  renderer.render(scene,camera);metrics.renders++;metrics.drawCalls=renderer.info.render.calls;metrics.triangles=renderer.info.render.triangles;metrics.geometryCount=renderer.info.memory.geometries;metrics.textureCount=renderer.info.memory.textures;resources.geometryCount=geometries.size;resources.textureCount=textures.size;
  // Degrade buffer size only after sustained slow actual rendering, never a single stall.
  if(++renderCount%45===0&&metrics.renderIntervals.length>=45){const tail=metrics.renderIntervals.slice(-45),mean=tail.reduce((a,b)=>a+b,0)/45;if(mean>1000/qualityProfile(tier).fps*1.8&&adaptive>.62){adaptive=Math.max(.62,adaptive*.86);resize()}}
 }
 const loss=(event:Event)=>{event.preventDefault();onLoss()};lossHandler=loss;canvas.addEventListener('webglcontextlost',loss);host.append(canvas);resize();
 const dispose=()=>{if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',loss);free()};signal.addEventListener('abort',dispose,{once:true});
 return{render,resize,quality:setQuality,suspend(){previous=0},dispose};
 }catch(error){disposed=true;free();throw error}
}
