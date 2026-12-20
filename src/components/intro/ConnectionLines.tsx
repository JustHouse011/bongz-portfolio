import {useMemo,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import type {ScenePanel} from '../../config/introScene';
import {smooth,type IntroClock} from './introMath';
export function ConnectionLines({panels,clock}:{panels:ScenePanel[];clock:IntroClock}){
  const resources=useMemo(()=>{
    const curves=panels.map(panel=>new THREE.QuadraticBezierCurve3(new THREE.Vector3(...panel.position),new THREE.Vector3(panel.position[0]*.55,panel.position[1]*.3,panel.position[2]+1.2),new THREE.Vector3(0,0,.25)));
    const geometries=curves.map(curve=>new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)));
    const material=new THREE.LineBasicMaterial({color:'#e9ab00',transparent:true,opacity:0,depthWrite:false});
    const pulses=new THREE.BufferGeometry();pulses.setAttribute('position',new THREE.BufferAttribute(new Float32Array(panels.length*3),3));
    const pointsMaterial=new THREE.PointsMaterial({color:'#ffe1a0',transparent:true,opacity:0,size:.045,depthWrite:false,blending:THREE.AdditiveBlending});
    return{curves,geometries,material,lines:geometries.map(geometry=>new THREE.Line(geometry,material)),pulses,pointsMaterial,point:new THREE.Vector3()};
  },[panels]);
  useEffect(()=>()=>{resources.geometries.forEach(g=>g.dispose());resources.material.dispose();resources.pulses.dispose();resources.pointsMaterial.dispose()},[resources]);
  useFrame(()=>{
    const t=clock.time,opacity=smooth(t,2.2,2.85)*(1-smooth(t,3.8,4.6));
    resources.material.opacity=opacity*.2;resources.pointsMaterial.opacity=opacity*.85;
    const position=resources.pulses.getAttribute('position');
    resources.curves.forEach((curve,index)=>{const progress=Math.max(0,Math.min(1,(t-2.45-index*.04)/1.35));curve.getPoint(progress,resources.point);position.setXYZ(index,resources.point.x,resources.point.y,resources.point.z);resources.geometries[index].setDrawRange(0,Math.floor(33*smooth(t,2.2+index*.025,2.8+index*.025)))});position.needsUpdate=true;
  });
  return <>{resources.lines.map((line,i)=><primitive key={i} object={line} dispose={null}/>)}<points geometry={resources.pulses} material={resources.pointsMaterial} dispose={null}/></>;
}

