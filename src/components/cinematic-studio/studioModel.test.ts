import {describe,it,expect} from 'vitest';
import {studioTimeline,renderScale,distribution} from './studioModel';
describe('studio cinematic contract',()=>{
 it('never superimposes unrelated photographic and product worlds, including reverse movement',()=>{
  const values=Array.from({length:1001},(_,i)=>studioTimeline(i/1000));
  for(let i=1000;i>=0;i--){const state=studioTimeline(i/1000);expect(state).toEqual(values[i]);expect(state.hero*state.product).toBe(0);expect(state.hero*state.primary).toBe(0)}
  expect(values[500].hero).toBe(0);expect(values[500].product).toBe(0);expect(values[500].darkness).toBe(1);
 });
 it('keeps the primary device ahead of supporting reveals and all controls bounded',()=>{
  for(let i=-10;i<110;i++){const s=studioTimeline(i/100);expect(s.primary).toBeGreaterThanOrEqual(s.secondary);expect(s.secondary).toBeGreaterThanOrEqual(s.desktop);expect(s.desktop).toBeGreaterThanOrEqual(s.panel);for(const v of Object.values(s)){expect(v).toBeGreaterThanOrEqual(0);expect(v).toBeLessThanOrEqual(1)}}
 });
 it('caps actual buffer area at every tier for phone through 4K',()=>{
  for(const [w,h]of [[390,844],[1440,1000],[3840,2160]])for(const tier of ['high','balanced','low'] as const){const scale=renderScale(w,h,tier,true,3);expect(w*h*scale*scale).toBeLessThanOrEqual((tier==='high'?1000000:tier==='balanced'?650000:350000)+1);expect(scale).toBeLessThanOrEqual(tier==='high'?1.6:tier==='balanced'?1.25:.85)}
 });
 it('reports actual interval distributions separately from callback timings',()=>{expect(distribution([16,16,17,20,100])).toEqual({count:5,mean:33.8,p50:17,p95:100,p99:100,max:100});expect(distribution([]).count).toBe(0)});
});
