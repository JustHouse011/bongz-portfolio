varying vec2 vUv;
uniform float uHomeVelocity,uHomeScrollVelocity,uHomeBeam;
uniform float uTime,uScrollProgress,uScrollInfluence,uLightIntensity,uReveal,uPointerStrength,uBeamY,uImageAspect,uDiagnostic;
uniform vec2 uResolution,uPointer,uObjectPosition;
uniform sampler2D uSubjectMask;
uniform vec4 uLayer[3];
uniform vec2 uDepth[3];
uniform vec4 uPhotoRect,uTextRect;uniform float uSceneOpacity;
uniform float uIntensity;
vec2 photographUV(vec2 uv){vec2 pixel=vec2(uv.x*uResolution.x,(1.-uv.y)*uResolution.y);return vec2((pixel.x-uPhotoRect.x)/uPhotoRect.z,1.-(pixel.y-uPhotoRect.y)/uPhotoRect.w);}
void main(){
  vec2 photo=photographUV(vUv),pointer=photographUV(uPointer);
  vec2 protection=texture2D(uSubjectMask,photo).rg;
  float subject=protection.r;
  // Partial, broadly feathered contour attenuation around hair/shoulders. Only
  // the real inner facial contour is fully protected; no circular discard zone.
  float face=smoothstep(.01,.98,protection.g);
  float safe=mix((1.-subject*.68)*(1.-face),1.,uDiagnostic);
  float beam=exp(-pow((photo.y-uBeamY)/.14,2.0));
  // Protect the photographed beam in empty space with a broad continuous feather.
  // Never cut a horizontal hole through the portrait's clothing.
  float beamCore=1.-(1.-smoothstep(.006,.04,abs(photo.y-uBeamY)))*(1.-smoothstep(.04,.26,subject))*.72;
  float edges=smoothstep(.0,.04,photo.x)*(1.0-smoothstep(.96,1.0,photo.x));
  if(edges<.001)discard;
  vec2 airflow=(photo-pointer)*exp(-dot(photo-pointer,photo-pointer)*24.0)*uPointerStrength;
  vec2 screen=vec2(vUv.x*uResolution.x,(1.-vUv.y)*uResolution.y);
  vec2 ta=smoothstep(uTextRect.xy-vec2(75.),uTextRect.xy,screen),tb=vec2(1.)-smoothstep(uTextRect.zw,uTextRect.zw+vec2(75.),screen);float textSafe=1.-ta.x*ta.y*tb.x*tb.y*.72;
  float alpha=0.0,light=0.0;
  for(int layer=0;layer<SMOKE_LAYERS;layer++){
    vec4 settings=uLayer[layer];float depth=uDepth[layer].x,influence=uDepth[layer].y;
    float time=uTime*settings.z;
    vec2 p=photo*vec2(9.5+depth*2.3,5.2+depth*1.6)+vec2(time,-time*.42)+vec2(depth*13.7,depth*7.3);
    p+=airflow*influence*(11.0+uHomeVelocity*5.0)+vec2(uScrollProgress*depth*uScrollInfluence,0.0);
    vec2 warp=vec2(noise2(p*.72+vec2(0.0,time*.3)),noise2(p*.83+vec2(8.1,-time*.25)))-.5;
    float evolving=fbm(p+warp*settings.w*(2.6+uHomeScrollVelocity*.35));
    float filaments=smoothstep(.30,.72,evolving)*(.55+.45*noise2(p*1.7+warp));
    float envelope=exp(-pow((photo.y-(.58+depth*.015))/.35,2.0));
    if(layer==2)envelope=(1.0-smoothstep(.12,.48,photo.y))*(1.0-smoothstep(.0,.4,photo.x)+smoothstep(.6,1.0,photo.x));
    float layerSafety=safe;if(layer==1)layerSafety=mix((1.-subject*.42)*(1.-face),1.,uDiagnostic);if(layer==2)layerSafety=mix((1.-subject*.18)*(1.-face),1.,uDiagnostic);
    layerSafety*=mix(1.-subject*.35,1.,uDiagnostic);
    float density=filaments*settings.x*settings.y*uIntensity*envelope*layerSafety*edges*beamCore*uReveal*mix(textSafe,1.,uDiagnostic);
    float luminance=(.36+beam*uLightIntensity*(.55+uHomeBeam*.045))*(.97+.03*sin(uTime*.24+depth));
    light+=density*luminance*(1.0-alpha);alpha+=density*(1.0-alpha);
  }
  if(alpha<.0001)discard;
  gl_FragColor=vec4(vec3(light/max(alpha,.0001)),min(alpha,mix(.3,.9,uDiagnostic))*uSceneOpacity);
  #include <colorspace_fragment>
}
