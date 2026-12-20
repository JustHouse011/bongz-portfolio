export type LabMode='dolly'|'portal'|'assembly';
export const labModes:LabMode[]=['dolly','portal','assembly'];
export const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function ease(a:number,b:number,v:number){const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
/** Absolute progress functions, with no accumulated transforms: reversible at any time. */
export function labTimeline(progress:number,mode:LabMode){
 const p=clamp(progress),travel=ease(.16,.86,p);
 return {progress:p,travel,hero:1-ease(.12,.38,p),product:ease(.3,.86,p),
  portal:mode==='portal'?ease(.08,.24,p)*(1-ease(.72,.94,p)):0,
  assembly:mode==='assembly'?1-ease(.28,.87,p):0,
  heroCopy:1-ease(.08,.23,p),productCopy:ease(.72,.9,p)};
}
