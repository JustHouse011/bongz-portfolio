import { useMemo, useRef, useEffect } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { WireframeLayout } from '../../../config/introScene';
import { createBlueprint } from './blueprints';
import { smooth, type IntroClock } from '../introMath';

export function Wireframe({ layout, clock }: { layout: WireframeLayout; clock: IntroClock }) {
  const group = useRef<THREE.Group>(null);
  const hovered = useRef(false), hover = useRef(0);
  const resources = useMemo(() => {
    const blueprint = createBlueprint(layout.kind);
    const geometries = blueprint.layers.map(layer => {
      const points: number[] = [];
      for(let i=0;i<layer.length;i+=2) points.push((layer[i]/blueprint.width-.5)*layout.size[0],(.5-layer[i+1]/blueprint.height)*layout.size[1],0);
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));geometry.setDrawRange(0,0);return geometry;
    });
    const materials = geometries.map((_,index)=>new THREE.LineBasicMaterial({color:index===0?'#e9ab00':'#b8b8b8',transparent:true,opacity:0,depthWrite:false}));
    const canvas=document.createElement('canvas');canvas.width=blueprint.width*2;canvas.height=blueprint.height*2;
    const ctx=canvas.getContext('2d')!;ctx.scale(2,2);
    for(const label of blueprint.labels){ctx.font=`400 ${label.size}px "Inter Variable"`;ctx.fillStyle=label.gold?'#e9ab00':'#b8b8b8';ctx.fillText(label.text,label.x,label.y);}
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const labels=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
    const surface=new THREE.MeshBasicMaterial({color:'#080808',transparent:true,opacity:0,depthWrite:false});
    return {geometries,materials,texture,labels,surface};
  },[layout]);
  useEffect(()=>()=>{resources.geometries.forEach(g=>g.dispose());resources.materials.forEach(m=>m.dispose());resources.texture.dispose();resources.labels.dispose();resources.surface.dispose()},[resources]);
  useFrame((_,delta)=>{
    const time=clock.time, convergence=smooth(time,2.9,4.5);
    const opacity=smooth(time,layout.delay,layout.delay+.4)*(1-smooth(time,3.3,4.5));
    hover.current=THREE.MathUtils.damp(hover.current,hovered.current?1:0,7,delta);
    if(group.current){
      group.current.position.set(layout.position[0]*(1-convergence*.58),layout.position[1]*(1-convergence*.58)+Math.sin(time*.65+layout.delay)*.035,layout.position[2]+hover.current*.15+convergence*.6);
      group.current.scale.setScalar(1-convergence*.45);
    }
    resources.geometries.forEach((geometry,index)=>{
      const amount=smooth(time,layout.delay+index*.13,layout.delay+.4+index*.13);
      geometry.setDrawRange(0,Math.floor(geometry.getAttribute('position').count*amount/2)*2);
      resources.materials[index].opacity=opacity*(index===0?.6+hover.current*.4:.43+hover.current*.38);
    });
    resources.labels.opacity=opacity*smooth(time,layout.delay+.4,layout.delay+.9)*(.68+hover.current*.32);
    resources.surface.opacity=opacity*.82;
  });
  const enter=(event:ThreeEvent<PointerEvent>)=>{event.stopPropagation();if(event.pointerType!=='touch')hovered.current=true};
  return <group ref={group} rotation={layout.rotation}>
    <mesh position-z={-.012} onPointerOver={enter} onPointerOut={()=>{hovered.current=false}}>
      <planeGeometry args={layout.size}/><primitive object={resources.surface} attach="material"/>
    </mesh>
    {resources.geometries.map((geometry,index)=><lineSegments key={index} geometry={geometry} material={resources.materials[index]} dispose={null}/>)}
    <mesh position-z={.008}><planeGeometry args={layout.size}/><primitive object={resources.labels} attach="material"/></mesh>
  </group>;
}
