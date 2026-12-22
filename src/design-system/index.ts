import {colors,motion} from './tokens.json';
export const tokens={colors,motion};
/** Ordinary UI motion. Scene timelines keep their approved, measured choreography. */
export const motionFoundation=tokens.motion;
export const motionPresets={
 heading:{duration:tokens.motion.heading,ease:tokens.motion.ease,y:tokens.motion.distance,stagger:tokens.motion.stagger},
 support:{duration:tokens.motion.content,ease:tokens.motion.ease,y:14,stagger:tokens.motion['support-stagger']},
 hover:{duration:tokens.motion.hover,ease:tokens.motion.ease,scale:1.015},
 micro:{duration:tokens.motion.micro,ease:tokens.motion.ease},
} as const;
