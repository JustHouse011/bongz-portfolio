import * as T from 'three';
import {createWorldObjects} from './createWorldObjects';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {brand,picture} from '../../case-studies/enl-qalo-crm/storyFiles';
export interface PolishStage {render:(progress:number,x?:number,y?:number)=>void;resize:()=>void;dispose:()=>void;stats:()=>object}
const smooth=(v:number)=>{const t=T.MathUtils.clamp(v,0,1);return t*t*(3-2*t)};
const mix=T.MathUtils.lerp;
/** One event-driven canvas. Actual screenshot regions become depth layers, then reassemble exactly. */
export async function createPolishStage(host:HTMLElement,signal:AbortSignal,onLoss:()=>void):Promise<PolishStage|null>{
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
 // Preserve official SVG paths; rasterize at an appropriate resolution for the enlarged glass objects.
 for(const i of [0,1]){
  const xml=await (await fetch(brand(i?'qalo':'enl'))).text(),document=new DOMParser().parseFromString(xml,'image/svg+xml'),svg=document.documentElement,view=svg.getAttribute('viewBox')!.split(/\s+/).map(Number),width=1024,height=Math.round(width*view[3]/view[2]);svg.setAttribute('width',String(width));svg.setAttribute('height',String(height));
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
  try{const image=new Image();image.src=url;await image.decode();const raster=globalThis.document.createElement('canvas');raster.width=width;raster.height=height;raster.getContext('2d')!.drawImage(image,0,0,width,height);textures[i].dispose();textures[i]=new T.CanvasTexture(raster)}finally{URL.revokeObjectURL(url)}
 }
 for(const t of textures){own(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())}
 if(signal.aborted){textures.forEach(t=>t.dispose());dispose();return null}
 const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=own(pmrem.fromScene(room,.08)).texture;scene.environmentIntensity=.5;pmrem.dispose();room.dispose();
 scene.add(new T.AmbientLight('#dbd1e8',.55));const key=new T.DirectionalLight('#fff5e8',1.8);key.position.set(-4,6,8);scene.add(key);
 const purple=new T.PointLight('#652d8d',55,18,2),mint=new T.PointLight('#8ccdab',45,18,2);purple.position.set(-3,1,3);mint.position.set(4,1,2);scene.add(purple,mint);
 const root=new T.Group();scene.add(root);
 const box=(w:number,h:number,d:number,material:T.Material)=>new T.Mesh(own(new RoundedBoxGeometry(w,h,d,3,Math.min(.1,d*.45))),material);
 const worlds=createWorldObjects(root,textures.slice(0,2),own);worlds.forEach(w=>w.group.children.forEach(child=>{if(child instanceof T.LineLoop)child.scale.setScalar(.84)}));
 const connections=new T.Group();root.add(connections);const paths=[-.55,.55].map((lift,i)=>{const curve=new T.QuadraticBezierCurve3(new T.Vector3(-1,0,0),new T.Vector3(0,lift,1),new T.Vector3(1,0,0));const material=own(new T.LineBasicMaterial({color:i?'#8ccdab':'#a077d1',transparent:true,opacity:0,depthWrite:false}));connections.add(new T.Line(own(new T.BufferGeometry().setFromPoints(curve.getPoints(48))),material));const dot=new T.Mesh(own(new T.SphereGeometry(.035,8,6)),own(new T.MeshBasicMaterial({color:i?'#8ccdab':'#ba93e0',transparent:true,opacity:0})));connections.add(dot);return{curve,material,dot}});
 const infrastructure=new T.Group();root.add(infrastructure);
 const coreMat=own(new T.MeshPhysicalMaterial({color:'#c7bbdc',metalness:.3,roughness:.3,transparent:true,opacity:0,clearcoat:1}));const core=box(7.4,3.65,.16,coreMat);core.position.z=-1.2;core.visible=false;infrastructure.add(core);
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
 const tablet=device(4,1.7,2.267),phone=device(5,.86,1.86);
 const ticketTexture=own(textures[6].clone());ticketTexture.repeat.set(.8,.65);ticketTexture.offset.set(.2,.1);ticketTexture.needsUpdate=true;const ticketMaterial=own(new T.MeshBasicMaterial({map:ticketTexture,toneMapped:false,transparent:true}));const ticket=new T.Mesh(own(new T.PlaneGeometry(3.3,1.68)),ticketMaterial);root.add(ticket);
 let width=1,height=1;const resize=()=>{width=host.clientWidth||1;height=host.clientHeight||1;renderer.setPixelRatio(Math.min(devicePixelRatio,software?1:width<700?1.25:1.5));renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix()};
 function render(p:number,px=0,py=0){
  if(disposed)return;last=p;if(p>=4.5){canvas.style.opacity='0';return;}const mobile=width<600,tabletView=width<1200,aspect=width/height,hero=smooth((p-2.6)/.4)*(1-smooth((p-3.25)/.6)),view=mobile?10*Math.max(1,375/width):tabletView?8.4:8.4-hero*.55,world=view*aspect;
  const shared=smooth((p-.3)/.7),reveal=smooth((p-1.05)/.75),assemble=smooth(p-2),ecosystem=smooth((p-3.35)/.65),exit=smooth(p-4);
  camera.position.set(Math.sin(p*.5)*.16+px*.08,py*.05,(view/2)/Math.tan(T.MathUtils.degToRad(16)) + Math.sin(p*.9)*.25+(1-assemble)*reveal*1.2);camera.lookAt(0,0,0);
  root.position.y=mix(0,1.1,exit);root.scale.setScalar(1-exit*.18);canvas.style.opacity=String(1-smooth((p-4)/.45));
  const time=performance.now()/1000;
  worlds.forEach((t,i)=>{const side=i?1:-1;t.group.visible=reveal<.999;const initialX=mobile?side*1.13:tabletView?world*.215+side*.875:world*(i?.33:.09);t.group.position.set(mix(initialX,side*(mobile?1.13:tabletView?1.78:2.25),shared),mobile?mix(-2.1,.15,shared):mix(side*(tabletView?.65:1.25),side*.35,shared),-shared*.2);t.group.rotation.set(0,0,0);t.group.scale.setScalar(mobile?.82:tabletView?.66:width<1350?1.53:1.58);t.fade(1-reveal);t.animate(time,p);t.faceCamera(camera)});

  connections.visible=p>.15&&p<2.45;connections.scale.set(mobile?1.13:tabletView?1.78:2.25,1,1);paths.forEach((path,i)=>{path.material.opacity=shared*(1-smooth((p-1.4)/1.05))*.55;const pos=path.curve.getPoint((time*(i?.065:.05)+i*.4)%1);path.dot.position.copy(pos);(path.dot.material as T.MeshBasicMaterial).opacity=shared*(1-smooth((p-1.4)/1.05))*.8});
  infrastructure.visible=p>1.05&&p<2.8;infrastructure.scale.setScalar(mobile?.45:tabletView?.75:1);coreMat.opacity=0;for(const m of lineMaterials)m.opacity=smooth((p-1.05)/.8)*.35*(1-assemble);
  products.forEach((product,i)=>{
   const side=i?1:-1,explode=(1-assemble)*smooth((p-1.1)/.9),baseScale=mobile?.49:tabletView?.5:1.03;
   product.group.visible=reveal>.001;product.group.position.set(side*mix(mobile?.35:tabletView?1.48:3.1,mobile?.45:tabletView?1.35:2.75,ecosystem),mobile?(i?-.75:1.5):mix(side*.24,.65,ecosystem),i?-.7:.45);
   product.group.scale.setScalar(baseScale*(1-ecosystem*.04));product.group.rotation.set(mix(.04,0,assemble),side*mix(.22,.14,assemble)+Math.sin(p)*.025,-side*explode*.025);
   product.frame.visible=assemble>.8;for(const layer of product.layers){const arrival=smooth((p-1.05-layer.index*.055)/.65);layer.material.opacity=arrival;const bm=layer.backing.material as T.MeshStandardMaterial;bm.opacity=arrival;layer.panel.position.set(layer.x+side*explode*(layer.index===0?.55:.15),layer.y+explode*(2.5-layer.index)*.18,(layer.index+1)*explode*.35);layer.panel.rotation.x=explode*.025*(layer.index-2)}
  });
  ticket.visible=p>1.4&&p<3;ticketMaterial.opacity=reveal*(1-assemble);ticket.position.set(0,mobile?-.65:-1.1,2.35);ticket.scale.setScalar(mobile?.52:tabletView?.75:1);ticket.rotation.y=-.08*(1-assemble);
  frameMat.opacity=reveal;tablet.group.visible=ecosystem>.001;phone.group.visible=ecosystem>.001;
  tablet.mat.opacity=smooth((p-3.35)/.55);phone.mat.opacity=smooth((p-3.48)/.52);
  tablet.group.scale.setScalar(mobile?.7:tabletView?.85:1);phone.group.scale.setScalar(mobile?.8:tabletView?.85:1);
  tablet.group.position.set(mobile?-.75:.6,(mobile?-1.3:-.4)-(1-ecosystem)*.3,1+ecosystem*.2);tablet.group.rotation.set(-.04,.12,0);
  phone.group.position.set(mobile?.7:2.25,mobile?-1.5:-.5,1.7);phone.group.rotation.set(0,-.12,0);
  purple.intensity=mix(55,25,reveal);mint.intensity=mix(45,30,reveal);renderer.render(scene,camera);frames++;
 }
 const audited=new URLSearchParams(location.search).has('audit');
 const bounds=(mesh:T.Mesh)=>{mesh.updateWorldMatrix(true,false);const position=mesh.geometry.getAttribute('position'),v=new T.Vector3();let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;for(let i=0;i<position.count;i++){v.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld).project(camera);const x=(v.x+1)*width/2,y=(1-v.y)*height/2;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}return{left,right,top,bottom}};
 const compositionBounds=()=>!audited?undefined:{globes:worlds.filter(w=>w.group.visible).map(w=>bounds(w.group.children[0] as T.Mesh)),products:last<4.5?products.filter(p=>p.group.visible).flatMap(p=>p.layers.map(l=>bounds(l.panel.children[1] as T.Mesh))):[]};
 resize();host.appendChild(canvas);return{render,resize:()=>{resize();render(last)},dispose,stats:()=>({brandRasterSize:textures.slice(0,2).map(t=>[t.image.width,t.image.height]),compositionBounds:compositionBounds(),worldRotations:worlds.map(w=>+w.surface.rotation.y.toFixed(4)),quality:software?'optimized-glass-software':'optimized-glass-hardware',rendererName,frames,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,drawCalls:renderer.info.render.calls,dpr:renderer.getPixelRatio()})};
 }catch(error){dispose();if(signal.aborted)return null;throw error}
}
