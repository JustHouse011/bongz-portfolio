import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { ScenePanel } from '../../../config/introScene';
import { codeSnippets } from '../../../config/codeSnippets';
import { smooth, type IntroClock } from '../introMath';
import { CodeTexture } from './CodeTexture';

export function FloatingCodePanel({ layout, clock }: { layout: ScenePanel; clock: IntroClock }) {
  const group=useRef<THREE.Group>(null), hovered=useRef(false), nearestLine=useRef(-1), hover=useRef(0), lastDraw=useRef(-1);
  const resources=useMemo(()=>{
    const snippet=codeSnippets.find(item=>item.id===layout.id)!;
    const code=new CodeTexture(snippet);
    const material=new THREE.MeshBasicMaterial({map:code.texture,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
    const plane=new THREE.PlaneGeometry(...layout.size); const geometry=new THREE.EdgesGeometry(plane); plane.dispose();
    const border=new THREE.LineBasicMaterial({color:'#e9ab00',transparent:true,opacity:0,depthWrite:false});
    return {code,material,geometry,border};
  },[layout]);
  useEffect(()=>()=>{resources.code.dispose();resources.material.dispose();resources.geometry.dispose();resources.border.dispose()},[resources]);
  useFrame((_,delta)=>{
    const t=clock.time,converge=smooth(t,3.0,4.5),opacity=smooth(t,layout.delay,layout.delay+.35)*(1-smooth(t,3.45,4.45));
    hover.current=THREE.MathUtils.damp(hover.current,hovered.current?1:0,6,delta);
    if(group.current){group.current.position.set(layout.position[0]*(1-converge*.5),layout.position[1]*(1-converge*.5)+Math.sin(t*.55+layout.delay)*.025,layout.position[2]+hover.current*.16);group.current.scale.setScalar(1-converge*.25);}
    resources.material.opacity=opacity*(.78+hover.current*.22);resources.border.opacity=opacity*(.17+hover.current*.7);
    const local=t-layout.delay;
    if(local>=0&&t<4.5&&t-lastDraw.current>=1/16){
      const count=Math.floor(smooth(t,layout.delay,layout.delay+1.65)*resources.code.snippet.code.length);
      resources.code.draw(count,hovered.current?nearestLine.current:Math.floor(Math.max(0,local)*5)%resources.code.snippet.code.split('\n').length,Math.floor(t*2.5)%2===0,local);
      lastDraw.current=t;
    }
  });
  const move=(event:ThreeEvent<PointerEvent>)=>{event.stopPropagation();if(event.pointerType==='touch')return;hovered.current=true;nearestLine.current=Math.max(0,Math.min(14,Math.floor(((1-(event.uv?.y??.5))*700-82)/39)))};
  return <group ref={group} rotation={layout.rotation}>
    <mesh onPointerMove={move} onPointerOver={move} onPointerOut={()=>{hovered.current=false;nearestLine.current=-1}}>
      <planeGeometry args={layout.size}/><primitive object={resources.material} attach="material"/>
    </mesh>
    <lineSegments geometry={resources.geometry} material={resources.border} position-z={.008} dispose={null}/>
  </group>;
}

