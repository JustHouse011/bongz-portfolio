import type {StoryFiles} from '../types';
/** The story's pictures, loaded apart from the page. This study draws its diagrams as scenes, so it has no drawing files. */
const pictures=import.meta.glob<string>('./assets/story/*.webp',{eager:true,query:'?url',import:'default'});
export const files:StoryFiles={
 picture:(id,small=false)=>pictures[`./assets/story/${id}${small?'-720':''}.webp`],
 drawing:name=>Promise.reject(Error(`No drawing named ${name}`)),
};
