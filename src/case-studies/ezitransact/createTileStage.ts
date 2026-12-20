import * as T from 'three';
import type {ViewportImage} from '../types';
import type {DeviceStage,StageFrame} from '../../components/case-study/createDeviceStage';
import {smooth,tileKinds,tileOf,tilePose,tileStarts,wall,wallView} from './tiles';

const fov=24,cell=wall.width/wall.columns,tall=wall.height/wall.rows,edge=256;
/** Every tile drawn once, side by side. */
function drawTiles(){
 const canvas=document.createElement('canvas');canvas.width=edge*tileKinds;canvas.height=edge;const c=canvas.getContext('2d')!;
 for(let i=0;i<tileKinds;i++){
  const {back,front,shape}=tileOf(i),x=i*edge,disc=(r:number,fill:string)=>{c.fillStyle=fill;c.beginPath();c.arc(x+edge/2,edge/2,edge*r,0,Math.PI*2);c.fill()};
  c.fillStyle=back;c.fillRect(x,0,edge,edge);
  if(shape==='dot')disc(.42,front);else if(shape==='rings'){disc(.42,front);disc(.24,back);disc(.1,front)}
  else if(shape==='square'){c.fillStyle=front;c.fillRect(x+edge*.28,edge*.28,edge*.44,edge*.44)}
  else{c.fillStyle=front;c.beginPath();c.moveTo(x,edge);c.arc(x,edge,edge,-Math.PI/2,0);c.closePath();c.fill()}
 }
 return canvas;
}
/**
 * The wall turns: loose tiles lock into a grid, then turn over and become the dashboard. Two draw calls in all.
 * Same contract as the shared device stage, so the page loads, pauses and releases it in the same way.
 */
export async function createTileStage(host:HTMLElement,devices:ViewportImage[],signal:AbortSignal,onLoss:()=>void):Promise<DeviceStage|null>{
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});if(!gl)return null;
 const info=gl.getExtension('WEBGL_debug_renderer_info'),name=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'';
 const release=()=>gl.getExtension('WEBGL_lose_context')?.loseContext(),force=import.meta.env.DEV&&new URLSearchParams(location.search).has('forceWebgl');
 if(/SwiftShader|llvmpipe|Software|WARP|Basic Render/i.test(name)&&!force){release();return null}
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});renderer.setClearColor(0,0);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(fov,1,.1,60),owned:{dispose:()=>void}[]=[],own=<R extends {dispose:()=>void}>(r:R)=>{owned.push(r);return r};
 let disposed=false;
 const lost=(event:Event)=>{event.preventDefault();if(!disposed)onLoss()};canvas.addEventListener('webglcontextlost',lost);
 const dispose=()=>{if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',lost);owned.forEach(r=>r.dispose());renderer.dispose();release();canvas.remove()};
 signal.addEventListener('abort',dispose,{once:true});
 try{
  const dashboard=own(await new T.TextureLoader().loadAsync(devices[0].src)),art=own(new T.CanvasTexture(drawTiles()));
  if(signal.aborted||disposed){dashboard.dispose();art.dispose();return null}
  for(const t of[dashboard,art]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())}
  const tiles=tileStarts(),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const side=(map:T.Texture,turned:boolean,box:(tile:typeof tiles[number])=>number[])=>{
   const geometry=own(new T.PlaneGeometry(cell*1.002,tall*1.002));if(turned)geometry.rotateY(Math.PI);
   geometry.setAttribute('uvBox',new T.InstancedBufferAttribute(new Float32Array(tiles.flatMap(box)),4));
   const material=own(new T.MeshBasicMaterial({map,toneMapped:false}));
   material.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 uvBox;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=uvBox.xy+uv*uvBox.zw;')};
   const mesh=own(new T.InstancedMesh(geometry,material,tiles.length));mesh.frustumCulled=false;scene.add(mesh);return mesh;
  };
  const inset=.02,front=side(art,false,t=>[(t.kind+inset)/tileKinds,inset,(1-inset*2)/tileKinds,1-inset*2]);
  const back=side(dashboard,true,t=>t.frame?[0,0,0,0]:[t.column/wall.columns,1-(t.row+1)/wall.rows,1/wall.columns,1/wall.rows]);
  let width=1,height=1;const resize=()=>{width=host.clientWidth||1;height=host.clientHeight||1;renderer.setPixelRatio(Math.min(devicePixelRatio,width<700?2:1.75));renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix()};
  const dummy=new T.Object3D(),shade=new T.Color(1,1,1);
  function render({progress,entrance,pointerX,pointerY}:StageFrame){
   const aspect=width/height,portrait=aspect<.9,view=wallView(aspect)*(still?portrait?1.12:1.75:1),world={width:view*aspect,height:view,portrait},p=still?1:progress,loose=1-smooth(.05,.6,p);
   camera.position.set(pointerX*.1*loose,-pointerY*.07*loose,view/2/Math.tan(T.MathUtils.degToRad(fov/2)));camera.lookAt(0,0,0);
   // With reduced motion the wall is already finished, and stands clear of the title.
   scene.position.set(still&&!portrait?world.width*.2:0,still?view*(portrait?.2:.17):0,0);
   tiles.forEach((tile,i)=>{
    const pose=tilePose(tile,p,world),shown=tile.frame&&((tile.frame==='tall')!==portrait||still&&!portrait&&tile.row>4)?0:smooth(i%12*.05,.4+i%12*.05,entrance);
    dummy.position.set(pose.x,pose.y,pose.z);dummy.rotation.set(0,pose.tilt,pose.spin);dummy.scale.setScalar(Math.max(.0001,pose.size*shown));dummy.updateMatrix();
    shade.setScalar(.45+.55*Math.abs(Math.cos(pose.tilt)));
    for(const mesh of[front,back]){mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,shade)}
   });
   for(const mesh of[front,back]){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true}
   renderer.render(scene,camera);return[];
  }
  resize();for(const mesh of[front,back])tiles.forEach((_,i)=>mesh.setColorAt(i,shade));
  renderer.initTexture(dashboard);renderer.initTexture(art);await renderer.compileAsync(scene,camera);
  if(signal.aborted||disposed)return null;
  host.append(canvas);return{render,resize,dispose};
 }catch(error){dispose();throw error}
}
