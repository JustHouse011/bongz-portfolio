export const homePolish={
 intensity:1.3,smokeDepthGain:[1.23,1.16,1.04],speed:1,shadow:1,exitTravel:1.18,characterStagger:.012,
 exitStart:.025,exitDuration:.27,incomingStart:.53,incomingEnd:.9,supportStart:.65,supportEnd:.94,
};
export const editorialClamp=(n:number)=>Math.max(0,Math.min(1,n));
export function editorialEase(a:number,b:number,p:number){const t=editorialClamp((p-a)/Math.max(.0001,b-a));return t*t*(3-2*t)}
export function editorialState(transition:number,index:number,count:number,mobile=false){
 const stagger=mobile?.035:homePolish.characterStagger;
 const outgoing=editorialEase(homePolish.exitStart+index*stagger,homePolish.exitStart+index*stagger+homePolish.exitDuration,transition);
 const entrance=editorialEase(homePolish.incomingStart+index*Math.min(.025,.15/Math.max(1,count)),homePolish.incomingEnd,transition);
 return{outgoing,entrance};
}
/** Matches the centre of the approved photographic opacity handover. */
export function photographicBlend(transition:number){const a=editorialEase(.12,.88,transition);return editorialEase(.14,.70,a)}
