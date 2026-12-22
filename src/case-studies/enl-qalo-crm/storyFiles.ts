import type {StoryFiles} from '../types';
/** The study's pictures: actual CRM captures (`app-…`), exports of the Figma reconstruction (`fig-…`, `lib-…`) and the measured parity pairs. */
const pictures=import.meta.glob<string>('./assets/story/*.webp',{eager:true,query:'?url',import:'default'});
const brands=import.meta.glob<string>('./assets/brand/*.svg',{eager:true,query:'?url',import:'default'});
export const picture=(id:string,small=false)=>pictures[`./assets/story/${id}${small?'-720':''}.webp`]??pictures[`./assets/story/${id}.webp`];
/** `srcset` for a picture that has a phone-sized version. */
export const pictureSet=(id:string,width:number)=>pictures[`./assets/story/${id}-720.webp`]?`${picture(id,true)} 720w, ${picture(id)} ${width}w`:undefined;
export const brand=(name:'enl'|'qalo')=>brands[`./assets/brand/${name}-white.svg`];
export const files:StoryFiles={picture,drawing:name=>Promise.reject(Error(`No drawing named ${name}`))};
