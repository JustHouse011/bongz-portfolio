import {describe,it,expect} from 'vitest';
import {labModes,labTimeline} from './labTimeline';
describe('cinematic lab choreography',()=>{
 it('has identical geometry state when revisiting progress in reverse',()=>{
  for(const mode of labModes){const forward=Array.from({length:101},(_,i)=>labTimeline(i/100,mode));
   for(let i=100;i>=0;i--)expect(labTimeline(i/100,mode)).toEqual(forward[i]);
   expect(forward[0].hero).toBe(1);expect(forward[0].product).toBe(0);
   expect(forward[100].hero).toBe(0);expect(forward[100].product).toBe(1);
  }
 });
 it('bounds out-of-range scroll and keeps reading stages mutually exclusive',()=>{
  for(const mode of labModes)for(const p of [-10,0,.2,.5,.8,1,5]){
   const state=labTimeline(p,mode);for(const value of Object.values(state))expect(value).toBeGreaterThanOrEqual(0);
   for(const value of Object.values(state))expect(value).toBeLessThanOrEqual(1);
   expect(state.heroCopy*state.productCopy).toBe(0);
  }
 });
});
