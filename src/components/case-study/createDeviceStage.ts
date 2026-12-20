import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import type {ViewportImage} from '../../case-studies/types';
import {ease,openingFrame,openingPoses} from './openingTimeline';

export interface StageFrame{progress:number;entrance:number;pointerX:number;pointerY:number}
export interface DeviceStage{render:(frame:StageFrame)=>{x:number;y:number}[];resize:()=>void;dispose:()=>void}
const bezel={desktop:.026,tablet:.03,mobile:.02},corner={desktop:.022,tablet:.04,mobile:.06},fov=24;

function roundedRect(w:number,h:number,r:number){const s=new T.Shape(),x=-w/2,y=-h/2;
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0,false);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2,false);
 s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI,false);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5,false);return s}

/**
 * Screens first drawn as architectural outlines, then filled with the real interface. Reusable: it takes any
 * viewport images and draws them at true relative scale. Returns null when WebGL is missing or software-only.
 */
export async function createDeviceStage(host:HTMLElement,devices:ViewportImage[],signal:AbortSignal,onLoss:()=>void):Promise<DeviceStage|null>{
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});if(!gl)return null;
 const info=gl.getExtension('WEBGL_debug_renderer_info'),name=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'';
 const force=import.meta.env.DEV&&new URLSearchParams(location.search).has('forceWebgl');
 const release=()=>gl.getExtension('WEBGL_lose_context')?.loseContext();
 if(/SwiftShader|llvmpipe|Software|WARP|Basic Render/i.test(name)&&!force){release();return null}
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(fov,1,.1,60),owned=new Set<{dispose:()=>void}>(),own=<R extends {dispose:()=>void}>(r:R)=>{owned.add(r);return r};
 let disposed=false;
 const lost=(event:Event)=>{event.preventDefault();if(!disposed)onLoss()};canvas.addEventListener('webglcontextlost',lost);
 const dispose=()=>{if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',lost);owned.forEach(r=>r.dispose());renderer.dispose();release();canvas.remove()};
 signal.addEventListener('abort',dispose,{once:true});
 try{
  const loader=new T.TextureLoader(),textures=await Promise.all(devices.map(d=>loader.loadAsync(d.src)));
  textures.forEach(t=>{own(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())});
  if(signal.aborted){owned.forEach(r=>r.dispose());return null}
  const generator=new T.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=own(generator.fromScene(room,.04)).texture;scene.environmentIntensity=.55;room.dispose();generator.dispose();
  const key=new T.DirectionalLight('#fff6ea',1.6);key.position.set(-3,4,6);scene.add(key);
  const stage=new T.Group();scene.add(stage);
  const line=(points:T.Vector3[],color:string)=>{const geometry=own(new T.BufferGeometry().setFromPoints(points)),material=own(new T.LineBasicMaterial({color,transparent:true,opacity:0,depthWrite:false}));return new T.Line(geometry,material)};
  const models=devices.map((device,index)=>{
   const w=device.width/1000,h=device.height/1000,edge=bezel[device.kind],r=corner[device.kind],group=new T.Group(),depth=.045;
   const shell=own(new T.MeshStandardMaterial({color:'#2b2a30',metalness:.85,roughness:.34,transparent:true})),body=new T.Mesh(own(new RoundedBoxGeometry(w+edge*2,h+edge*2,depth,4,Math.min(r,depth/2-.001))),shell);body.position.z=-depth/2-.002;
   const geometry=own(new T.ShapeGeometry(roundedRect(w,h,r*.6),10)),position=geometry.getAttribute('position'),uv=geometry.getAttribute('uv');
   for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)+w/2)/w,(position.getY(i)+h/2)/h);
   const surface=own(new T.MeshBasicMaterial({map:textures[index],toneMapped:false,transparent:true})),screen=new T.Mesh(geometry,surface);
   const outline=line(roundedRect(w+edge*2,h+edge*2,r).getPoints(14).map(p=>new T.Vector3(p.x,p.y,.004)),'#ffffff');
   // Construction lines run past the corners, as they would on a drawing board.
   const over=.16,x=w/2+edge,y=h/2+edge,guides=([[[-x-over,y],[x+over,y]],[[x+over,-y],[-x-over,-y]],[[-x,-y-over],[-x,y+over]],[[x,y+over],[x,-y-over]]] as number[][][]).map(pair=>line([0,1/3,2/3,1].map(t=>new T.Vector3(pair[0][0]+(pair[1][0]-pair[0][0])*t,pair[0][1]+(pair[1][1]-pair[0][1])*t,.003)),'#ffb912'));
   const below=-h/2-edge-.075,tick=.018,dimension=[[[-w/2,below],[w/2,below]],[[-w/2,below-tick],[-w/2,below+tick]],[[w/2,below-tick],[w/2,below+tick]]].map(([a,b])=>line([new T.Vector3(a[0],a[1],.003),new T.Vector3(b[0],b[1],.003)],'#ffb912'));
   group.add(body,screen,outline,...guides,...dimension);stage.add(group);
   return{group,shell,surface,outline,guides,dimension,below,count:outline.geometry.getAttribute('position').count};
  });
  let width=1,height=1;const resize=()=>{width=host.clientWidth||1;height=host.clientHeight||1;renderer.setPixelRatio(Math.min(devicePixelRatio,width<700?2:1.75));renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix()};
  const opacity=(object:T.Line,value:number)=>{object.visible=value>.004;(object.material as T.LineBasicMaterial).opacity=value};
  const point=new T.Vector3();
  function render({progress,entrance,pointerX,pointerY}:StageFrame){
   const {poses,view}=openingPoses(devices,progress,width/height),frame=openingFrame(progress),still=1-frame.elevation;
   camera.position.set(pointerX*.07*(.35+still),-pointerY*.05*(.35+still),view/2/Math.tan(T.MathUtils.degToRad(fov/2)));camera.lookAt(0,0,0);
   const labels=models.map((model,i)=>{
    const pose=poses[i],start=i*.12,drawn=ease(start,start+.5,entrance),filled=ease(start+.34,start+.74,entrance);
    model.group.position.set(pose.x,pose.y-(1-filled)*.03,pose.z);model.group.rotation.set(pose.rx,pose.ry,0);
    model.shell.opacity=filled;model.surface.opacity=filled;model.shell.depthWrite=model.surface.depthWrite=filled>.98;
    model.outline.geometry.setDrawRange(0,Math.ceil(model.count*drawn));opacity(model.outline,drawn*(.85-.5*filled));
    for(const guide of model.guides){guide.geometry.setDrawRange(0,Math.ceil(4*drawn));opacity(guide,drawn*(.55*(1-filled)+.16*frame.dimensions))}
    for(const mark of model.dimension)opacity(mark,frame.dimensions*.95);
    model.group.updateMatrixWorld();point.set(0,model.below,0).applyMatrix4(model.group.matrixWorld);return point.clone();
   });
   renderer.render(scene,camera);
   return labels.map(p=>{p.project(camera);return{x:(p.x*.5+.5)*width,y:(-p.y*.5+.5)*height}});
  }
  resize();textures.forEach(t=>renderer.initTexture(t));await renderer.compileAsync(scene,camera);
  if(signal.aborted||disposed)return null;
  host.append(canvas);return{render,resize,dispose};
 }catch(error){dispose();throw error}
}
