import {useEffect,useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import type {IntroQuality} from '../../config/introScene';
import {createBlueprint} from './wireframes/blueprints';
import {smooth,type IntroClock} from './introMath';

export default function LogoParticles({image,quality,clock}:{image:HTMLImageElement;quality:IntroQuality;clock:IntroClock}){
  const resources=useMemo(()=>{
    const sample=document.createElement('canvas');sample.width=image.naturalWidth;sample.height=image.naturalHeight;
    const context=sample.getContext('2d')!;context.drawImage(image,0,0);const pixels=context.getImageData(0,0,sample.width,sample.height).data;
    const candidates:number[][]=[];const logoWidth=quality.mobile?1.65:1.95,logoHeight=logoWidth*image.naturalHeight/image.naturalWidth;
    for(let y=0;y<sample.height;y++)for(let x=0;x<sample.width;x++){const p=(y*sample.width+x)*4;if(pixels[p+3]>50&&pixels[p]>100&&pixels[p+1]>60)candidates.push([(x/sample.width-.5)*logoWidth,(.5-y/sample.height)*logoHeight,.1]);}
    const outlines=quality.wireframes.flatMap(layout=>{
      const blueprint=createBlueprint(layout.kind),all=blueprint.layers.flat();const vectors:THREE.Vector3[]=[];
      for(let i=0;i<all.length;i+=4){for(let f=0;f<1;f+=.25){const x=THREE.MathUtils.lerp(all[i],all[i+2],f),y=THREE.MathUtils.lerp(all[i+1],all[i+3],f);vectors.push(new THREE.Vector3((x/blueprint.width-.5)*layout.size[0],(.5-y/blueprint.height)*layout.size[1],0).applyEuler(new THREE.Euler(...layout.rotation)).add(new THREE.Vector3(...layout.position)));}}
      return vectors;
    });
    const positions=new Float32Array(quality.particles*3),targets=new Float32Array(quality.particles*3),seeds=new Float32Array(quality.particles);
    for(let i=0;i<quality.particles;i++){
      let origin:THREE.Vector3;
      if(i%3===0){const panel=quality.code[i%quality.code.length];origin=new THREE.Vector3(panel.position[0]+(Math.random()-.5)*panel.size[0],panel.position[1]+(Math.random()-.5)*panel.size[1],panel.position[2]);}
      else origin=outlines[(i*13)%outlines.length]??new THREE.Vector3();
      origin.toArray(positions,i*3);targets.set(candidates[(i*17)%candidates.length]??[0,0,.1],i*3);seeds[i]=Math.random();
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('aTarget',new THREE.BufferAttribute(targets,3));geometry.setAttribute('aSeed',new THREE.BufferAttribute(seeds,1));
    const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0},uProgress:{value:0},uOpacity:{value:0},uPointer:{value:new THREE.Vector2()}},vertexShader:`attribute vec3 aTarget;attribute float aSeed;uniform float uTime;uniform float uProgress;uniform vec2 uPointer;varying float vSeed;void main(){float p=smoothstep(aSeed*.16,1.,uProgress);vec3 pos=mix(position,aTarget,p);pos.y+=sin(uTime*1.5+aSeed*12.)*.08*(1.-p);pos.x+=uPointer.x*.04*(1.-p);pos.z+=sin(p*3.14159)*.45;vec4 view=modelViewMatrix*vec4(pos,1.);gl_Position=projectionMatrix*view;gl_PointSize=clamp((1.2+aSeed)*12./-view.z,1.,3.);vSeed=aSeed;}`,fragmentShader:`uniform float uOpacity;varying float vSeed;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;vec3 color=mix(vec3(.75,.48,.025),vec3(1.,.82,.36),vSeed);gl_FragColor=vec4(color,(1.-smoothstep(.0,.5,d))*uOpacity);}`});
    const texture=new THREE.Texture(image);texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
    const logo=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uMap:{value:texture},uReveal:{value:0},uOpacity:{value:0},uSweep:{value:-1}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      uniform sampler2D uMap;uniform float uReveal;uniform float uOpacity;uniform float uSweep;varying vec2 vUv;
      void main(){
        vec4 source=texture2D(uMap,vUv);
        float reveal=smoothstep(vUv.x-.12,vUv.x+.12,uReveal);
        float sweep=exp(-pow((vUv.x-uSweep)*17.,2.))*.3;
        gl_FragColor=vec4(source.rgb*(1.+sweep),source.a*reveal*uOpacity);
        #include <colorspace_fragment>
      }
    `});
    const glowCanvas=document.createElement('canvas');glowCanvas.width=400;glowCanvas.height=342;const glowContext=glowCanvas.getContext('2d')!;glowContext.shadowColor='#e9ab00';glowContext.shadowBlur=18;glowContext.drawImage(image,32,27,336,288);
    const glowTexture=new THREE.CanvasTexture(glowCanvas);glowTexture.colorSpace=THREE.SRGBColorSpace;
    const glow=new THREE.MeshBasicMaterial({map:glowTexture,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    return{geometry,material,texture,logo,glowTexture,glow,logoWidth,logoHeight};
  },[image,quality]);
  useEffect(()=>()=>{resources.geometry.dispose();resources.material.dispose();resources.texture.dispose();resources.logo.dispose();resources.glowTexture.dispose();resources.glow.dispose()},[resources]);
  useFrame(()=>{
    const t=clock.time;resources.material.uniforms.uTime.value=t;resources.material.uniforms.uProgress.value=smooth(t,2.8,4.35);resources.material.uniforms.uOpacity.value=smooth(t,2.75,3.25)*(1-smooth(t,4.2,4.75))*.9;resources.material.uniforms.uPointer.value.set(clock.pointerX,clock.pointerY);
    resources.logo.uniforms.uReveal.value=THREE.MathUtils.lerp(-.15,1.15,smooth(t,3.45,4.55));resources.logo.uniforms.uOpacity.value=1-smooth(t,5.15,5.9);resources.logo.uniforms.uSweep.value=(t-4.1)*1.5;resources.glow.opacity=smooth(t,3.65,4.5)*(1-smooth(t,5.1,5.8))*.12;
  });
  return <>
    <points geometry={resources.geometry} material={resources.material} dispose={null}/>
    <mesh position-z={.08}><planeGeometry args={[resources.logoWidth*1.25,resources.logoHeight*1.25]}/><primitive object={resources.glow} attach="material"/></mesh>
    <mesh position-z={.1}><planeGeometry args={[resources.logoWidth,resources.logoHeight]}/><primitive object={resources.logo} attach="material"/></mesh>
  </>;
}
