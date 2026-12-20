import {MathUtils} from 'three';

/** Same document coordinates and scroll signal as the existing figure placement.
 * Only the immediate architecture → bulb → signature window is unpinned. */
export function lightbulbSpatialY(stage:number,documentY:number,scroll:number,legacyY:number){
 const weight=MathUtils.smoothstep(stage,4,4.8)*(1-MathUtils.smoothstep(stage,5.8,6));
 return MathUtils.lerp(legacyY,documentY-scroll,weight);
}
