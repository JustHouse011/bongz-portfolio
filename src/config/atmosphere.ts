export interface AtmosphericLayer {depth:number;density:number;opacity:number;speed:number;turbulence:number;pointerInfluence:number;}
export const atmosphere={
  diagnostic:import.meta.env.DEV&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('smokeDebug')==='1',
  mask:'/images/hero/Bongz-atmosphere-protection.png',imageAspect:4000/2251,beamY:1-323/768,
  lightIntensity:.56,scrollInfluence:.12,
  desktop:{pixels:440000,maxWidth:1100,octaves:4,density:1},
  tablet:{pixels:270000,maxWidth:850,octaves:3,density:.9},
  mobile:{pixels:115000,maxWidth:420,octaves:3,density:.85},
  layers:[
    {depth:0,density:1.08,opacity:.36,speed:.045,turbulence:.92,pointerInfluence:.035},
    {depth:1,density:.86,opacity:.27,speed:.066,turbulence:1.12,pointerInfluence:.05},
    {depth:2,density:.53,opacity:.065,speed:.035,turbulence:.72,pointerInfluence:.065},
  ] satisfies AtmosphericLayer[],
};
export function atmosphereResolution(width:number,height:number,pixelBudget:number,maxWidth:number){
  const scale=Math.min(1,maxWidth/width,Math.sqrt(pixelBudget/(width*height)));
  return{width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}
export function photoUV(uv:[number,number],width:number,height:number,position:[number,number],aspect=4000/2251){
  const scale=Math.max(width/aspect,height),renderWidth=aspect*scale,renderHeight=scale;
  return[(uv[0]*width+(renderWidth-width)*position[0])/renderWidth,(uv[1]*height+(renderHeight-height)*(1-position[1]))/renderHeight];
}
