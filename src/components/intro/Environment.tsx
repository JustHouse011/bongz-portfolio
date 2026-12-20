import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { environmentOpacity, smooth, type IntroClock } from './introMath';

export function ArchitecturalGrid({clock,mobile}:{clock:IntroClock;mobile:boolean}){
  const resources=useMemo(()=>{
    const points:number[]=[];
    for(let i=-9;i<=9;i++)points.push(i,-2.8,-10,i,-2.8,5);
    for(let i=-10;i<=5;i++)points.push(-9,-2.8,i,9,-2.8,i);
    for(let x=-6;x<=6;x+=2)for(let y=-3;y<=3;y+=2){points.push(x-.07,y,-4.5,x+.07,y,-4.5,x,y-.07,-4.5,x,y+.07,-4.5);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    const material=new THREE.LineBasicMaterial({color:'#b7a579',transparent:true,opacity:0,depthWrite:false});
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
    const ctx=canvas.getContext('2d')!;ctx.font='300 18px "Inter Variable"';ctx.fillStyle='#e9ab00';
    ctx.fillText('X  0.00     Y  0.00     Z  0.00',35,45);ctx.fillStyle='#777';
    ctx.fillText('DESIGN SPACE / 12 COLUMN GRID',35,477);ctx.fillText('ENGINEERING SPACE / SYSTEM 01',600,45);
    ctx.strokeStyle='#777';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(35,65);ctx.lineTo(240,65);ctx.moveTo(35,57);ctx.lineTo(35,73);ctx.moveTo(240,57);ctx.lineTo(240,73);ctx.stroke();
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const annotation=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:0,depthWrite:false});
    return{geometry,material,texture,annotation};
  },[]);
  useEffect(()=>()=>{resources.geometry.dispose();resources.material.dispose();resources.texture.dispose();resources.annotation.dispose()},[resources]);
  useFrame(()=>{const opacity=environmentOpacity(clock.time);resources.material.opacity=opacity*.15;resources.annotation.opacity=mobile?0:opacity*.18;resources.geometry.setDrawRange(0,Math.floor(resources.geometry.getAttribute('position').count*smooth(clock.time,.05,1.2)/2)*2)});
  return <><lineSegments geometry={resources.geometry} material={resources.material} dispose={null}/><mesh position={[0,0,-4.8]}><planeGeometry args={[13,6.5]}/><primitive object={resources.annotation} attach="material"/></mesh></>;
}

export function AmbientParticles({clock,count}:{clock:IntroClock;count:number}){
  const resources=useMemo(()=>{
    const values=new Float32Array(count*3);for(let i=0;i<values.length;i+=3){values[i]=(Math.random()-.5)*17;values[i+1]=(Math.random()-.5)*9;values[i+2]=-7+Math.random()*10;}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(values,3));
    const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0},uOpacity:{value:0},uPointer:{value:new THREE.Vector2()}},vertexShader:`uniform float uTime;uniform vec2 uPointer;varying float vGold;void main(){vec3 p=position;p.x+=sin(uTime*.35+position.y)*.035+uPointer.x*.025;p.y+=cos(uTime*.3+position.x)*.045+uPointer.y*.025;vec4 view=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*view;gl_PointSize=clamp(13./-view.z,1.,2.4);vGold=step(.0,sin(position.x*2.));}`,fragmentShader:`uniform float uOpacity;varying float vGold;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;vec3 colour=mix(vec3(.65),vec3(.91,.67,.02),vGold);gl_FragColor=vec4(colour,(1.-smoothstep(.05,.5,d))*uOpacity);}`});
    return{geometry,material};
  },[count]);
  useEffect(()=>()=>{resources.geometry.dispose();resources.material.dispose()},[resources]);
  useFrame(()=>{resources.material.uniforms.uTime.value=clock.time;resources.material.uniforms.uOpacity.value=environmentOpacity(clock.time)*.5;resources.material.uniforms.uPointer.value.set(clock.pointerX,clock.pointerY)});
  return <points geometry={resources.geometry} material={resources.material} dispose={null}/>;
}

