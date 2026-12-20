import {describe,it,expect} from 'vitest';
import {cinematicFrame} from './cinematicFrame';
describe('cinematic framing preserves source photography',()=>{
 it('keeps the exact aspect ratio and covers the viewport throughout breathing and pointer motion',()=>{for(const [w,h]of [[390,844],[844,390],[1440,1000],[3840,2160]])for(let t=0;t<90;t+=3){const r=cinematicFrame(w,h,4000/2251,t,w,h,1,true);expect(r.width/r.height).toBeCloseTo(4000/2251,12);expect(r.x).toBeLessThanOrEqual(0);expect(r.y).toBeLessThanOrEqual(0);expect(r.x+r.width).toBeGreaterThanOrEqual(w);expect(r.y+r.height).toBeGreaterThanOrEqual(h);expect(r.zoom).toBeLessThan(1.006)}});
 it('never moves, stretches or zooms project interfaces in response to time or pointer',()=>{const a=cinematicFrame(1440,1000,2,0,0,0,0,false);expect(cinematicFrame(1440,1000,2,50,1440,1000,1,false)).toEqual(a)});
});
