/** The eZiTransact tile pattern: a background, a figure colour and one of four figures. Shared by the opening and the page. */
export const tileColours=['#642c8e','#bcd130','#122641','#f6f0e1'] as const;
const pairs=[[0,1],[1,0],[3,1],[3,0],[2,3],[1,3],[0,3],[2,1]] as const;
export type TileShape='dot'|'rings'|'quarter'|'square';
const shapes:TileShape[]=['dot','rings','quarter','square'];
export const tileKinds=8;
export function tileOf(n:number){const k=((n%tileKinds)+tileKinds)%tileKinds,[back,front]=pairs[k];return{back:tileColours[back],front:tileColours[front],shape:shapes[(k*5)%4]}}
/** Repeatable numbers between 0 and 1, so the wall looks the same on every visit. */
export function seeded(seed:number){let s=seed>>>0;return()=>{s=s+0x6d2b79f5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/** The opening's choreography, kept apart from the graphics so it can be tested. One unit is 1000 px of the dashboard. */
export const wall={columns:10,rows:7,width:1.44,height:1.0248};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export const smooth=(from:number,to:number,v:number)=>{const t=clamp((v-from)/(to-from));return t*t*t*(t*(t*6-15)+10)};
export interface TileStart{column:number;row:number;kind:number;x:number;y:number;spin:number;tilt:number;size:number;/** Frame tiles never turn into the dashboard. */frame?:'wide'|'tall'}
export function tileStarts():TileStart[]{
 const next=seeded(11),make=(column:number,row:number,frame?:TileStart['frame']):TileStart=>({column,row,kind:Math.floor(next()*tileKinds),x:next()*2-1,y:next(),spin:(next()-.5)*1.5,tilt:(next()-.5)*1.7,size:.75+next()*.6,frame});
 const tiles=Array.from({length:wall.columns*wall.rows},(_,i)=>make(i%wall.columns,Math.floor(i/wall.columns)));
 for(const [c,r] of[[-1,6],[-1,5],[-2,6],[0,7],[-1,7],[10,0],[10,1],[11,0],[9,-1],[10,-1]])tiles.push(make(c,r,'wide'));
 for(const [c,r] of[[0,7],[1,7],[0,8],[9,-1],[8,-1],[9,-2],[3,7],[6,-1]])tiles.push(make(c,r,'tall'));
 return tiles;
}
export interface TilePose{x:number;y:number;z:number;tilt:number;spin:number;size:number}
/** tilt reaches PI when a tile has turned over to its dashboard side. */
export function tilePose(tile:TileStart,progress:number,view:{width:number;height:number;portrait:boolean}):TilePose{
 const cell=wall.width/wall.columns,order=(clamp(tile.column/wall.columns)+clamp(tile.row/wall.rows))/2;
 const lock=smooth(.04+order*.16,.42+order*.16,progress),turn=tile.frame?0:smooth(.46+order*.22,.64+order*.22,progress);
 const to={x:(tile.column+.5)*cell-wall.width/2,y:wall.height/2-(tile.row+.5)*(wall.height/wall.rows)-view.height*(view.portrait?-.02:.025)};
 const from={x:tile.x*view.width*.46,y:view.height*(view.portrait?.08+tile.y*.3:tile.x<-.6?.02+tile.y*.2:.02+tile.y*.36)};
 return{x:from.x+(to.x-from.x)*lock,y:from.y+(to.y-from.y)*lock,z:(1-lock)*(tile.size-1)*.6+Math.sin(turn*Math.PI)*.12,tilt:tile.tilt*(1-lock)+turn*Math.PI,spin:tile.spin*(1-lock),size:tile.size+(1-tile.size)*lock};
}
/** Height of the world in view, so the finished dashboard fits with room for the caption. */
export const wallView=(aspect:number)=>Math.max(wall.width/(aspect<.9?.88:.7)/aspect,wall.height/.66);
