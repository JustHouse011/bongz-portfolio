import type {StoryFiles} from '../types';
/** The story's pictures and drawings, loaded apart from the page so the opening never waits for them. */
const pictures=import.meta.glob<string>('./assets/story/*.webp',{eager:true,query:'?url',import:'default'});
const drawings=import.meta.glob<string>(['./assets/diagrams/*.svg','!./assets/diagrams/fidelity-*.svg'],{query:'?raw',import:'default'});
export const files:StoryFiles={
 picture:(id,small=false)=>pictures[`./assets/story/${id}${small?'-720':''}.webp`],
 drawing:(name,version)=>drawings[`./assets/diagrams/${name}-${version}.svg`](),
};
