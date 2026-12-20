/** Extracted from the original photographic/programming positioning path. */
export function documentScreenY(documentY:number,scroll:number){return documentY-scroll}
export function placeDocumentAnchor(target:{set(x:number,y:number,z:number):unknown},documentX:number,documentY:number,scroll:number,width:number,height:number){target.set(documentX-width/2,height/2-documentScreenY(documentY,scroll),0)}

import {spanTravelScreenY,spatialTravelOffset} from '../../motion/spatialTravel';
import {motionTokens} from '../../motion/tokens';
type Rect={x:number;y:number;width:number;height:number};
/** Phase 9.3: screen-space travel offsets for the golden portrait and the architecture cubes, added to their
 * document anchors. Shared by the scene and its diagnostics so both always describe the same path. */
export function aboutSpatialTravel(state:{scroll:number;rects:Rect[];approachGrid:Rect;approachVisual:Rect;approachArt?:{height:number;stickyTop:number|null}},width:number,height:number,reduced:boolean){
 if(reduced)return{portrait:0,cube:0};
 const compact=width<=motionTokens.responsive.singleColumn,nr=state.rects[4],ar=state.approachVisual,ag=state.approachGrid;
 const portraitSlot=nr.y+nr.height/2-state.scroll,cubeSlot=ag.y+ar.height/2-state.scroll;
 const portrait=spatialTravelOffset(portraitSlot,nr.height,height,compact?motionTokens.spatial.compact:motionTokens.spatial.portrait);
 // Single column: the cubes sit in the approved sticky band (first grid row). Model its real screen position:
 // natural flow until it reaches its sticky top, held there while the principles progress, released with the grid.
 const cube=compact?stickyBandOffset(ag,state.approachArt,state.scroll):spanTravelScreenY(ag.y+ag.height/2-state.scroll,ag.height,ar.height,height,motionTokens.spatial.architecture)-cubeSlot;
 return{portrait,cube};
}
/** Screen offset of a sticky band (CSS position:sticky, first row of its grid) from its natural flow position. */
function stickyBandOffset(grid:Rect,art:{height:number;stickyTop:number|null}|undefined,scroll:number){
 if(!art||art.stickyTop===null)return 0;
 const natural=grid.y-scroll,released=grid.y+grid.height-art.height-scroll;
 return Math.min(Math.max(art.stickyTop,natural),Math.max(natural,released))-natural;
}
