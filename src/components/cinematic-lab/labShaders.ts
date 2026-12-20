export const planeVertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const portraitFragment=`
uniform sampler2D uImage,uMask;uniform float uOpacity,uOriginal;varying vec2 vUv;
void main(){
 vec3 color=texture2D(uImage,vUv).rgb;
 // Unmodified photographic coordinates. Only the surrounding environment is graded.
 // Source-aligned vector matte with an outward safety stroke. No luminance key:
 // bright skin, glasses and jacket highlights remain opaque original pixels.
 float subject=texture2D(uMask,vUv).r;
 float beam=exp(-pow((vUv.y-.487)*26.,2.));
 color*=1.-beam*(1.-subject)*.96;
 // A tiny environmental feather joins the original photo to the rear haze.
 float halo=(1.-smoothstep(.12,.29,abs(vUv.x-.515)))*.025;
 float edge=mix(max(subject,halo)*smoothstep(0.,.1,vUv.y),1.,uOriginal);
 gl_FragColor=vec4(color,edge*uOpacity);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const atmosphereFragment=`
#ifndef LAB_OCTAVES
#define LAB_OCTAVES 3
#endif
uniform float uTime,uOpacity,uPurple,uForeground;varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<LAB_OCTAVES;i++){f+=noise(p)*a;p=mat2(.8,-.6,.6,.8)*p*2.03+3.1;a*=.5;}return f;}
void main(){vec2 uv=vUv;vec2 p=uv*vec2(5.,3.);float t=uTime*.035;
 float n=fbm(p+vec2(t,-t*.4)+fbm(p*.7-t)*1.3);
 float layer=smoothstep(.32,.76,n);float border=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));float edge=pow(max(0.,1.-length((uv-.5)*1.4)),.8)*smoothstep(0.,.18,border);
 float shafts=pow(max(0.,sin((uv.x+uv.y*.48)*7.+n)),8.)*.16;
 vec3 color=mix(vec3(.35,.37,.39),vec3(.32,.16,.53),uPurple);
 #ifdef LAB_BAKE
 color=vec3(1.);
 #endif
 float foreground=mix(1.,smoothstep(.35,0.,uv.y)*.35,uForeground);
 gl_FragColor=vec4(color,(layer*.32+shafts)*edge*uOpacity*foreground);
 #include <colorspace_fragment>
}`;
