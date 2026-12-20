import {mobileModuleTransform} from './livingLineMotion';
const corners=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
const point=(p:number[])=>[(p[0]-p[2])*.28*100,-p[1]*.28*100+(p[0]+p[2])*.28*42].join(' ');
const path=edges.map(([a,b])=>`M${point(corners[a])}L${point(corners[b])}`).join('');
/** Compact SVG uses the same scroll clock on touch screens, with no idle loop. */
export function MobileThought(){return <svg className="about-mobile-architecture" viewBox="0 0 600 600" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{Array.from({length:27},(_,i)=>{const x=Math.floor(i/9)-1,y=Math.floor(i/3)%3-1,z=i%3-1;return <g key={i} data-module={`${x},${y},${z}`} transform={mobileModuleTransform(3,x,y,z)}><path d={path}/></g>})}<g data-measure opacity=".5"><circle cx="300" cy="290" r="230" strokeWidth="1"/><path d="M70 515H530M70 505V525M185 505V525M300 505V525M415 505V525M530 505V525"/></g></svg>}
