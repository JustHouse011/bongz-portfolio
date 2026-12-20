import {useEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {introDevelopment,introQuality} from '../../config/introScene';
import {introTimeline,stageAt} from '../../config/introTimeline';
import {smooth,type IntroClock} from './introMath';
import {ArchitecturalGrid,AmbientParticles} from './Environment';
import {Wireframe} from './wireframes/Wireframe';
import {FloatingCodePanel} from './code/FloatingCodePanel';
import {ConnectionLines} from './ConnectionLines';
import LogoParticles from './LogoParticles';

export function IntroScene({image,onReveal,onComplete,onStage,onReady}:{
  image:HTMLImageElement;onReveal:()=>void;onComplete:()=>void;onStage:(label:string)=>void;onReady:()=>void;
}){
  const {size,gl}=useThree();
  const quality=useMemo(()=>introQuality(size.width),[size.width]);
  const panels=useMemo(()=>[...quality.wireframes,...quality.code],[quality]);
  const clock=useMemo<IntroClock>(()=>({time:0,pointerX:0,pointerY:0}),[]);
  const revealed=useRef(false),completed=useRef(false),lastStage=useRef('');
  const target=useMemo(()=>new THREE.Vector3(),[]);
  useEffect(()=>{onReady();const lost=(event:Event)=>{event.preventDefault();onComplete()};gl.domElement.addEventListener('webglcontextlost',lost);return()=>gl.domElement.removeEventListener('webglcontextlost',lost)},[gl,onComplete,onReady]);
  useFrame(({camera,pointer},delta)=>{
    if(introDevelopment.inspectAt!==null)clock.time=introDevelopment.inspectAt;
    else clock.time+=Math.min(delta,.06);
    const t=clock.time;
    const stage=stageAt(t);if(stage!==lastStage.current){lastStage.current=stage;onStage(stage);}
    const allowPointer=!quality.mobile&&matchMedia('(pointer:fine)').matches;
    clock.pointerX=THREE.MathUtils.damp(clock.pointerX,allowPointer?pointer.x:0,3.2,delta);
    clock.pointerY=THREE.MathUtils.damp(clock.pointerY,allowPointer?pointer.y:0,3.2,delta);
    const anchor=1-smooth(t,3.2,4.9),push=smooth(t,4.7,6);
    target.set((Math.sin(t*.3)*.1+clock.pointerX*.18)*anchor,(.06+clock.pointerY*.1)*anchor,10-push*1.1);
    camera.position.lerp(target,1-Math.exp(-delta*3));camera.lookAt(0,0,0);
    if(t>=introTimeline.revealHeroAt&&!revealed.current){revealed.current=true;onReveal();}
    if(t>=introTimeline.duration&&!completed.current){completed.current=true;onComplete();}
  });
  return <>
    <ambientLight intensity={.3}/><pointLight position={[0,1,3]} intensity={1} color="#e9ab00"/>
    <ArchitecturalGrid clock={clock} mobile={quality.mobile}/><AmbientParticles clock={clock} count={quality.ambient}/>
    {quality.wireframes.map(layout=><Wireframe key={layout.id} layout={layout} clock={clock}/>)}
    {quality.code.map(layout=><FloatingCodePanel key={layout.id} layout={layout} clock={clock}/>)}
    <ConnectionLines panels={panels} clock={clock}/>
    <LogoParticles image={image} quality={quality} clock={clock}/>
  </>;
}

