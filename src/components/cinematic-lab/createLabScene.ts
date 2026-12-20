import * as T from 'three';
import gsap from 'gsap';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import outlines from './inter-type.json';
import {labTimeline,type LabMode,ease} from './labTimeline';
import {planeVertex,portraitFragment,atmosphereFragment} from './labShaders';

export interface LabMetrics {frames:number;seconds:number;cpuMs:number;renderer:string;software:boolean;progress:number;mode:LabMode;drawCalls:number;triangles:number;pixelRatio:number;loaded:boolean;paused:boolean;camera:number[];geometryCount:number;textureCount:number;}
export interface LabController {setMode:(mode:LabMode)=>void;dispose:()=>void;}
export async function createLabScene(host:HTMLDivElement,root:HTMLElement,signal:AbortSignal,onFailure:()=>void):Promise<LabController>{
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
 if(!context)throw new Error('WebGL unavailable');
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.setClearColor('#09090c');
 const debug=context.getExtension('WEBGL_debug_renderer_info'),rendererName=debug?String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)):'unknown',software=/SwiftShader|llvmpipe|Software|WARP/i.test(rendererName);
 const scene=new T.Scene();scene.fog=new T.FogExp2('#0b0910',.013);
 const camera=new T.PerspectiveCamera(38,1,.1,140),hero=new T.Group(),product=new T.Group(),portal=new T.Group();product.position.z=-32;scene.add(hero,product,portal);
 const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>();
 let envTarget:T.WebGLRenderTarget|undefined,fogTarget:T.WebGLRenderTarget|undefined,disposed=false,failed=false,mode:LabMode='dolly',time=0,progress=0,mobile=false,last=0,px=0,py=0,targetX=0,targetY=0;
 const metrics:LabMetrics={frames:0,seconds:0,cpuMs:0,renderer:rendererName,software,progress:0,mode,drawCalls:0,triangles:0,pixelRatio:1,loaded:false,paused:false,camera:[],geometryCount:0,textureCount:0};
 Object.assign(canvas,{__labMetrics:metrics});
 const trackGeometry=<G extends T.BufferGeometry>(g:G)=>{geometries.add(g);return g};
 const trackMaterial=<M extends T.Material>(m:M)=>{materials.add(m);return m};
 function mesh(g:T.BufferGeometry,m:T.Material,parent:T.Object3D){const o=new T.Mesh(trackGeometry(g),trackMaterial(m));parent.add(o);return o}
 const metal=trackMaterial(new T.MeshStandardMaterial({color:'#28262e',metalness:.72,roughness:.32}));
 const edgeMetal=trackMaterial(new T.MeshStandardMaterial({color:'#625a70',metalness:.7,roughness:.3}));
 const black=trackMaterial(new T.MeshStandardMaterial({color:'#08090c',roughness:.45,metalness:.25}));
 const white=trackMaterial(new T.MeshStandardMaterial({color:'#eeeeef',roughness:.6,metalness:.08}));
 const gold=trackMaterial(new T.MeshStandardMaterial({color:'#ffb912',roughness:.48,metalness:.35}));
 const purple=trackMaterial(new T.MeshStandardMaterial({color:'#35204c',roughness:.5,metalness:.25}));
 const disposables=()=>{geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());envTarget?.dispose();fogTarget?.dispose();renderer.dispose();context.getExtension('WEBGL_lose_context')?.loseContext();canvas.remove()};
 const loader=new T.TextureLoader();
 async function texture(url:string){const t=await loader.loadAsync(url);if(disposed||signal.aborted){t.dispose();throw new Error('Aborted')}textures.add(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(software?2:8,renderer.capabilities.getMaxAnisotropy());return t}
 const paths=['/images/hero/Bongz-hero-2560.webp',...['desktop','website','transfer','phone-welcome','phone-home','phone-account'].map(n=>`/images/cinematic-lab/${n}.webp`),'/images/cinematic-lab/portrait-matte.png',...[0,1,2,3].map(i=>`/images/cinematic-lab/type-${i}.png`)];
 const results=await Promise.allSettled(paths.map(texture));
 if(signal.aborted||results.some(r=>r.status==='rejected')){disposed=true;disposables();throw new Error('Cinematic assets unavailable')}
 const images=results.map(r=>(r as PromiseFulfilledResult<T.Texture>).value);
 try{
 if(!software){const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();envTarget=pmrem.fromScene(room,.06,.1,60);scene.environment=envTarget.texture;scene.environmentIntensity=.25;room.dispose();pmrem.dispose()}
 scene.add(new T.HemisphereLight('#c1bdcf','#100a18',2.1));
 const key=new T.DirectionalLight('#f2e9df',3.2);key.position.set(-5,8,8);scene.add(key);
 const violet=new T.PointLight('#9851ff',95,24,2);violet.position.set(5,4,-28);scene.add(violet);
 const rim=new T.PointLight('#d4beff',65,20,2);rim.position.set(-6,3,-35);scene.add(rim);
 const fill=new T.PointLight('#ded4ff',38,20,2);fill.position.set(0,3,-20);scene.add(fill);
 const floor=mesh(new T.PlaneGeometry(90,110),new T.MeshStandardMaterial({color:'#121017',roughness:.34,metalness:.32}),scene);floor.rotation.x=-Math.PI/2;floor.position.set(0,-2.8,-25);
 const wall=mesh(new T.BoxGeometry(35,18,.5),new T.MeshStandardMaterial({color:'#1b1029',roughness:.8}),product);wall.position.set(0,3,-7);
 const stage=mesh(new T.CylinderGeometry(6.7,6.9,.22,80),purple,product);stage.position.set(.5,-2.68,0);
 // Physical architectural plinths and inlaid rings establish scale and perspective.
 const ring=mesh(new T.TorusGeometry(6.2,.012,6,100),gold,product);ring.rotation.x=-Math.PI/2;ring.position.set(.5,-2.55,0);
 const plinth=mesh(new T.CylinderGeometry(2.6,2.65,.48,64),black,product);plinth.position.set(1.6,-2.35,-.6);
 const rearArch=new T.Group();hero.add(rearArch);
 function bar(parent:T.Object3D,w:number,h:number,x:number,y:number,z:number,material:T.Material=gold){const o=mesh(new T.BoxGeometry(w,h,.055),material,parent);o.position.set(x,y,z);return o}
 bar(rearArch,.025,9,5.5,1,-3);bar(rearArch,10,.025,.5,5.5,-3);bar(rearArch,.025,9,-4.5,1,-3);
 // Extruded, original Inter Black contours. HTML supplies accessible text separately.
 function type(word:keyof typeof outlines,width:number,parent:T.Object3D,x:number,y:number,z:number,material:T.Material=white){
  const record=outlines[word],loader=new SVGLoader(),shapes=record.paths.flatMap(d=>loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p=>SVGLoader.createShapes(p)));
  const pieces=shapes.map(shape=>new T.ExtrudeGeometry(shape,{depth:.075,bevelEnabled:false,curveSegments:10,steps:1}));
  const geometry=mergeGeometries(pieces);pieces.forEach(p=>p.dispose());const s=width/record.width;geometry.scale(s,s,s);geometry.rotateX(Math.PI);
  const typeTexture=images[8+Object.keys(outlines).indexOf(word)],positions=geometry.getAttribute('position'),uvs=geometry.getAttribute('uv');
  for(let i=0;i<positions.count;i++)uvs.setXY(i,positions.getX(i)/width,(positions.getY(i)/s+.05)/.85);
  const walls=(material as T.MeshStandardMaterial).clone();walls.map=typeTexture;walls.alphaTest=.08;walls.transparent=true;
  const o=mesh(geometry,walls,parent);o.position.set(x,y,z);
  // A nonzero-winding cap resolves overlapping variable-font contours without
  // discarding the actual extruded walls or adding a geometry/boolean dependency.
  const cap=mesh(new T.PlaneGeometry(width,.85*s),new T.MeshBasicMaterial({map:images[8+Object.keys(outlines).indexOf(word)],color:(material as T.MeshStandardMaterial).color,transparent:true,depthWrite:false,toneMapped:false}),o);cap.position.set(width/2,.375*s,.008);
  return o;
 }
 const heroType=new T.Group();hero.add(heroType);
 type('Bongani',7.1,heroType,-5.5,1.2,-.5);type('Nombamba.',9.5,heroType,-5.5,-.65,-.5);
 const bankType=new T.Group();product.add(bankType);type('eNL',4.2,bankType,-5.7,2.2,-2.8);type('MUTUAL BANK',4.0,bankType,-5.6,1.45,-2.8,gold);
 images[7].colorSpace=T.NoColorSpace;
 const portraitUniforms={uImage:{value:images[0]},uMask:{value:images[7]},uOpacity:{value:1},uOriginal:{value:0}};
 const portrait=mesh(new T.PlaneGeometry(18.1,18.1*2251/4000),new T.ShaderMaterial({vertexShader:planeVertex,fragmentShader:portraitFragment,uniforms:portraitUniforms,transparent:true,depthWrite:true}),hero);portrait.position.set(1.65,.25,1.2);portrait.renderOrder=1;
 const diagnostic={freeze:false,original:portraitUniforms.uOriginal,faceRect:()=>{
  const points=[[.445,.70],[.505,.70],[.445,.83],[.505,.83]].map(([u,v])=>portrait.localToWorld(new T.Vector3((u-.5)*18.1,(v-.5)*18.1*2251/4000,0)).project(camera));
  const xs=points.map(p=>(p.x+1)*host.clientWidth/2),ys=points.map(p=>(1-p.y)*host.clientHeight/2);
  const x=Math.ceil(Math.min(...xs)),y=Math.ceil(Math.min(...ys));return{x,y,width:Math.floor(Math.max(...xs))-x,height:Math.floor(Math.max(...ys))-y};
 }};
 if(import.meta.env.DEV)Object.assign(canvas,{__labDiagnostic:diagnostic});
 // On software GL, evaluate costly noise once at atmosphere resolution and
 // reuse it on the independently placed world planes. Device pixels stay sharp.
 const fogBakeScene=new T.Scene(),fogBakeCamera=new T.Camera(),fogBakeUniforms={uTime:{value:0},uOpacity:{value:1},uPurple:{value:0},uForeground:{value:0}};
 if(software){fogTarget=new T.WebGLRenderTarget(256,128,{depthBuffer:false,stencilBuffer:false});mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:planeVertex,fragmentShader:atmosphereFragment,uniforms:fogBakeUniforms,defines:{LAB_BAKE:1,LAB_OCTAVES:2},depthTest:false,depthWrite:false}),fogBakeScene)}
 const fogs:{object:T.Mesh;uniforms:{uTime:{value:number};uOpacity:{value:number};uPurple:{value:number};uForeground:{value:number}};base:number;kind:'hero'|'bank'}[]=[];
 function fog(parent:T.Object3D,z:number,purple:number,foreground:number,base:number,kind:'hero'|'bank',width=28){
  const uniforms={uTime:{value:0},uOpacity:{value:base},uPurple:{value:purple},uForeground:{value:foreground}};
  const color=new T.Color().setRGB(purple?.32:.35,purple?.16:.37,purple?.53:.39);
  const material=fogTarget?new T.MeshBasicMaterial({map:fogTarget.texture,color,opacity:base*(foreground?.22:1),transparent:true,depthWrite:false,toneMapped:false}):new T.ShaderMaterial({vertexShader:planeVertex,fragmentShader:atmosphereFragment,uniforms,transparent:true,depthWrite:false});
  const object=mesh(new T.PlaneGeometry(width,15),material,parent);object.position.set(0,-.4,z);fogs.push({object,uniforms,base:base*(fogTarget&&foreground?.22:1),kind});return object;
 }
 fog(hero,-3.2,0,0,1.3,'hero');fog(hero,2.1,0,1,.25,'hero');fog(product,-5.5,1,0,1.2,'bank');fog(product,3.8,1,1,.22,'bank');
 // Procedural devices: actual thickness, chamfered bodies, frame, ports and stand.
 const rounded=(w:number,h:number,d:number,r=.09)=>new RoundedBoxGeometry(w,h,d,2,r);
 function screen(texture:T.Texture,w:number,h:number,parent:T.Object3D,z:number,r=.08){
  const shape=new T.Shape(),x=-w/2,y=-h/2;shape.moveTo(x+r,y);shape.lineTo(x+w-r,y);shape.quadraticCurveTo(x+w,y,x+w,y+r);shape.lineTo(x+w,y+h-r);shape.quadraticCurveTo(x+w,y+h,x+w-r,y+h);shape.lineTo(x+r,y+h);shape.quadraticCurveTo(x,y+h,x,y+h-r);shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y);
  const geometry=new T.ShapeGeometry(shape,12),pos=geometry.getAttribute('position'),uv=geometry.getAttribute('uv');for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+w/2)/w,(pos.getY(i)+h/2)/h);
  const o=mesh(geometry,new T.MeshBasicMaterial({map:texture,toneMapped:false}),parent);o.position.z=z;return o;
 }
 const devices:{group:T.Group;position:T.Vector3;rotation:T.Euler;index:number}[]=[];
 function remember(group:T.Group,index:number){devices.push({group,position:group.position.clone(),rotation:group.rotation.clone(),index})}
 function phone(texture:T.Texture,x:number,y:number,z:number,angle:number,index:number){
  const g=new T.Group();product.add(g);const w=1.27,h=w/(texture.image.width/texture.image.height);
  mesh(rounded(w,h,.19,.13),edgeMetal,g);const bezel=mesh(rounded(w-.045,h-.045,.2,.115),black,g);bezel.position.z=.015;
  screen(texture,w-.10,h-.12,g,.122,.105);
  bar(g,.025,.28,-w/2-.012,.45,0,metal);bar(g,.025,.18,w/2+.012,.4,0,metal);
  const port=mesh(new T.BoxGeometry(.18,.025,.035),black,g);port.position.set(0,-h/2-.003,0);
  g.position.set(x,y,z);g.rotation.set(-.035,angle,.025);remember(g,index);return g;
 }
 phone(images[4],-2.0,-.85,2.1,.22,0);phone(images[5],-.38,-.65,2.8,-.1,1);phone(images[6],1.25,-.95,2.0,-.23,2);
 const desktop=new T.Group();product.add(desktop);mesh(rounded(6.0,3.53,.22,.13),edgeMetal,desktop);const bezel=mesh(rounded(5.94,3.47,.24,.11),black,desktop);bezel.position.z=.01;screen(images[1],5.78,3.315,desktop,.14,.045);
 const stand=mesh(new T.BoxGeometry(.38,1.0,.23),metal,desktop);stand.position.set(0,-2.15,-.02);const base=mesh(rounded(1.8,.1,.9,.045),edgeMetal,desktop);base.position.set(0,-2.65,.1);
 desktop.position.set(1.9,.9,-1.25);desktop.rotation.y=-.13;remember(desktop,3);
 function panel(texture:T.Texture,x:number,y:number,z:number,w:number,angle:number,index:number){const g=new T.Group();product.add(g);const h=w/(texture.image.width/texture.image.height);mesh(rounded(w+.055,h+.055,.09,.065),edgeMetal,g);screen(texture,w,h,g,.055,.04);g.position.set(x,y,z);g.rotation.set(.03,angle,-.025);remember(g,index)}
 panel(images[2],-3.8,-.05,-1.4,3.4,.19,4);panel(images[3],4.1,.1,.4,2.5,-.3,5);
 // A geometric opening in the same world requires no duplicate render target.
 portal.position.set(0,.2,-8);bar(portal,.13,8,-3.1,0,0,edgeMetal);bar(portal,.13,8,3.1,0,0,edgeMetal);bar(portal,6.3,.13,0,4,0,edgeMetal);bar(portal,6.3,.13,0,-4,0,edgeMetal);
 bar(portal,.025,7.9,-3.02,0,.08,gold);bar(portal,.025,7.9,3.02,0,.08,gold);bar(portal,6.05,.025,0,3.94,.08,gold);
 const portalMist=fog(portal,-.2,.4,0,.8,'bank',9);portalMist.scale.set(1,.65,1);
 const paths:Record<LabMode,T.CatmullRomCurve3>={
  dolly:new T.CatmullRomCurve3([new T.Vector3(0,.6,14),new T.Vector3(-.5,.7,5),new T.Vector3(.35,.8,-8),new T.Vector3(0,.8,-19)]),
  portal:new T.CatmullRomCurve3([new T.Vector3(0,.6,14),new T.Vector3(1.3,.6,4),new T.Vector3(0,.2,-8),new T.Vector3(0,.8,-19)]),
  assembly:new T.CatmullRomCurve3([new T.Vector3(0,.6,14),new T.Vector3(5,1.8,4),new T.Vector3(6,1.1,-10),new T.Vector3(0,.8,-19)]),
 };
 const look=new T.Vector3(),point=new T.Vector3();
 function resize(){mobile=innerWidth<700;const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.fov=mobile?48:38;camera.updateProjectionMatrix();
  const limit=software?(mobile?Math.min(1,640/w):Math.min(1,1100/w)):Math.min(devicePixelRatio,mobile?1.35:1.6);renderer.setPixelRatio(limit);renderer.setSize(w,h,false);metrics.pixelRatio=limit;
  heroType.scale.setScalar(mobile?.51:1);heroType.position.set(mobile?.6:0,mobile?1.2:0,0);portrait.scale.setScalar(mobile?.91:1);portrait.position.x=mobile?.1:1.65;
  product.scale.setScalar(mobile?.56:1);product.position.y=mobile?.3:0;bankType.position.y=mobile?1.1:0;portal.scale.setScalar(mobile?.65:1);
 }
 function pointer(e:PointerEvent){if(e.pointerType==='touch')return;targetX=e.clientX/innerWidth-.5;targetY=e.clientY/innerHeight-.5}
 function leave(){targetX=0;targetY=0}
 function tick(now:number){
  if(disposed||failed||document.hidden)return;
  if(document.documentElement.dataset.creativeEngine==='active'){last=now;metrics.paused=true;return}
  const start=performance.now();const dt=diagnostic.freeze?0:last?Math.min(.1,now-last):1/60;last=now;time+=dt;metrics.paused=false;
  const max=Math.max(1,root.offsetHeight-innerHeight);progress=Math.max(0,Math.min(1,(scrollY-root.offsetTop)/max));const s=labTimeline(progress,mode);
  px+=(targetX-px)*(1-Math.exp(-dt*4));py+=(targetY-py)*(1-Math.exp(-dt*4));
  paths[mode].getPointAt(s.travel,point);if(mobile)point.z+=3;
  point.x+=Math.sin(time*.15)*.075+px*.15;point.y+=Math.cos(time*.17)*.035-py*.08;
  // Keep a forward-facing view through the gallery, then settle on the product stage.
  look.set(point.x*(1-s.travel)*.35,.25,point.z-(mobile?17:14));look.x*=1-ease(.8,1,s.travel);
  camera.position.copy(point);camera.lookAt(look);
  const heroAlpha=mode==='assembly'?1-ease(.2,.48,progress):s.hero;
  hero.visible=heroAlpha>.001;portraitUniforms.uOpacity.value=heroAlpha;
  heroType.traverse(object=>{if(object instanceof T.Mesh)(object.material as T.Material).opacity=heroAlpha});
  const separation=mode==='assembly'?ease(.08,.42,progress):0;
  heroType.position.z=-separation*1.8;heroType.position.x=(mobile?.6:0)-separation*2.1;rearArch.position.x=-separation*5;
  portrait.position.z=1.2-separation*4;portrait.position.x=(mobile?.1:1.65)+separation*1.2;
  product.visible=progress>.17;
  for(const item of devices){const delay=item.index*.032,assembled=ease(.29+delay,.73+delay,progress),remaining=1-assembled;
   item.group.position.copy(item.position);item.group.position.x+=remaining*(item.index%2?5:-5)*(mode==='assembly'?1.7:.8);item.group.position.y+=remaining*(.8+item.index*.12);item.group.position.z-=remaining*(mode==='assembly'?8:4);
   item.group.rotation.copy(item.rotation);item.group.rotation.y+=remaining*(item.index%2?.55:-.55);
   // Bounded idle movement: less than 1cm equivalent, no continuous spinning.
   item.group.position.y+=Math.sin(time*.37+item.index)*.012*assembled;
  }
  portal.visible=s.portal>.001;portal.position.z=-8;portal.rotation.y=mode==='portal'?(1-ease(.06,.3,progress))*.18:0;
  for(const fog of fogs){fog.uniforms.uTime.value=time;fog.uniforms.uOpacity.value=fog.base*(fog.kind==='hero'?heroAlpha:1);if(fogTarget)(fog.object.material as T.MeshBasicMaterial).opacity=fog.uniforms.uOpacity.value;}
  bankType.position.z=Math.sin(time*.16)*.015;
  root.style.setProperty('--lab-hero',String(s.heroCopy));root.style.setProperty('--lab-bank',String(s.productCopy));root.style.setProperty('--lab-progress',`${progress*100}%`);root.dataset.chapter=progress<.5?'hero':'enl';root.dataset.copy=s.heroCopy>.05?'hero':s.productCopy>.05?'bank':'none';
  if(fogTarget){fogBakeUniforms.uTime.value=time;renderer.setRenderTarget(fogTarget);renderer.render(fogBakeScene,fogBakeCamera);renderer.setRenderTarget(null)}
  renderer.render(scene,camera);metrics.frames++;metrics.seconds+=dt;metrics.cpuMs+=performance.now()-start;metrics.progress=progress;metrics.mode=mode;metrics.drawCalls=renderer.info.render.calls+(fogTarget?1:0);metrics.triangles=renderer.info.render.triangles+(fogTarget?2:0);metrics.camera=camera.position.toArray();metrics.geometryCount=renderer.info.memory.geometries;metrics.textureCount=renderer.info.memory.textures;
 }
 function visibility(){gsap.ticker.remove(tick);last=0;metrics.paused=document.hidden;if(!document.hidden&&!failed&&!disposed)gsap.ticker.add(tick)}
 function failure(event:Event){event.preventDefault();failed=true;gsap.ticker.remove(tick);host.dataset.state='fallback';onFailure()}
 resize();host.append(canvas);host.dataset.state='ready';metrics.loaded=true;
 window.addEventListener('resize',resize);window.addEventListener('pointermove',pointer,{passive:true});document.documentElement.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',visibility);canvas.addEventListener('webglcontextlost',failure);visibility();
 const controller={setMode(next:LabMode){mode=next},dispose(){if(disposed)return;disposed=true;gsap.ticker.remove(tick);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',pointer);document.documentElement.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('webglcontextlost',failure);disposables()}};
 signal.addEventListener('abort',controller.dispose,{once:true});return controller;
 }catch(error){disposed=true;disposables();throw error}
}
