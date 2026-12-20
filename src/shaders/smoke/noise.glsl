float hash21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float value=0.0,amplitude=.5;mat2 turn=mat2(.8,-.6,.6,.8);for(int i=0;i<FBM_OCTAVES;i++){value+=amplitude*noise2(p);p=turn*p*2.03+vec2(17.4,9.2);amplitude*=.5;}return value;}
