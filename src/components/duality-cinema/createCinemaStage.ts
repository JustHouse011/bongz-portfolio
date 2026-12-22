import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {brand,picture} from '../../case-studies/enl-qalo-crm/storyFiles';
export interface CinemaStage {render:(progress:number,x?:number,y?:number)=>void;resize:()=>void;dispose:()=>void;stats:()=>object}
const smooth=(v:number)=>{const t=T.MathUtils.clamp(v,0,1);return t*t*(3-2*t)};
const mix=T.MathUtils.lerp;
/** One event-driven canvas. Actual screenshot regions become depth layers, then reassemble exactly. */
export async function createCinemaStage(host:HTMLElement,signal:AbortSignal,onLoss:()=>void):Promise<CinemaStage|null>{
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});if(!gl)return null;
 const info=gl.getExtension('WEBGL_debug_renderer_info'),rendererName=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'unavailable',software=/SwiftShader|llvmpipe|Software|WARP|Basic Render/i.test(rendererName);
 if(software&&!new URLSearchParams(location.search).has('forceWebgl')){gl.getExtension('WEBGL_lose_context')?.loseContext();return null}
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,100),owned=new Set<{dispose:()=>void}>(),own=<R extends {dispose:()=>void}>(item:R)=>{owned.add(item);return item};let disposed=false,frames=0,last=0;
 const lost=(e:Event)=>{e.preventDefault();onLoss()};canvas.addEventListener('webglcontextlost',lost);
 const dispose=()=>{if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',lost);owned.forEach(r=>r.dispose());renderer.dispose();gl.getExtension('WEBGL_lose_context')?.loseContext();canvas.remove()};signal.addEventListener('abort',dispose,{once:true});
 try{
 const loader=new T.TextureLoader(),textures=await Promise.all([brand('enl'),brand('qalo'),picture('fig-enl-overview'),picture('fig-qalo-overview'),picture('fig-tab-enl-overview'),picture('app-qalo-overview-phone'),picture('app-enl-tickets')].map(url=>loader.loadAsync(url)));
 for(const t of textures){own(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())}
 if(signal.aborted){textures.forEach(t=>t.dispose());dispose();return null}
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=own(pmrem.fromScene(room,.08)).texture;scene.environmentIntensity=.5;pmrem.dispose();room.dispose();
 scene.add(new T.AmbientLight('#dbd1e8',.55));const key=new T.DirectionalLight('#fff5e8',1.8);key.position.set(-4,6,8);scene.add(key);
 const purple=new T.PointLight('#652d8d',55,18,2),mint=new T.PointLight('#8ccdab',45,18,2);purple.position.set(-3,1,3);mint.position.set(4,1,2);scene.add(purple,mint);
 const root=new T.Group();scene.add(root);
 const box=(w:number,h:number,d:number,material:T.Material)=>new T.Mesh(own(new RoundedBoxGeometry(w,h,d,3,Math.min(.1,d*.45))),material);
 const towers=([0,1] as const).map(i=>{
  const group=new T.Group(),glass=own(new T.MeshPhysicalMaterial({color:i?'#3c6854':'#652d8d',metalness:.04,roughness:.09,transmission:software?0:.86,thickness:.35,ior:1.45,clearcoat:1,clearcoatRoughness:.13,transparent:true,opacity:software?.38:.7,envMapIntensity:.65}));
  const body=box(1.9,3.35,.32,glass);group.add(body);
  const layer=box(1.75,3.18,.09,glass);layer.position.set(.08,.07,-.28);group.add(layer);
  const trim=own(new T.MeshStandardMaterial({color:i?'#8ccdab':'#c9a3eb',metalness:.65,roughness:.22,transparent:true,opacity:.65}));
  for(const x of [-.91,.91]){const edge=box(.025,3.1,.34,trim);edge.position.x=x;group.add(edge)}
  const logo=own(new T.MeshBasicMaterial({map:textures[i],transparent:true,toneMapped:false,depthWrite:false})),image=textures[i].image as HTMLImageElement;
  const plane=new T.Mesh(own(new T.PlaneGeometry(1.25,1.25*image.height/image.width)),logo);plane.position.z=.18;group.add(plane);
  // A restrained, real geometry reflection, rather than a second scene/camera pass.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const context=shadowCanvas.getContext('2d')!;const gradient=context.createRadialGradient(64,64,5,64,64,64);gradient.addColorStop(0,i?'rgba(140,205,171,.3)':'rgba(101,45,141,.4)');gradient.addColorStop(1,'rgba(0,0,0,0)');context.fillStyle=gradient;context.fillRect(0,0,128,128);
  const shadow=new T.Mesh(own(new T.PlaneGeometry(3.2,2)),own(new T.MeshBasicMaterial({map:own(new T.CanvasTexture(shadowCanvas)),transparent:true,depthWrite:false})));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,-1.85,.2);group.add(shadow);
  root.add(group);return{group,glass,trim,logo};
 });
 const infrastructure=new T.Group();root.add(infrastructure);
 const coreMat=own(new T.MeshPhysicalMaterial({color:'#c7bbdc',metalness:.3,roughness:.3,transparent:true,opacity:0,clearcoat:1}));const core=box(7.4,3.65,.16,coreMat);core.position.z=-1.2;infrastructure.add(core);
 const lineMaterials:T.LineBasicMaterial[]=[];
 for(let row=0;row<4;row++){
  const y=(row-1.5)*.65,geometry=own(new T.BufferGeometry().setFromPoints([new T.Vector3(-3.2,y,-.9),new T.Vector3(-.5,y,-.9),new T.Vector3(-.5,0,-.9),new T.Vector3(.5,0,-.9),new T.Vector3(.5,-y,-.9),new T.Vector3(3.2,-y,-.9)]));
  const material=own(new T.LineBasicMaterial({color:row%2?'#8ccdab':'#b18bd5',transparent:true,opacity:0}));lineMaterials.push(material);infrastructure.add(new T.Line(geometry,material));
 }
 const frameMat=own(new T.MeshStandardMaterial({color:'#272330',metalness:.7,roughness:.28,transparent:true}));
 const regions=[[0,0,.19,1],[.19,0,.81,.18],[.19,.18,.81,.21],[.19,.39,.81,.22],[.19,.61,.81,.12],[.19,.73,.81,.27]];
 const products=[0,1].map(i=>{
  const group=new T.Group(),frame=box(5.7,3.59,.14,frameMat);frame.position.z=-.08;group.add(frame);
  const layers=regions.map(([x,y,w,h],index)=>{
   const texture=own(textures[i+2].clone());texture.repeat.set(w,h);texture.offset.set(x,1-y-h);texture.needsUpdate=true;
   const material=own(new T.MeshBasicMaterial({map:texture,toneMapped:false,transparent:true}));const panel=new T.Group(),screen=new T.Mesh(own(new T.PlaneGeometry(w*5.6,h*3.5)),material);
   const backing=box(w*5.6,h*3.5,.045,own(new T.MeshStandardMaterial({color:i?'#8ccdab':'#a27cc2',metalness:.4,roughness:.35,transparent:true})));backing.position.z=-.03;panel.add(backing,screen);panel.position.set((x+w/2-.5)*5.6,(.5-y-h/2)*3.5,.008);group.add(panel);return{panel,material,backing,index,x:panel.position.x,y:panel.position.y};
  });root.add(group);return{group,frame,layers};
 });
 const device=(index:number,w:number,h:number)=>{
  const group=new T.Group(),frame=box(w+.09,h+.09,.1,frameMat);frame.position.z=-.06;const mat=own(new T.MeshBasicMaterial({map:textures[index],toneMapped:false,transparent:true}));const screen=new T.Mesh(own(new T.PlaneGeometry(w,h)),mat);group.add(frame,screen);root.add(group);return{group,mat};
 };
 const tablet=device(4,1.5,2),phone=device(5,.76,1.645);
 const ticketTexture=own(textures[6].clone());ticketTexture.repeat.set(.8,.65);ticketTexture.offset.set(.2,.1);ticketTexture.needsUpdate=true;const ticketMaterial=own(new T.MeshBasicMaterial({map:ticketTexture,toneMapped:false,transparent:true}));const ticket=new T.Mesh(own(new T.PlaneGeometry(3.3,1.68)),ticketMaterial);root.add(ticket);
 let width=1,height=1;const resize=()=>{width=host.clientWidth||1;height=host.clientHeight||1;renderer.setPixelRatio(Math.min(devicePixelRatio,software?1:width<700?1.25:1.5));renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix()};
 function render(p:number,px=0,py=0){
  if(disposed)return;last=p;const mobile=width<600,tabletView=width<1000,aspect=width/height,view=mobile?10:8.4,world=view*aspect;
  const shared=smooth(p/.9),reveal=smooth((p-1.05)/.75),assemble=smooth(p-2),ecosystem=smooth(p-3),exit=smooth(p-4);
  camera.position.set(Math.sin(p*.5)*.22+px*.08,py*.05,(view/2)/Math.tan(T.MathUtils.degToRad(16)) + Math.sin(p*.9)*.4+(1-assemble)*reveal*1.2);camera.lookAt(0,0,0);
  root.position.y=mix(0,1.1,exit);root.scale.setScalar(1-exit*.18);canvas.style.opacity=String(1-exit);
  towers.forEach((t,i)=>{const side=i?1:-1;t.group.visible=reveal<.999;t.group.position.set(mix(mobile?side*.93:tabletView?world*.255+side*.7:world*.235+side*1.25,side*(mobile?1:tabletView?1.85:2.45),shared),mobile?mix(-2.1,.2,shared):side*.2,-shared*.2);t.group.rotation.set(.04,side*mix(-.43,-.15,shared),side*.025);t.group.scale.setScalar(mobile?.62:tabletView?.58:1);t.glass.opacity=(software?.38:.7)*(1-reveal);t.trim.opacity=.65*(1-reveal);t.logo.opacity=1-reveal});
  infrastructure.visible=p>.1&&p<2.8;infrastructure.scale.setScalar(mobile?.45:tabletView?.75:1);coreMat.opacity=smooth(p)*.12*(1-assemble);for(const m of lineMaterials)m.opacity=smooth(p)*.65*(1-assemble);
  products.forEach((product,i)=>{
   const side=i?1:-1,explode=(1-assemble)*smooth((p-1.1)/.9),baseScale=mobile?.44:tabletView?.43:1;
   product.group.visible=reveal>.001;product.group.position.set(side*mix(mobile?.35:tabletView?1.48:3.1,mobile?.45:tabletView?1.35:2.75,ecosystem),mobile?(i?-.75:1.5):mix(side*.24,.65,ecosystem),i?-.7:.45);
   product.group.scale.setScalar(baseScale*(1-ecosystem*.13));product.group.rotation.set(mix(.04,0,assemble),side*mix(.22,.14,assemble)+Math.sin(p)*.025,-side*explode*.025);
   product.frame.visible=assemble>.8;for(const layer of product.layers){layer.material.opacity=reveal;const bm=layer.backing.material as T.MeshStandardMaterial;bm.opacity=reveal;layer.panel.position.set(layer.x+side*explode*(layer.index===0?.55:.15),layer.y+explode*(2.5-layer.index)*.18,(layer.index+1)*explode*.35);layer.panel.rotation.x=explode*.025*(layer.index-2)}
  });
  ticket.visible=p>1.4&&p<3;ticketMaterial.opacity=reveal*(1-assemble);ticket.position.set(0,mobile?-.65:-1.1,2.35);ticket.scale.setScalar(mobile?.52:tabletView?.75:1);ticket.rotation.y=-.08*(1-assemble);
  frameMat.opacity=reveal;tablet.group.visible=ecosystem>.001;phone.group.visible=ecosystem>.001;
  tablet.mat.opacity=ecosystem;phone.mat.opacity=ecosystem;
  tablet.group.scale.setScalar(mobile?.7:1);phone.group.scale.setScalar(mobile?.8:1);
  tablet.group.position.set(mobile?-.75:.6,mobile?-1.3:-.4,1+ecosystem*.2);tablet.group.rotation.set(-.04,.12,0);
  phone.group.position.set(mobile?.7:2.25,mobile?-1.5:-.5,1.7);phone.group.rotation.set(0,-.12,0);
  purple.intensity=mix(55,25,reveal);mint.intensity=mix(45,30,reveal);renderer.render(scene,camera);frames++;
 }
 resize();host.appendChild(canvas);return{render,resize:()=>{resize();render(last)},dispose,stats:()=>({quality:software?'reflection-only':'physical-refraction',rendererName,frames,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,drawCalls:renderer.info.render.calls,dpr:renderer.getPixelRatio()})};
 }catch(error){dispose();if(signal.aborted)return null;throw error}
}
