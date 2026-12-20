import {clamp01} from './aboutMotion';
export function easeBetween(a:number,b:number,p:number){const t=clamp01((p-a)/Math.max(.0001,b-a));return t*t*(3-2*t)}
export function portraitPhase(top:number,height:number,viewport:number){return{build:clamp01((viewport*.78-top)/(viewport*.42)),exit:clamp01((viewport*.08-top)/(viewport*.08+height*.48))}}
/** The same measured principle centres drive HTML emphasis and GPU geometry. */
export function approachPhase(scroll:number,viewport:number,centres:number[]){const probe=scroll+viewport*.58;if(probe<=centres[0])return 0;for(let i=0;i<centres.length-1;i++)if(probe<centres[i+1])return i+clamp01((probe-centres[i])/(centres[i+1]-centres[i]));return 3}
export function stageWeights(progress:number){return{design:easeBetween(0,1,progress),engineer:easeBetween(1,2,progress),measure:easeBetween(2,3,progress)}}
export function mobileModuleTransform(progress:number,x:number,y:number,z:number){const {design,engineer}=stageWeights(progress),spacing=(1-engineer)*(1.05+(.78-1.05)*design)+engineer*.56,scale=(1-engineer)*(.22/.28)+engineer;return`translate(${300+(x-z)*spacing*100} ${290-y*spacing*100+(x+z)*spacing*42}) rotate(${(x-z)*9*(1-design)}) scale(${scale})`}
