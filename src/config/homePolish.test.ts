import {describe,it,expect} from 'vitest';
import {editorialState,photographicBlend} from './homePolish';
describe('absolute homepage choreography',()=>{
 it('settles all glyphs exactly and keeps both ends bounded',()=>{
  for(const mobile of [false,true])for(let i=0;i<20;i++){
   expect(editorialState(-1,i,20,mobile)).toEqual({outgoing:0,entrance:0});
   expect(editorialState(2,i,20,mobile)).toEqual({outgoing:1,entrance:1});
  }
 });
 it('cascades in reading order without accumulated state on reversal',()=>{
  const sequence=[0,.25,.5,.75,1,.75,.5,.25,0];
  const states=sequence.map(p=>editorialState(p,0,16));
  expect(states.slice(0,4)).toEqual(states.slice(5).reverse());
  expect(editorialState(.2,0,16).outgoing).toBeGreaterThan(editorialState(.2,12,16).outgoing);
  expect(editorialState(.7,0,16).entrance).toBeGreaterThan(editorialState(.7,12,16).entrance);
 });
 it('hands photography over monotonically and reversibly',()=>{
  const values=Array.from({length:101},(_,i)=>photographicBlend(i/100));
  expect(values[0]).toBe(0);expect(values[100]).toBe(1);
  values.forEach((v,i)=>{expect(v).toBeGreaterThanOrEqual(0);expect(v).toBeLessThanOrEqual(1);if(i)expect(v).toBeGreaterThanOrEqual(values[i-1]);});
  expect(values[10]).toBe(0);expect(values[80]).toBe(1);
 });
});
