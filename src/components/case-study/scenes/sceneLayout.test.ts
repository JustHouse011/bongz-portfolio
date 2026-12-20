import {describe,expect,it} from 'vitest';
import {study,storyScenes} from '../../../case-studies/enl-mutual-bank/study';
import type {Evidence,SceneOf} from '../../../case-studies/types';
import {between,factsLayout,trackSizes} from './sceneLayout';
const evidence:Evidence[]=storyScenes,get=<T extends Evidence['type']>(type:T)=>evidence.find(e=>e.type===type) as SceneOf<T>;
describe('case study scenes',()=>{
 it('outlines real positions: every rectangle stays inside its image',()=>{
  const inside=(r:{x:number;y:number;w:number;h:number},i:{width:number;height:number})=>{expect(r.x).toBeGreaterThanOrEqual(0);expect(r.y).toBeGreaterThanOrEqual(0);expect(r.x+r.w).toBeLessThanOrEqual(i.width);expect(r.y+r.h).toBeLessThanOrEqual(i.height)};
  for(const s of get('facts').screens){expect(s.rects).toHaveLength(get('facts').labels.length);s.rects.forEach(r=>inside(r,s))}
  for(const i of get('track').images)inside(i.target,i);for(const c of get('steps').cards)if(c.field)inside(c.field,c);
 });
 it('agrees with the story: 13 presses, 24 presses, 13 menu places and 32 journeys',()=>{
  expect(get('paths').items.map(i=>i.steps.length)).toEqual([13,24]);expect(get('frame').count.value).toBe('13');expect(get('ledger').items[0].value).toBe('32 journeys');
  for(const {steps} of get('paths').items)expect(steps.filter(s=>!s.src).length).toBeLessThanOrEqual(3);
 });
 it('never prints a full ID number',()=>expect(JSON.stringify(study)).not.toMatch(/\d{13}/));
 it('fits the screens on the stage at every step, and keeps the one in use the largest',()=>{
  const {screens}=get('facts');
  for(const stacked of [false,true])for(const active of [0,1,2]){const l=factsLayout(screens,active,stacked);for(const b of l.boxes){expect(b.x).toBeGreaterThanOrEqual(0);expect(b.x+b.w).toBeLessThanOrEqual(l.width+.01);expect(b.y+b.h).toBeLessThanOrEqual(l.height+.01)}if(!stacked)expect(Math.max(...l.boxes.map(b=>b.w))).toBe(l.boxes[active].w)}
 });
 it('blends between sizes without passing either end',()=>{
  const sizes=trackSizes(get('track').images,false);expect(between(sizes,0)).toEqual(sizes[0]);expect(between(sizes,2)).toEqual(sizes[2]);
  const half=between(sizes,.5);expect(half.w).toBeCloseTo((sizes[0].w+sizes[1].w)/2);
 });
});
