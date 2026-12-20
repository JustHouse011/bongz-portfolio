import {Vector2,Vector4} from 'three';
export function rippleAge(shaderTime:number,rippleTime:number){return Math.max(0,shaderTime-rippleTime);}
export function homePointer(root:HTMLElement){
 const pointer=new Vector2(-2000,-2000),target=new Vector2(-2000,-2000),direction=new Vector2(),ripples=Array.from({length:4},()=>new Vector4(-2000,-2000,-100,0));
 let velocity=0,targetVelocity=0,strength=0,wanted=0,last=0,index=0,pressed=false,tapUntil=0;
 const move=(event:PointerEvent)=>{if(event.pointerType==='touch'){target.set(event.clientX,event.clientY);wanted=1;strength=1;tapUntil=performance.now()+1900;return;}if(!matchMedia('(pointer:fine)').matches)return;const now=performance.now(),dt=Math.max(8,now-last),dx=event.clientX-target.x,dy=event.clientY-target.y;direction.set(dx,dy).normalize();targetVelocity=last?Math.min(2,Math.hypot(dx,dy)/dt/2):0;target.set(event.clientX,event.clientY);last=now;wanted=1;};
 const leave=()=>{if(matchMedia('(pointer:fine)').matches||performance.now()>tapUntil)wanted=0;targetVelocity=0;pressed=false};
 const down=(event:PointerEvent)=>{target.set(event.clientX,event.clientY);pointer.copy(target);wanted=1;pressed=true;strength=1;tapUntil=performance.now()+1900;ripples[index++%4].set(event.clientX,event.clientY,performance.now()/1000,1);};
 const up=()=>{pressed=false};
 const touch=(event:TouchEvent)=>{if(!event.touches.length)return;const touchPoint=event.touches[0];target.set(touchPoint.clientX,touchPoint.clientY);pointer.copy(target);wanted=1;strength=1;pressed=true;tapUntil=performance.now()+1900;ripples[index++%4].set(touchPoint.clientX,touchPoint.clientY,performance.now()/1000,1)};
 const touchEnd=()=>{pressed=false};
 window.addEventListener('pointermove',move,{passive:true});root.addEventListener('pointerleave',leave);window.addEventListener('pointerdown',down,{passive:true});window.addEventListener('pointerup',up);
 window.addEventListener('touchstart',touch,{passive:true});window.addEventListener('touchend',touchEnd,{passive:true});
 return{pointer,direction,ripples,get velocity(){return velocity},get strength(){return strength},get pressed(){return pressed||performance.now()<tapUntil},update(dt:number){const d=1-Math.exp(-dt*9);pointer.lerp(target,d);velocity+=(targetVelocity-velocity)*(1-Math.exp(-dt*6));targetVelocity*=Math.exp(-dt*5);if(!matchMedia('(pointer:fine)').matches&&performance.now()>tapUntil)wanted=0;strength+=(wanted-strength)*d;},dispose(){window.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',leave);window.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);window.removeEventListener('touchstart',touch);window.removeEventListener('touchend',touchEnd)}};
}
