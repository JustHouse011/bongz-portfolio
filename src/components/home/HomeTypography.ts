import {BufferGeometry,Float32BufferAttribute,LineSegments,ShaderMaterial,Vector4} from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import glyphs from './home-glyphs.json';
import type {HomeUniforms} from './HomeShaders';
export function homeTypography(section:HTMLElement,shared:HomeUniforms){
 const chars=Array.from(section.querySelectorAll<HTMLElement>('.interactive-character')).filter(el=>el.textContent?.trim()),rects=Array.from({length:64},()=>new Vector4()),positions:number[]=[],letters:number[]=[];const loader=new SVGLoader();
 chars.slice(0,64).forEach((el,index)=>{const d=(glyphs as Record<string,string>)[el.textContent??''];if(!d)return;const paths=loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths;for(const path of paths)for(const sub of path.subPaths){const points=sub.getSpacedPoints(Math.max(12,Math.min(90,Math.ceil(sub.getLength()*45))));for(let i=0;i<points.length-1;i++)for(const j of [i,i+1]){positions.push(points[j].x,points[j].y,0);letters.push(index)}}});
 const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(positions,3));geometry.setAttribute('aLetter',new Float32BufferAttribute(letters,1));
 const material=new ShaderMaterial({uniforms:{...shared,uGlyphRects:{value:rects}},transparent:true,depthTest:false,depthWrite:false,vertexShader:`attribute float aLetter;uniform vec4 uGlyphRects[64];uniform vec2 uResolution,uMouse;uniform float uInteractionStrength,uScrollVelocity,uTime;varying float vAlpha;varying vec2 vPixel;void main(){vec4 r=uGlyphRects[int(aLetter)];vec2 p=r.xy+position.xy*r.z;float d=length((p-uMouse)/uResolution.y);float local=exp(-d*d*40.)*uInteractionStrength;float stretch=uScrollVelocity*.012;vec2 origin=r.xy+vec2(r.z*.3,-r.z*.35);p.x=origin.x+(p.x-origin.x)*(1.+stretch);p+=vec2(sin(uTime*.7+aLetter)*1.2+2.,cos(uTime*.6+aLetter)+1.)*local;vPixel=p;vAlpha=local*.42;gl_Position=vec4(p.x/uResolution.x*2.-1.,1.-p.y/uResolution.y*2.,0.,1.);}`,fragmentShader:`uniform vec3 uBrandGold;uniform sampler2D uImage;uniform vec4 uPhotoRect;varying float vAlpha;varying vec2 vPixel;void main(){if(vAlpha<.005)discard;vec2 uv=vec2((vPixel.x-uPhotoRect.x)/uPhotoRect.z,1.-(vPixel.y-uPhotoRect.y)/uPhotoRect.w);vec3 image=texture2D(uImage,uv).rgb;gl_FragColor=vec4(mix(image,uBrandGold,.7),vAlpha);
#include <colorspace_fragment>
}`});
 const object=new LineSegments(geometry,material);object.frustumCulled=false;object.renderOrder=3;
 const sizes=chars.map(el=>parseFloat(getComputedStyle(el).fontSize));const resize=()=>chars.forEach((el,i)=>{sizes[i]=parseFloat(getComputedStyle(el).fontSize)});window.addEventListener('resize',resize);
 const update=()=>{chars.slice(0,64).forEach((el,i)=>{const r=el.getBoundingClientRect(),font=sizes[i];rects[i].set(r.x,r.y+r.height*.5+font*.365,font,0)})};
 return{object,update,dispose(){window.removeEventListener('resize',resize);geometry.dispose();material.dispose()}};
}
