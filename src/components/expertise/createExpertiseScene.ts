import {preparedText,yieldToBrowser} from '../../lib/renderPreparation';
import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {expertiseGold,expertiseCodeFiles,morphEase} from '../../config/expertise';
import type {ExpertiseMotion} from '../../hooks/useExpertiseScroll';
import {prepareExpertisePaths,spacedVectorPoints,type SampledPath} from './ExpertisePaths';
import {ExpertiseMorphEngine} from './ExpertiseMorphEngine';
import {expertiseLineMaterial} from './ExpertiseLineMaterial';
import {lightbulbSpatialY} from './lightbulbMotion';
import {stepPointerSpring} from './expertiseMotion';
export interface ExpertiseHandle {setPaused:(paused:boolean)=>void;dispose:()=>void}
export async function createExpertiseScene(surface:HTMLDivElement,root:HTMLElement,motion:ExpertiseMotion,reduced:boolean,signal:AbortSignal):Promise<ExpertiseHandle|undefined>{
 const svg=await preparedText('/images/logo/bongz-logo.svg');if(signal.aborted)return;
 const logo=new SVGLoader().parse(svg),bounds=new THREE.Box2();logo.paths.forEach(path=>path.subPaths.forEach(curve=>curve.getPoints(80).forEach(point=>bounds.expandByPoint(point))));
 const logoCenter=bounds.getCenter(new THREE.Vector2()),logoSize=bounds.getSize(new THREE.Vector2()),normalise=1.75/Math.max(logoSize.x,logoSize.y);
 let renderer:THREE.WebGLRenderer;try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,depth:false,powerPreference:'high-performance'})}catch{return}
 let rendererName='';try{const gl=renderer.getContext(),extension=gl.getExtension('WEBGL_debug_renderer_info');rendererName=extension?String(gl.getParameter(extension.UNMASKED_RENDERER_WEBGL)):String(gl.getParameter(gl.RENDERER))}catch{/* Diagnostic only. */}
 const software=/swiftshader|llvmpipe|software/i.test(rendererName),samples=software?(innerWidth<800?32:48):(innerWidth<800?48:80),LineObject=software?THREE.LineSegments:THREE.Mesh;
 const logoPaths:SampledPath[]=logo.paths.flatMap(path=>path.subPaths.filter(curve=>curve.curves.length&&curve.getLength()>.001).map(curve=>({points:new Float32Array(spacedVectorPoints(curve,samples).flatMap(point=>[(point.x-logoCenter.x)*normalise,(logoCenter.y-point.y)*normalise])),white:0,guide:0,role:'glyph' as const,behaviour:8,tier:0,closed:true,pivot:[0,0] as [number,number]})));
 const area=(path:SampledPath)=>{let sum=0;for(let i=2;i<path.points.length;i+=2)sum+=path.points[i-2]*path.points[i+1]-path.points[i]*path.points[i-1];return Math.abs(sum)};
 logoPaths.sort((a,b)=>area(b)-area(a));logoPaths.forEach((path,i)=>{path.id=i<3?`signature-loop-${i}:0`:`authentic-logo-${i}`;path.role=i<3?'signature':'glyph';path.group='authentic-logo'});
 const prepared=await prepareExpertisePaths(samples);if(signal.aborted){renderer.dispose();renderer.forceContextLoss();return}
 await yieldToBrowser();const sourceTargets=[...prepared,logoPaths],engine=new ExpertiseMorphEngine(sourceTargets,samples,software);
 const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');surface.append(canvas);
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,10);camera.position.z=2;
 const material=expertiseLineMaterial();material.uniforms.uNative.value=software?1:0;
 const mesh=new LineObject(engine.geometry,material);mesh.frustumCulled=false;const spatial=new THREE.Group();spatial.add(mesh);scene.add(spatial);
 const logoGeometry=new THREE.ShapeGeometry(logo.paths.flatMap(path=>SVGLoader.createShapes(path)),32);logoGeometry.translate(-logoCenter.x,-logoCenter.y,0);logoGeometry.scale(normalise,-normalise,1);
 const logoMaterial=new THREE.MeshBasicMaterial({color:expertiseGold,transparent:true,opacity:0,depthTest:false,side:THREE.DoubleSide});logoMaterial.forceSinglePass=true;
 const logoMesh=new THREE.Mesh(logoGeometry,logoMaterial);scene.add(logoMesh);
 const markerGeometry=new THREE.BufferGeometry(),markerPositions=new Float32Array(12*3);markerGeometry.setAttribute('position',new THREE.BufferAttribute(markerPositions,3));
 const markerMaterial=new THREE.PointsMaterial({color:expertiseGold,size:3.4,sizeAttenuation:false,transparent:true,depthTest:false});
 const markers=new THREE.Points(markerGeometry,markerMaterial);markers.frustumCulled=false;scene.add(markers);
 const flows=sourceTargets.map(paths=>paths.filter(path=>path.role==='flow'));
 const springState=new Float64Array([9,9,0,0]);
 const pointer=new THREE.Vector2(9,9),target=new THREE.Vector2(9,9),previousPointer=new THREE.Vector2(9,9);
 let width=0,height=0,centerX=0,centerY=0,artY=0,scale=300,frame=0,lastTime=0,time=0,rendered=motion.target,previousPair=-1,previousStage=-1,closed=false,paused=false,failed=false,quality=1,averageFrame=.016,qualityFrames=0,previousReduced=-1,pointerSpeed=0,lastPointerAt=0;
 let codeTab=0,codeStarted=-1,lastCharacters=-1,wasCodeActive=false,autoTabAt=0;let placedX=NaN,placedY=NaN,placedBaseY=NaN,placedScale=NaN,placedWidth=0,placedHeight=0,lastCodeOpacity=-1,lastArchitectureOpacity=-1;
 const codeLines=Array.from(root.querySelectorAll<HTMLElement>('[data-code-start]'));
 const cursor=root.querySelector<HTMLElement>('.expertise-code-cursor');
 const architectureNodes=[[103,126,71,34,0],[497,126,71,34,1],[300,243,85,32,2],[101,375,72,35,3],[300,375,75,35,4],[497,375,72,35,5],[190,507,47,48,6],[410,507,47,48,6],[300,48,67,30,7],[561,247,17,29,8]];
 const debug={frames:0,time:0,stage:0,target:0,pointer:[9,9],pointerVelocity:0,drawCalls:0,cpuMilliseconds:0,activeSeconds:0,paths:engine.count,samples,verticesPerSegment:software?6:1,renderer:rendererName,paused:false,nodeId:-1,impulseAt:-100,codeTab:0,projectedScreenY:0,spatialY:0,scroll:0,bulbEntry:0,bulbExit:0,matchedTracks:engine.targets.map(paths=>paths.filter(Boolean).length)};
 if(import.meta.env.DEV)Object.assign(canvas,{__expertiseMetrics:debug,__expertiseGeometry:engine.geometry,__expertiseTracks:engine.targets,__expertiseProjection:()=>({matrixWorld:mesh.matrixWorld.elements.slice(),camera:camera.projectionMatrix.elements.slice(),centre:material.uniforms.uCenter.value.toArray(),anchor:motion.figureFrames?.[5]?.y,scroll:motion.scroll})});
 const projectedOrigin=new THREE.Vector3();
 const place=()=>{
  const mobile=width<800,frames=motion.figureFrames,index=Math.min(6,Math.floor(rendered)),fraction=rendered-index;
  if(frames?.length===7){const a=frames[index],b=frames[Math.min(6,index+1)];centerX=THREE.MathUtils.lerp(a.x,b.x,fraction);centerY=THREE.MathUtils.lerp(a.y,b.y,fraction)-motion.scroll;}
  else{centerX=width*(mobile?.5:.725);centerY=height*.53}
  scale=mobile?Math.min(width*.485,height*.31):Math.min(width*.285,height*.43);
  centerY=THREE.MathUtils.clamp(centerY,scale*.88+65,height-scale*.88-22);
  const bulbY=motion.figureFrames?.[5]?.y;const spatialY=bulbY===undefined?centerY:lightbulbSpatialY(rendered,bulbY,motion.scroll,centerY);spatial.position.y=centerY-spatialY;artY=spatialY;
  if(Math.abs(centerX-placedX)+Math.abs(artY-placedY)+Math.abs(centerY-placedBaseY)+Math.abs(scale-placedScale)<.001&&width===placedWidth&&height===placedHeight)return;placedX=centerX;placedY=artY;placedBaseY=centerY;placedScale=scale;placedWidth=width;placedHeight=height;
  material.uniforms.uCenter.value.set(centerX-width/2,height/2-centerY);material.uniforms.uScale.value=scale;
  logoMesh.position.set(centerX-width/2,height/2-centerY,-.01);logoMesh.scale.setScalar(scale);
  root.style.setProperty('--art-left',`${centerX-scale}px`);root.style.setProperty('--art-top',`${artY-scale}px`);root.style.setProperty('--art-size',`${scale*2}px`);root.style.setProperty('--art-font',`${Math.max(7,scale*.027)}px`);
  root.style.setProperty('--code-left',`${centerX-scale*.45}px`);root.style.setProperty('--code-top',`${centerY-scale*.50}px`);root.style.setProperty('--code-width',`${scale*1.29}px`);root.style.setProperty('--code-font',`${Math.max(7,scale*.0255)}px`);
 };
 const resize=()=>{width=innerWidth;height=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,software?1:width<800?1.5:1.75)*quality);renderer.setSize(width,height);camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();place();previousReduced=-1};
 const selectTab=(tab:number)=>{if(tab===codeTab)return;codeTab=tab;codeStarted=time;lastCharacters=-1;autoTabAt=time+12;root.dataset.codeTab=String(tab)};
 const pointerMove=(event:PointerEvent)=>{
  if(reduced||paused)return;if(event.pointerType==='touch'&&event.buttons===0)return;
  target.set((event.clientX-centerX)/scale,(artY-event.clientY)/scale);const now=performance.now();pointerSpeed=Math.min(2,target.distanceTo(previousPointer)/Math.max(.016,(now-lastPointerAt)/1000)*.025);previousPointer.copy(target);lastPointerAt=now;
  if(Math.abs(rendered-3)<.2){const x=target.x*300+300,y=300-target.y*300;if(y>108&&y<140&&x>134&&x<540)selectTab(Math.min(2,Math.floor((x-134)/135)));else if(x>30&&x<125&&y>165&&y<247)selectTab(Math.min(2,Math.max(0,Math.floor((y-139)/28)-1)))}
  root.style.setProperty('--expertise-grid-x',`${(event.clientX/width-.5)*5}px`);
 };
 const resetPointer=()=>{target.set(9,9);pointerSpeed=0;root.style.setProperty('--expertise-grid-x','0px')};
 const pointerDown=(event:PointerEvent)=>{if(reduced||paused||(event.target as HTMLElement).closest('a,button'))return;const x=(event.clientX-centerX)/scale,y=(artY-event.clientY)/scale;if(Math.hypot(x,y)<1.3)material.uniforms.uImpulse.value.set(x,y,time)};
 const updateCode=()=>{
  const active=Math.abs(rendered-3)<.35;
  if(active&&!wasCodeActive){codeStarted=time;autoTabAt=time+12;lastCharacters=-1}
  wasCodeActive=active;if(!active)return;
  if(!reduced&&time>autoTabAt)selectTab((codeTab+1)%3);
  const source=expertiseCodeFiles[codeTab].code,characters=reduced?source.length:Math.min(source.length,Math.max(0,Math.floor(source.length*.55+(time-codeStarted)*190)));
  if(characters===lastCharacters)return;lastCharacters=characters;
  for(const line of codeLines){const start=Number(line.dataset.codeStart),length=Number(line.dataset.codeLength);line.style.setProperty('--reveal',`${Math.max(0,Math.min(length,characters-start))}ch`)}
  const prefix=source.slice(0,characters),rows=prefix.split('\n');const visibleRows=Math.floor((scale*260/300)/(Math.max(7,scale*.0255)*1.55));root.style.setProperty('--editor-row-offset',String(Math.max(0,rows.length-visibleRows+1)));cursor?.style.setProperty('--cursor-row',String(rows.length-1));cursor?.style.setProperty('--cursor-col',String(rows[rows.length-1].length));
 };
 const tick=(now:number)=>{
  frame=0;if(closed||paused||document.hidden)return;
  const started=performance.now(),elapsed=lastTime?(now-lastTime)/1000:.016,dt=Math.min(.1,elapsed);lastTime=now;time+=elapsed;averageFrame=THREE.MathUtils.lerp(averageFrame,Math.min(.2,elapsed),.06);qualityFrames++;
  if(!reduced&&qualityFrames%90===0&&time>2&&averageFrame>.038&&quality>.8){quality=Math.max(.8,quality*.9);renderer.setPixelRatio(Math.min(devicePixelRatio,software?1:width<800?1.5:1.75)*quality);renderer.setSize(width,height,false)}
  rendered=reduced?motion.target:THREE.MathUtils.damp(rendered,motion.target,20,dt);if(Math.abs(rendered-motion.target)<.0001)rendered=motion.target;
  place();stepPointerSpring(springState,target.x,target.y,dt);pointer.set(springState[0],springState[1]);pointerSpeed*=Math.exp(-dt*5);
  const pair=Math.min(5,Math.floor(rendered)),fraction=rendered>=6?1:rendered-pair;if(pair!==previousPair){engine.select(pair);previousPair=pair}
  material.uniforms.uMorph.value=morphEase(fraction);material.uniforms.uTime.value=time;material.uniforms.uStage.value=rendered;material.uniforms.uMotion.value=reduced||rendered>5.96?0:1;material.uniforms.uDraw.value=reduced?1.4:Math.min(1.4,time*.68);
  material.uniforms.uPointer.value.copy(pointer);material.uniforms.uPointerSpeed.value=pointerSpeed;material.uniforms.uVelocity.value=THREE.MathUtils.damp(material.uniforms.uVelocity.value,motion.velocity,6,dt);motion.velocity*=Math.exp(-dt*4);
  let node=-1;if(Math.abs(rendered-4)<.25)for(const [x,y,halfW,halfH,id] of architectureNodes)if(Math.abs(pointer.x-(x-300)/300)<halfW/300&&Math.abs(pointer.y-(300-y)/300)<halfH/300){node=id;break}material.uniforms.uNodeId.value=node;
  const active=Math.round(rendered);if(active!==previousStage){root.dataset.discipline=String(active);previousStage=active}
  const codeOpacity=1-THREE.MathUtils.smoothstep(Math.abs(rendered-3),.10,.34),architectureOpacity=1-THREE.MathUtils.smoothstep(Math.abs(rendered-4),.10,.34);if(codeOpacity!==lastCodeOpacity){root.style.setProperty('--code-opacity',String(codeOpacity));lastCodeOpacity=codeOpacity}if(architectureOpacity!==lastArchitectureOpacity){root.style.setProperty('--architecture-opacity',String(architectureOpacity));lastArchitectureOpacity=architectureOpacity}updateCode();
  logoMaterial.opacity=THREE.MathUtils.smoothstep(rendered,5.86,6);logoMesh.visible=logoMaterial.opacity>.001;
  const paths=flows[active];markers.visible=!reduced&&time>1.8&&active<5&&Math.abs(rendered-active)<.20&&paths.length>0;
  if(markers.visible){markerMaterial.opacity=1-THREE.MathUtils.smoothstep(Math.abs(rendered-active),.04,.20);for(let i=0;i<12;i++){
   const path=paths[i%paths.length].points,t=(i%2?1-(time*.095+i*.137)%1:(time*.13+i*.137)%1)*(samples-1),j=Math.floor(t),blend=t-j,next=Math.min(samples-1,j+1);let x=THREE.MathUtils.lerp(path[j*2],path[next*2],blend),y=THREE.MathUtils.lerp(path[j*2+1],path[next*2+1],blend);
   if(active===0){const breath=1+Math.sin(time*.73)*.006;x*=breath;y*=breath}markerPositions[i*3]=centerX-width/2+x*scale;markerPositions[i*3+1]=height/2-artY+y*scale;
  }markerGeometry.attributes.position.needsUpdate=true}
  if(!reduced||previousReduced!==rendered){renderer.render(scene,camera);if(failed){root.dataset.expertiseEngine='fallback';dispose();return}debug.frames++;previousReduced=rendered}
  if(import.meta.env.DEV){projectedOrigin.set(material.uniforms.uCenter.value.x,material.uniforms.uCenter.value.y,0).applyMatrix4(mesh.matrixWorld).project(camera);debug.projectedScreenY=(1-projectedOrigin.y)*height/2;debug.spatialY=spatial.position.y;debug.scroll=motion.scroll;debug.bulbEntry=THREE.MathUtils.smoothstep(rendered,4.05,4.98);debug.bulbExit=THREE.MathUtils.smoothstep(rendered,5.02,5.85)}
  debug.nodeId=node;debug.impulseAt=material.uniforms.uImpulse.value.z;debug.codeTab=codeTab;debug.time=time;debug.stage=rendered;debug.target=motion.target;debug.pointer[0]=pointer.x;debug.pointer[1]=pointer.y;debug.pointerVelocity=pointerSpeed;debug.drawCalls=renderer.info.render.calls;debug.cpuMilliseconds+=performance.now()-started;debug.activeSeconds+=elapsed;frame=requestAnimationFrame(tick);
 };
 const restart=()=>{if(!closed&&!paused&&!document.hidden&&!frame){lastTime=0;frame=requestAnimationFrame(tick)}};
 const setPaused=(value:boolean)=>{paused=value||failed;debug.paused=paused;surface.dataset.state=failed?'fallback':paused?'paused':'running';if(frame){cancelAnimationFrame(frame);frame=0}restart()};
 const visibility=()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0}else restart()};
 const lost=(event:Event)=>{event.preventDefault();failed=true;setPaused(true);root.dataset.expertiseEngine='fallback'};
 const dispose=()=>{closed=true;if(frame)cancelAnimationFrame(frame);window.removeEventListener('resize',resize);root.removeEventListener('pointermove',pointerMove);root.removeEventListener('pointerleave',resetPointer);root.removeEventListener('pointerup',resetPointer);root.removeEventListener('pointerdown',pointerDown);document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('webglcontextlost',lost);engine.dispose();material.dispose();logoGeometry.dispose();logoMaterial.dispose();markerGeometry.dispose();markerMaterial.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();surface.dataset.state='disposed'};
 renderer.debug.onShaderError=()=>{failed=true};resize();await renderer.compileAsync(scene,camera);if(signal.aborted){dispose();return}if(failed){dispose();return}rendered=motion.target;tick(performance.now());if(failed||closed)return;root.dataset.expertiseEngine='webgl';surface.dataset.state='running';root.dataset.codeTab='0';
 window.addEventListener('resize',resize);root.addEventListener('pointermove',pointerMove,{passive:true});root.addEventListener('pointerleave',resetPointer);root.addEventListener('pointerup',resetPointer);root.addEventListener('pointerdown',pointerDown,{passive:true});document.addEventListener('visibilitychange',visibility);canvas.addEventListener('webglcontextlost',lost);restart();return{setPaused,dispose};
}
