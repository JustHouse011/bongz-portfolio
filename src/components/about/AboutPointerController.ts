import {Vector2,Vector4} from 'three';
import {stepPointerSpring} from '../expertise/expertiseMotion';
import {technologyRelated} from './aboutMotion';
export function createAboutPointer(root:HTMLElement,reduced:boolean){
 const target=new Vector2(-2000,-2000),position=target.clone(),direction=new Vector2(),spring=new Float64Array([-2000,-2000,0,0]);
 const ripples=Array.from({length:4},()=>new Vector4(-2000,-2000,-100,0));let velocity=0,lastX=0,lastY=0,lastAt=0,selected=-1,rippleIndex=0,time=0;
 const tiles=Array.from(root.querySelectorAll<HTMLElement>('.about-tech-item'));
 const select=(index:number)=>{selected=index;root.dataset.technologyActive=String(index);tiles.forEach((el,i)=>{el.dataset.related=String(index<0||technologyRelated(index,i));el.setAttribute('aria-pressed',String(index===i))})};
 const move=(e:PointerEvent)=>{if(reduced||e.pointerType==='touch'&&e.buttons===0)return;const now=performance.now(),dt=Math.max(.016,(now-lastAt)/1000);direction.set(e.clientX-lastX,e.clientY-lastY);velocity=Math.min(2,direction.length()/dt/1800);target.set(e.clientX,e.clientY);lastX=e.clientX;lastY=e.clientY;lastAt=now;};
 const leave=()=>{target.set(-2000,-2000);velocity=0};
 const down=(e:PointerEvent)=>{if(reduced||(e.target as HTMLElement).closest('button,a,input'))return;ripples[rippleIndex].set(e.clientX,e.clientY,time,1);rippleIndex=(rippleIndex+1)%4;move(e)};
 const listeners=tiles.map((tile,index)=>{const enter=()=>select(index),exit=()=>{if(document.activeElement!==tile)select(-1)},blur=()=>select(-1),click=()=>select(index);tile.addEventListener('pointerenter',enter);tile.addEventListener('pointerleave',exit);tile.addEventListener('focus',enter);tile.addEventListener('blur',blur);tile.addEventListener('click',click);return()=>{tile.removeEventListener('pointerenter',enter);tile.removeEventListener('pointerleave',exit);tile.removeEventListener('focus',enter);tile.removeEventListener('blur',blur);tile.removeEventListener('click',click)}});
 root.addEventListener('pointermove',move,{passive:true});root.addEventListener('pointerleave',leave);root.addEventListener('pointerup',leave);root.addEventListener('pointerdown',down,{passive:true});
 return{position,direction,ripples,get selected(){return selected},get velocity(){return velocity},step(dt:number,elapsed:number){time=elapsed;stepPointerSpring(spring,target.x,target.y,dt);position.set(spring[0],spring[1]);velocity*=Math.exp(-dt*4)},dispose(){listeners.forEach(fn=>fn());root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',leave);root.removeEventListener('pointerup',leave);root.removeEventListener('pointerdown',down)}};
}
