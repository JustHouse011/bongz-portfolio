import {preparedImage,preparedText,yieldToBrowser} from '../../lib/renderPreparation';
import * as THREE from 'three';
import gsap from 'gsap';
import {ExpertiseMorphEngine} from '../expertise/ExpertiseMorphEngine';
import {aboutGold,clamp01,connectionPoints,portraitFit,technologyLinks} from './aboutMotion';
import {createAboutScroll} from './AboutScrollController';
import {createAboutPointer} from './AboutPointerController';
import {prepareAboutLogo,prepareAboutStages} from './AboutGeometry';
import {aboutUniforms,aboutLineMaterial,portraitMaterial,fabricMaterial} from './AboutShaders';
import {createCreativePencil,prepareWritingGlyphs} from './CreativePencil';
import {createNerdPortrait} from './NerdPortrait';
import {createThoughtArchitecture} from './ThoughtArchitecture';
import {portraitPhase,mobileModuleTransform,stageWeights,easeBetween} from './livingLineMotion';
import {handoverEnvelope} from './GoldenThreadDirector';
import {createGoldenThread} from './GoldenThread';
import {createLivingBatch,type LineRecord} from './LivingLineBatch';
import {createPortraitGeometry} from './portraitGeometry';
import {aboutSpatialTravel,documentScreenY,placeDocumentAnchor} from './spatialMotion';
import {motionTokens} from '../../motion/tokens';
import {createScrollDiagnostics} from './ScrollDiagnostics';
function measured<T>(label:string,work:()=>T){if(!import.meta.env.DEV)return work();const start=performance.now(),value=work();performance.measure('phase90:'+label,{start,duration:performance.now()-start});return value}
export interface AboutHandle{setPaused(value:boolean):void;setMotionPaused(value:boolean):void;dispose():void}
export async function createAboutScene(surface:HTMLElement,root:HTMLElement,reduced:boolean,signal:AbortSignal):Promise<AboutHandle|undefined>{
 let renderer:THREE.WebGLRenderer;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,depth:false,powerPreference:'high-performance'})}catch{return}
 const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');
 const gl=renderer.getContext(),extension=gl.getExtension('WEBGL_debug_renderer_info'),gpu=extension?String(gl.getParameter(extension.UNMASKED_RENDERER_WEBGL)):'unknown',software=/SwiftShader|llvmpipe|software/i.test(gpu);
 const mobile=innerWidth<700,samples=software?(mobile?32:48):72;
 const image=root.querySelector<HTMLImageElement>('.about-portrait img')!;
 try{await image.decode()}catch{/* The original picture remains the fallback. */}
 const assets=await Promise.allSettled([preparedImage(image.currentSrc||image.src).then(image=>new THREE.Texture(image)),preparedText('/images/logo/bongz-logo.svg'),preparedText('/images/about/bongz-line-portrait.svg')]);
 if(assets[0].status==='rejected'||assets[1].status==='rejected'||assets[2].status==='rejected'){if(assets[0].status==='fulfilled')assets[0].value.dispose();renderer.dispose();renderer.forceContextLoss();return}
 const texture=assets[0].value,svg=assets[1].value,portraitSvg=assets[2].value;
 if(signal.aborted){texture.dispose();renderer.dispose();renderer.forceContextLoss();return}
 texture.needsUpdate=true;texture.colorSpace=THREE.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;
 const uniforms=aboutUniforms();uniforms.uInteractionStrength.value=reduced?0:1;
 const stages=await prepareAboutStages(samples);if(signal.aborted){texture.dispose();renderer.dispose();renderer.forceContextLoss();return}
 await yieldToBrowser();const logo=await prepareAboutLogo(svg,samples);await prepareWritingGlyphs();if(signal.aborted){logo.fill.dispose();texture.dispose();renderer.dispose();renderer.forceContextLoss();return}
 // Explicit semantic signature loops are the only contours paired with the authentic logo.
 logo.paths.filter(path=>path.closed).sort((a,b)=>{const size=(p:typeof a)=>Math.max(...p.points)-Math.min(...p.points);return size(b)-size(a)}).slice(0,3).forEach((path,i)=>{path.id=`signature-${i}:0`});
 await yieldToBrowser();
 const engine=measured('morph',()=>new ExpertiseMorphEngine([...stages,logo.paths],samples,software)),material=aboutLineMaterial(uniforms);
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-innerWidth/2,innerWidth/2,innerHeight/2,-innerHeight/2,-10,10);
 const lines=software?new THREE.LineSegments(engine.geometry,material):new THREE.Mesh(engine.geometry,material);lines.frustumCulled=false;lines.renderOrder=2;scene.add(lines);
 const photoMaterial=portraitMaterial(uniforms);photoMaterial.uniforms.uImage.value=texture;
 const photoGeometry=createPortraitGeometry(mobile),photo=new THREE.Mesh(photoGeometry,photoMaterial);photo.renderOrder=0;scene.add(photo);
 const pencil=await createCreativePencil(uniforms);await yieldToBrowser();const nerd=measured('portrait',()=>createNerdPortrait(portraitSvg,uniforms)),architecture=measured('architecture',()=>createThoughtArchitecture(uniforms));scene.add(pencil.group,nerd.mesh,architecture.mesh);
 const spatialRig=(mesh:THREE.Object3D,name:string)=>{const spatial=new THREE.Group(),transition=new THREE.Group();spatial.name=`${name}-spatial`;transition.name=`${name}-transition`;spatial.add(transition);transition.add(mesh);scene.add(spatial);return{spatial,transition}};
 const faceRig=spatialRig(nerd.mesh,'portrait'),cubeRig=spatialRig(architecture.mesh,'architecture'),approachArt=root.querySelector<HTMLElement>('.about-approach-art');
 nerd.uniforms.uCentre.value.set(0,0);architecture.uniforms.uCentre.value.set(0,0);
 // Desktop/tablet: release the art into its flow slot (WebGL cubes travel independently). Single column: keep the approved CSS sticky band (Phase 9.3.1).
 const positionArt=()=>{if(!approachArt||reduced)return;const stacked=innerWidth<=motionTokens.responsive.singleColumn;approachArt.style.position=stacked?'':'relative';approachArt.style.top=stacked?'':'auto';approachArt.style.transform=''};positionArt();
 const logoRecords:LineRecord[]=[];logo.paths.filter(p=>p.role==='signature').forEach((path,index)=>{const count=path.points.length/2;for(let i=0;i<count-1;i++)logoRecords.push({a:[path.points[i*2],path.points[i*2+1],0],b:[path.points[i*2+2],path.points[i*2+3],0],start:i/(count-1),end:(i+1)/(count-1),delay:index*.002,width:1.5,path:index})});
 const signature=createLivingBatch(logoRecords,uniforms,true),thread=createGoldenThread(uniforms,nerd.threadAnchors,logo.paths);scene.add(signature.mesh,thread.mesh);
 const logoMaterial=new THREE.MeshBasicMaterial({color:aboutGold,side:THREE.DoubleSide,transparent:true,opacity:0,depthTest:false,depthWrite:false}),logoMesh=new THREE.Mesh(logo.fill,logoMaterial);logoMesh.renderOrder=3;scene.add(logoMesh);
 // Continuous parallel mathematical curves, never a particle or metallic surface.
 const fabricPositions:number[]=[],fabricCount=mobile?18:28;
 for(let row=0;row<fabricCount;row++)for(let i=0;i<79;i++){const x=-1.3+i/79*2.6,y=-1.2+row/(fabricCount-1)*2.4;fabricPositions.push(x,y,0,x+2.6/79,y,0)}
 const fabricGeometry=new THREE.BufferGeometry();fabricGeometry.setAttribute('position',new THREE.Float32BufferAttribute(fabricPositions,3));const fabricShader=fabricMaterial(uniforms),fabric=new THREE.LineSegments(fabricGeometry,fabricShader);fabric.frustumCulled=false;fabric.renderOrder=1;scene.add(fabric);
 // A single reusable connection batch follows the measured HTML tiles.
 const linkSamples=40,linkGeometry=new THREE.BufferGeometry(),linkPositions=new Float32Array(technologyLinks.length*(linkSamples-1)*6),linkProgress=new Float32Array(technologyLinks.length*(linkSamples-1)*2),linkPairs=new Float32Array(linkProgress.length*2);
 for(let link=0;link<technologyLinks.length;link++)for(let j=0;j<linkSamples-1;j++)for(let k=0;k<2;k++){const index=(link*(linkSamples-1)+j)*2+k;linkProgress[index]=(j+k)/(linkSamples-1);linkPairs[index*2]=technologyLinks[link][0];linkPairs[index*2+1]=technologyLinks[link][1]}
 linkGeometry.setAttribute('position',new THREE.BufferAttribute(linkPositions,3));linkGeometry.setAttribute('aProgress',new THREE.BufferAttribute(linkProgress,1));linkGeometry.setAttribute('aPair',new THREE.BufferAttribute(linkPairs,2));
 const linkMaterial=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{...uniforms,uSelected:{value:-1},uReveal:{value:0},uPreviousSelected:{value:-1},uPreviousReveal:{value:0},uOffset:{value:0}},vertexShader:`attribute float aProgress;attribute vec2 aPair;uniform float uOffset,uSelected,uReveal,uPreviousSelected,uPreviousReveal,uTime;uniform vec2 uMouse,uResolution;varying float vAlpha;void main(){vec3 p=position;p.y+=uOffset;vec2 pixel=vec2(p.x+uResolution.x*.5,uResolution.y*.5-p.y),delta=pixel-uMouse;float proximity=exp(-dot(delta,delta)/15000.);p.xy+=vec2(delta.x,-delta.y)*proximity*.025*sin(aProgress*3.14159265);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);float related=1.-step(.1,min(abs(aPair.x-uSelected),abs(aPair.y-uSelected)));float reveal=smoothstep(aProgress-.02,aProgress+.02,uReveal);float marker=pow(max(0.,1.-abs(aProgress-fract(uTime*.22+aPair.x*.13))*30.),3.);float previous=1.-step(.1,min(abs(aPair.x-uPreviousSelected),abs(aPair.y-uPreviousSelected)));float outgoing=smoothstep(aProgress-.02,aProgress+.02,uPreviousReveal);vAlpha=min(1.,related*reveal+previous*outgoing)*(.42+marker*.55);}`,fragmentShader:`uniform vec3 uBrandGold;varying float vAlpha;void main(){if(vAlpha<.004)discard;gl_FragColor=vec4(uBrandGold,vAlpha);
#include <colorspace_fragment>
}`});
 const links=new THREE.LineSegments(linkGeometry,linkMaterial);links.frustumCulled=false;links.renderOrder=4;scene.add(links);
 const scroll=createAboutScroll(root),pointer=createAboutPointer(root,reduced),toolBounds=new THREE.Vector4();
 const diagnostics=import.meta.env.DEV?createScrollDiagnostics(canvas,camera,scroll,pencil,nerd,architecture):undefined;
 if(import.meta.env.DEV)Object.assign(canvas,{__spatialAudit:diagnostics});
 let revealStart=-1,closed=false,paused=false,motionPaused=false,failed=false,width=innerWidth,height=innerHeight,quality=software?.9:1,time=0,lastTime=0,rendered=scroll.state.stage,pair=-1,layoutVersion=-1,lastReduced=-1,frameAverage=1/60,frameCount=0,linkReveal=0,lastSelected=-1,previousSelected=-1,previousReveal=0,activePrinciple=-1;
 const metrics={frames:0,time:0,stage:rendered,target:rendered,drawCalls:0,cpuMilliseconds:0,renderer:gpu,paused:false,selected:-1,ripples:0,paths:engine.count,samples,pointer:[-2000,-2000],layoutVersion:0,geometries:0,textures:0,writingProgress:0,writingPose:pencil.pose,portraitExit:0,portraitReveal:0,fingerprintDraw:0,portraitBuild:0,portraitDissolve:0,approvedPortraitPaths:nerd.sourcePaths,portraitGroups:nerd.groups,approachProgress:0,activePrinciple:0,livingSegments:nerd.records+architecture.records,motionPaused:false,handovers:scroll.state.handovers,choreography:scroll.state.choreography,threadEnvelopes:new Array<number>(6).fill(0),threadStrands:thread.strands,architectureRelease:0,signatureBuild:0,portraitScreenY:0,cubeScreenY:0,portraitSpatialOffset:0,cubeSpatialOffset:0,spatialLag:0};
 const pointerMedia=matchMedia('(pointer:fine)');const principles=Array.from(root.querySelectorAll<HTMLElement>('.about-principle'));const mobileModules=Array.from(root.querySelectorAll<SVGGElement>('[data-module]')).map(el=>({el,path:el.querySelector('path')!,coords:el.getAttribute('data-module')!.split(',').map(Number)})),mobileMeasure=root.querySelector<SVGGElement>('[data-measure]');let mobileProgress=NaN,mobileRelease=NaN;
 if(import.meta.env.DEV)Object.assign(canvas,{__aboutMetrics:metrics,__aboutGeometry:engine.geometry,__aboutLayout:scroll.state,__aboutWriting:pencil.writing,__aboutPortrait:photoMaterial.uniforms,__aboutSpatial:{portrait:faceRig,cube:cubeRig}});
 const resize=()=>{width=innerWidth;height=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,software?1:width<700?1.25:1.6)*quality);renderer.setSize(width,height,false);camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();uniforms.uResolution.value.set(width,height);lastReduced=-1};
 const placement=(index:number)=>{
  const b=scroll.state.rects[index],small=width<700;
  if(index===0){const fit=portraitFit(scroll.state.portrait,image.naturalWidth,image.naturalHeight);return{x:fit.x+fit.width/2,y:fit.y+fit.height/2,size:fit.height/2}}
  if(index===1){const frame=scroll.state.pencil;return{x:frame.x+frame.width/2,y:frame.y+frame.width/2,size:frame.width/2}};
  if(index===2){const counter=scroll.state.counter;return{x:counter.x+counter.width*.5,y:counter.y+counter.height*.58,size:Math.min(width*(small?.40:.26),b.height*.39)}}
  if(index===3)return{x:width*.52,y:b.y+b.height*.46,size:width*.48};
  if(index===4)return{x:b.x+b.width/2,y:b.y+b.height/2,size:Math.min(b.width*.48,b.height*.48)};
  if(index===5){const f=scroll.state.approachVisual;return{x:f.x+f.width/2,y:b.y+b.height*.5,size:Math.min(f.width,f.height)*.36}}
  return{x:width*(small?.75:.79),y:b.y+b.height*.24,size:Math.min(width*(small?.20:.15),b.height*.20)};
 };
 const updateLinks=()=>{
  toolBounds.set(Math.min(...scroll.state.tools.map(b=>b.x)),Math.min(...scroll.state.tools.map(b=>b.y)),Math.max(...scroll.state.tools.map(b=>b.x+b.width)),Math.max(...scroll.state.tools.map(b=>b.y+b.height)));
  for(let i=0;i<technologyLinks.length;i++){const [a,b]=technologyLinks[i],points=connectionPoints(scroll.state.tools[a],scroll.state.tools[b],linkSamples);for(let j=0;j<linkSamples-1;j++)for(let k=0;k<2;k++){const index=(i*(linkSamples-1)+j)*6+k*3;linkPositions[index]=points[(j+k)*3]-width/2;linkPositions[index+1]=height/2-points[(j+k)*3+1];linkPositions[index+2]=0}}
  linkGeometry.attributes.position.needsUpdate=true;layoutVersion=scroll.state.version;metrics.layoutVersion=layoutVersion;
 };
 const words=Array.from(root.querySelectorAll<HTMLElement>('.about-marquee-word')),track=root.querySelector<HTMLElement>('.about-marquee-track')!,headingLines=Array.from(root.querySelectorAll<HTMLElement>('.about-hero-heading .headline-line'));
 const headingGains=headingLines.map(()=>NaN),headingWaves=headingLines.map(()=>'');
 let marqueeX=0,marqueeWidth=1;const wordBoxes:Array<{x:number;width:number}>=[],glyphBoxes:Array<{element:HTMLElement;x:number;word:number}>=[];
 const measureTypography=()=>{marqueeWidth=track.scrollWidth/2;wordBoxes.splice(0);glyphBoxes.splice(0);words.forEach((word,index)=>{wordBoxes.push({x:word.offsetLeft,width:word.offsetWidth});word.querySelectorAll<HTMLElement>('.about-marquee-glyph').forEach(element=>glyphBoxes.push({element,x:element.offsetLeft+element.offsetWidth/2+word.offsetLeft,word:index}))})};measureTypography();
 const tick=(clock:number,deltaMs:number)=>{
  if(closed||paused||document.hidden)return;
  const start=performance.now(),dt=Math.min(.1,Math.max(.001,deltaMs/1000));if(!motionPaused&&!reduced)time+=lastTime?Math.max(0,clock-lastTime):dt;lastTime=clock;uniforms.uInteractionStrength.value=motionPaused||reduced?0:1;
  const state=scroll.state;rendered=reduced?state.stage:THREE.MathUtils.damp(rendered,state.stage,22,dt);if(Math.abs(rendered-state.stage)<.0001)rendered=state.stage;
  pointer.step(dt,time);uniforms.uTime.value=time;uniforms.uMouse.value.set(pointer.position.x,pointer.position.y);uniforms.uPointerVelocity.value=pointer.velocity;uniforms.uScroll.value=state.scroll;uniforms.uScrollVelocity.value=THREE.MathUtils.damp(uniforms.uScrollVelocity.value,state.velocity,7,dt);state.velocity*=Math.exp(-dt*4);uniforms.uSectionProgress.value=rendered;uniforms.uTransitionProgress.value=rendered%1;uniforms.uRipples.value=pointer.ripples;
  const morphStage=rendered<=4?rendered:4+Math.max(0,rendered-5),nextPair=Math.min(4,Math.floor(morphStage)),fraction=morphStage>=5?1:morphStage-nextPair;if(nextPair!==pair){engine.select(nextPair);pair=nextPair}uniforms.uSectionProgress.value=morphStage;
  material.uniforms.uMorph.value=fraction*fraction*(3-2*fraction);material.uniforms.uMode.value=clamp01(rendered-1);
  const a=placement(Math.floor(rendered)),b=placement(Math.min(6,Math.floor(rendered)+1)),x=THREE.MathUtils.lerp(a.x,b.x,rendered%1),y=THREE.MathUtils.lerp(a.y,b.y,rendered%1)-state.scroll,size=THREE.MathUtils.lerp(a.size,b.size,rendered%1);
  material.uniforms.uCenter.value.set(x-width/2,height/2-y);material.uniforms.uScale.value=size;material.uniforms.uAlpha.value=rendered<1?THREE.MathUtils.lerp(.48,.25,rendered):rendered<2?THREE.MathUtils.lerp(.25,.80,rendered-1):rendered>4?.85:.7;material.uniforms.uDraw.value=reduced?1.1:Math.min(1.1,time*.45);
  material.uniforms.uAlpha.value*=1-easeBetween(0,.38,state.handovers[3]);lines.visible=y+size>0&&y-size<height&&material.uniforms.uAlpha.value>.001;
  const photoBox=portraitFit(state.portrait,image.naturalWidth,image.naturalHeight),exit=clamp01(state.scroll/Math.max(1,state.rects[0].height*.8));
  photo.visible=state.scroll<state.rects[0].height;placeDocumentAnchor(photo.position,photoBox.x+photoBox.width/2,photoBox.y+photoBox.height/2,state.scroll,width,height);photo.scale.set(photoBox.width,photoBox.height,1);photoMaterial.uniforms.uImageRect.value.set(photoBox.x,photoBox.y-state.scroll,photoBox.width,photoBox.height);photoMaterial.uniforms.uExit.value=reduced?0:exit;uniforms.uPortraitExit.value=reduced?0:exit;metrics.portraitExit=exit;photoMaterial.uniforms.uOpacity.value=1-THREE.MathUtils.smoothstep(exit,.9,1);
  const now=performance.now()/1000;if(revealStart<0)revealStart=now;const revealT=clamp01((now-revealStart)/(reduced?motionTokens.imageReveal.reducedDuration:motionTokens.imageReveal.duration));photoMaterial.uniforms.uReveal.value=reduced?1:motionTokens.imageReveal.ease(revealT);photoMaterial.uniforms.uOpacity.value*=THREE.MathUtils.smoothstep(revealT,0,reduced?1:motionTokens.imageReveal.fadePortion);metrics.portraitReveal=revealT;if(revealT<1)lastReduced=-1;
  const writingProgress=clamp01((height*.65-(state.pencil.y-state.scroll))/(state.pencil.height+height*.12)),pencilAlpha=THREE.MathUtils.smoothstep(rendered,.15,.50)*(1-THREE.MathUtils.smoothstep(rendered,1.4,1.92));pencil.update(writingProgress,state.pencil.x,documentScreenY(state.pencil.y,state.scroll),state.pencil.width,pencilAlpha,time,reduced);metrics.writingProgress=reduced?1:writingProgress;
  material.uniforms.uPencilRect.value.set(state.pencil.x-8,state.pencil.y-state.scroll-24,state.pencil.x+state.pencil.width+8,Math.max(state.pencil.y+state.pencil.height,state.pencilSupport.y+state.pencilSupport.height)-state.scroll+8);material.uniforms.uPencilMask.value=pencilAlpha;
  const nr=state.rects[4],nt=nr.y-state.scroll,np=portraitPhase(nt,nr.height,height),interact=motionPaused||reduced||!pointerMedia.matches?0:1,px=pointer.position.x<0?0:(pointer.position.x/width-.5),py=pointer.position.y<0?0:(pointer.position.y/height-.5);
  np.exit=easeBetween(0,.76,state.handovers[4]);
  // Phase 9.3: the approved document anchor plus a screen-space travel offset, written once per frame to the outer group only.
  const portraitSlotY=documentScreenY(nr.y+nr.height/2,state.scroll),travel=aboutSpatialTravel(state,width,height,reduced),portraitTravel=travel.portrait,portraitY=portraitSlotY+portraitTravel;placeDocumentAnchor(faceRig.spatial.position,nr.x+nr.width/2,nr.y+nr.height/2+portraitTravel,state.scroll,width,height);metrics.portraitScreenY=portraitY;metrics.portraitSpatialOffset=portraitTravel;const nerdOnscreen=!reduced&&portraitY-nr.height/2<height&&portraitY+nr.height/2>0;
  nerd.uniforms.uSize.value=Math.min(nr.width,nr.height)*.48;nerd.uniforms.uBuild.value=np.build;nerd.uniforms.uExit.value=np.exit;if(!motionPaused){nerd.uniforms.uYaw.value=THREE.MathUtils.damp(nerd.uniforms.uYaw.value,px*.045*interact,8,dt);nerd.uniforms.uPitch.value=THREE.MathUtils.damp(nerd.uniforms.uPitch.value,py*.035*interact,8,dt);}nerd.mesh.visible=nerdOnscreen&&np.build>0&&np.exit<1;
  metrics.portraitBuild=np.build;metrics.portraitDissolve=np.exit;metrics.fingerprintDraw=np.build;uniforms.uFingerprintMix.value=1;
  const ar=state.approachVisual,ag=state.approachGrid,progress=state.approachProgress,cubeDocumentY=ag.y+ar.height/2,cubeSlotY=documentScreenY(cubeDocumentY,state.scroll),cubeTravel=travel.cube,cubeY=cubeSlotY+cubeTravel;placeDocumentAnchor(cubeRig.spatial.position,ar.x+ar.width/2,cubeDocumentY+cubeTravel,state.scroll,width,height);metrics.cubeScreenY=cubeY;metrics.cubeSpatialOffset=cubeTravel;
  const architectureArrival=easeBetween(.32,.94,state.handovers[4]),architectureRelease=easeBetween(.08,.83,state.handovers[5]);metrics.architectureRelease=architectureRelease;
  architecture.uniforms.uSize.value=Math.min(ar.width,ar.height)*.29;architecture.uniforms.uStage.value=progress;architecture.uniforms.uExit.value=architectureRelease;if(!motionPaused){architecture.uniforms.uYaw.value=THREE.MathUtils.damp(architecture.uniforms.uYaw.value,.52+px*.12*interact,8,dt);architecture.uniforms.uPitch.value=THREE.MathUtils.damp(architecture.uniforms.uPitch.value,-.32+py*.08*interact,8,dt);architecture.uniforms.uIdle.value=time*.018*interact;}architecture.uniforms.uAlpha.value=architectureArrival;architecture.mesh.visible=!reduced&&width>700&&cubeY-ar.height/2<height&&cubeY+ar.height/2>0&&state.rects[5].y-state.scroll<height&&architectureRelease<1;
  if(width<=700&&!reduced&&progress!==mobileProgress){mobileModules.forEach(({el,coords})=>el.setAttribute('transform',mobileModuleTransform(progress,coords[0],coords[1],coords[2])));mobileMeasure?.setAttribute('opacity',String(stageWeights(progress).measure*.5));mobileProgress=progress;}metrics.approachProgress=progress;const active=Math.min(3,Math.round(progress));if(active!==activePrinciple){activePrinciple=active;principles.forEach((p,i)=>{p.dataset.active=String(i===active);if(i===active)p.setAttribute('aria-current','step');else p.removeAttribute('aria-current')})}metrics.activePrinciple=active;metrics.motionPaused=motionPaused;
  if(width<=700){const mobileArt=mobileMeasure?.ownerSVGElement;if(mobileArt)mobileArt.style.opacity=String(reduced?1:architectureArrival);if(mobileRelease!==architectureRelease||progress!==mobileProgress){mobileModules.forEach(({path},i)=>{path.setAttribute('pathLength','1');path.style.strokeDasharray='1';path.style.strokeDashoffset=String(reduced?0:easeBetween(i*.005,.72+i*.005,architectureRelease))});mobileMeasure?.setAttribute('opacity',String(stageWeights(progress).measure*.5*(1-easeBetween(0,.48,architectureRelease))));mobileRelease=architectureRelease}}
  root.style.setProperty('--hero-exit',String(exit));
  fabricShader.uniforms.uDark.value=THREE.MathUtils.smoothstep(rendered,0,.7)*(1-THREE.MathUtils.smoothstep(rendered,5.8,6));fabric.visible=fabricShader.uniforms.uDark.value>.005;
  fabricShader.uniforms.uConverge.value=nerdOnscreen?np.build*(1-np.exit)*.6:architecture.mesh.visible?.25:0;fabricShader.uniforms.uFocus.value.set(nerdOnscreen?(nr.x+nr.width/2)/width*2-1:(ar.x+ar.width/2)/width*2-1,nerdOnscreen?1-portraitY/height*2:1-cubeY/height*2);
  const final=placement(6),closing=state.handovers[5],signatureBuild=easeBetween(.30,.91,closing);metrics.signatureBuild=signatureBuild;
  logoMesh.position.set(final.x-width/2,height/2-final.y+state.scroll,0);logoMesh.scale.setScalar(final.size);logoMaterial.opacity=easeBetween(.78,1,closing);logoMesh.visible=logoMaterial.opacity>.001;
  signature.uniforms.uCentre.value.copy(logoMesh.position);signature.uniforms.uSize.value=final.size;signature.uniforms.uBuild.value=signatureBuild;signature.uniforms.uAlpha.value=1-logoMaterial.opacity;signature.mesh.visible=!reduced&&signatureBuild>0&&closing<1&&final.y-state.scroll+final.size>0&&final.y-state.scroll-final.size<height;
  let firstThread=-1,lastThread=-1;
  for(let i=0;i<6;i++){
   const envelope=reduced?0:handoverEnvelope(state.handovers[i]);metrics.threadEnvelopes[i]=envelope;thread.uniforms.uPhase.value[i].set(state.handovers[i],envelope*(width<=700?.75:1));if(envelope>.001){if(firstThread<0)firstThread=i;lastThread=i}
   const from=placement(i),to=placement(i+1),f=thread.uniforms.uFrom.value[i],t=thread.uniforms.uTo.value[i];f.set(from.x-width/2,height/2-from.y+state.scroll,from.size,0);t.set(to.x-width/2,height/2-to.y+state.scroll,to.size,0);
   if(i===3||i===4){const v=i===3?t:f;v.set(faceRig.spatial.position.x,faceRig.spatial.position.y,nerd.uniforms.uSize.value,0)}
   if(i===4||i===5){const v=i===4?t:f;v.set(cubeRig.spatial.position.x,cubeRig.spatial.position.y,architecture.uniforms.uSize.value,0)}
   const angles=thread.uniforms.uAngles.value[i];angles.set(i===4?nerd.uniforms.uYaw.value:i===5?architecture.uniforms.uYaw.value+architecture.uniforms.uIdle.value:0,i===4?nerd.uniforms.uPitch.value:i===5?architecture.uniforms.uPitch.value:0,i===3?nerd.uniforms.uYaw.value:i===4?architecture.uniforms.uYaw.value+architecture.uniforms.uIdle.value:0,i===3?nerd.uniforms.uPitch.value:i===4?architecture.uniforms.uPitch.value:0);
  }thread.setActive(firstThread,lastThread);thread.mesh.visible=firstThread>=0;
  if(layoutVersion!==state.version){positionArt();updateLinks();measureTypography()}
  material.uniforms.uToolsRect.value.set(toolBounds.x,toolBounds.y-state.scroll,toolBounds.z,toolBounds.w-state.scroll);material.uniforms.uToolsMask.value=rendered>2.8&&rendered<4.6?1:0;
  thread.uniforms.uToolsRect.value.copy(material.uniforms.uToolsRect.value);
  const selected=pointer.selected,selectionChanged=selected!==lastSelected;if(selectionChanged){if(lastSelected>=0){previousSelected=lastSelected;previousReveal=linkReveal}lastSelected=selected;linkReveal=0}
  linkReveal=reduced?(selected<0?0:1.1):THREE.MathUtils.damp(linkReveal,selected<0?0:1.1,selected<0?8:4,dt);previousReveal=reduced?0:THREE.MathUtils.damp(previousReveal,0,8,dt);linkMaterial.uniforms.uPreviousSelected.value=previousSelected;linkMaterial.uniforms.uPreviousReveal.value=previousReveal;linkMaterial.uniforms.uSelected.value=selected;linkMaterial.uniforms.uReveal.value=linkReveal;linkMaterial.uniforms.uOffset.value=state.scroll;links.visible=Math.max(linkReveal,previousReveal)>.001&&state.tools.some(b=>b.y+b.height>state.scroll&&b.y<state.scroll+height);
  const marquee=state.rects[3];if(!reduced&&!motionPaused&&marquee.y+marquee.height>state.scroll&&marquee.y<state.scroll+height){
   const velocity=uniforms.uScrollVelocity.value,direction=Math.abs(velocity)>.015?Math.sign(velocity):Number(track.dataset.direction||1);track.dataset.direction=String(direction);
   marqueeX-=direction*(24+Math.abs(velocity)*100)*dt;marqueeX=((marqueeX%marqueeWidth)+marqueeWidth)%marqueeWidth-marqueeWidth;track.style.transform=`translate3d(${marqueeX}px,0,0)`;
   words.forEach((word,i)=>{const px=wordBoxes[i].x+marqueeX+wordBoxes[i].width/2,proximity=Math.exp(-(((pointer.position.x-px)/180)**2));word.style.transform=`translateY(${Math.sin(time*.6+i*.7)*3+proximity*Math.sin(time)*6}px) scaleX(${1+Math.abs(velocity)*.025+proximity*.018})`;word.style.setProperty('--outline-fill',String(clamp01(proximity*.7+Math.abs(velocity)*.2)))})
   glyphBoxes.forEach(({element,x,word},i)=>{const proximity=Math.exp(-(((pointer.position.x-x-marqueeX)/100)**2));element.style.transform=`translate3d(${proximity*Math.sin(time*.4+i)*1.5}px,${proximity*Math.sin(time*.8+i*.22)*5}px,0) rotate(${proximity*Math.sin(time*.5+word)*1.2}deg)`});
  }
  if(!reduced&&!motionPaused&&state.scroll<height)headingLines.forEach((line,i)=>{const box=state.headings[i],cy=box.y+box.height/2-state.scroll,gain=Math.exp(-(((pointer.position.y-cy)/130)**2)),influence=gain<.001?0:gain,wave=influence?`${Math.sin(time*.6+i)*influence*1.8}px`:'0px';if(headingGains[i]!==influence){line.style.setProperty('--line-influence',String(influence));headingGains[i]=influence}if(headingWaves[i]!==wave){line.style.setProperty('--line-wave',wave);headingWaves[i]=wave}});
  if(!reduced&&!motionPaused||lastReduced!==state.scroll||selectionChanged){renderer.render(scene,camera);diagnostics?.capture();lastReduced=state.scroll;metrics.frames++}
  if(failed){root.dataset.aboutEngine='fallback';surface.dataset.fallback='static';dispose();return}
  frameAverage=THREE.MathUtils.lerp(frameAverage,dt,.04);if(++frameCount%120===0&&time>3&&frameAverage>.035&&quality>.75){quality=Math.max(.75,quality*.9);resize()}
  metrics.time=time;metrics.stage=rendered;metrics.target=state.stage;metrics.drawCalls=renderer.info.render.calls;metrics.cpuMilliseconds+=performance.now()-start;metrics.selected=selected;metrics.ripples=pointer.ripples.filter(r=>time-r.z<3).length;metrics.pointer[0]=pointer.position.x;metrics.pointer[1]=pointer.position.y;metrics.geometries=renderer.info.memory.geometries;metrics.textures=renderer.info.memory.textures;
 };
 const sync=()=>{gsap.ticker.remove(tick);lastTime=0;metrics.paused=paused||document.hidden;surface.dataset.state=metrics.paused?'paused':'running';if(!closed&&!metrics.paused)gsap.ticker.add(tick)};
 const lost=(event:Event)=>{event.preventDefault();root.dataset.aboutEngine='fallback';surface.dataset.fallback='static';dispose()};
 const dispose=()=>{if(closed)return;closed=true;if(approachArt){approachArt.style.transform='';approachArt.style.position='';approachArt.style.top=''}mobileMeasure?.ownerSVGElement?.style.removeProperty('translate');diagnostics?.dispose();gsap.ticker.remove(tick);scroll.dispose();pointer.dispose();pencil.dispose();nerd.dispose();architecture.dispose();signature.dispose();thread.dispose();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',sync);canvas.removeEventListener('webglcontextlost',lost);[engine.geometry,photoGeometry,logo.fill,fabricGeometry,linkGeometry].forEach(g=>g.dispose());[material,photoMaterial,logoMaterial,fabricShader,linkMaterial].forEach(m=>m.dispose());texture.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();surface.dataset.state='disposed'};
 renderer.debug.onShaderError=()=>{failed=true};renderer.setClearColor(0,0);resize();if(signal.aborted){dispose();return}await renderer.compileAsync(scene,camera);if(signal.aborted){dispose();return}if(failed){dispose();return}
 rendered=scroll.state.stage;tick(performance.now()/1000,16.667);if(failed||closed)return;surface.appendChild(canvas);root.dataset.aboutEngine='webgl';surface.dataset.ready='true';window.addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);canvas.addEventListener('webglcontextlost',lost);sync();
 return{setPaused(value){paused=value;sync()},setMotionPaused(value){motionPaused=value;lastReduced=-1},dispose};
}
