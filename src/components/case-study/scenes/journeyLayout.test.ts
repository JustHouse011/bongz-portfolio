import {describe,expect,it} from 'vitest';
import {effort,routes,stops} from '../../../case-studies/enl-mutual-bank/journeys';
import {storyScenes} from '../../../case-studies/enl-mutual-bank/study';
import {journeyCurve,mapSize,stopPoint,trackPath} from './journeyLayout';
const total=(steps:{asks:number}[])=>steps.reduce((sum,s)=>sum+s.asks,0),by=(id:string)=>stops.find(s=>s.id===id)!;
describe('journey graphs',()=>{
 it('plots the counts taken from the portal',()=>{
  expect(effort.series.map(s=>[s.steps.length,total(s.steps)])).toEqual([[11,26],[22,69],[2,5]]);
  for(const peak of effort.peaks){const steps=effort.series[peak.series].steps;expect(steps[peak.step].asks).toBe(Math.max(...steps.map(s=>s.asks)));expect(peak.text).toBe(`${steps[peak.step].name}: ${steps[peak.step].asks}`)}
 });
 it('agrees with the screens listed in the first scene',()=>{
  const paths=storyScenes.find(s=>s.type==='paths')!;if(paths.type!=='paths')throw new Error('paths');
  // Both lists also hold the homepage; the route map adds the homepage and the last screen.
  expect(routes[0].stops).toHaveLength(paths.items[0].steps.length);expect(routes[2].stops).toHaveLength(paths.items[1].steps.length);
 });
 it('draws a curve through every value, without passing above or below its neighbours',()=>{
  for(const {steps} of effort.series){const values=steps.map(s=>s.asks),at=journeyCurve(values);values.forEach((v,i)=>expect(at(i)).toBeCloseTo(v));
   for(let t=0;t<values.length-1;t+=.05){const i=Math.floor(t);expect(at(t)).toBeGreaterThanOrEqual(Math.min(values[i],values[i+1])-1e-9);expect(at(t)).toBeLessThanOrEqual(Math.max(values[i],values[i+1])+1e-9)}}
 });
 it('keeps every route moving forward on the map, in both layouts',()=>{
  for(const r of routes)r.stops.slice(1).forEach((id,i)=>expect(by(id).at,id).toBeGreaterThan(by(r.stops[i]).at));
  for(const narrow of [false,true]){const size=mapSize(stops,narrow);for(const s of stops){const p=stopPoint(s,narrow);expect(p.x).toBeGreaterThan(0);expect(p.x).toBeLessThan(size.width);expect(p.y).toBeGreaterThan(0);expect(p.y).toBeLessThan(size.height)}
   for(const r of routes)expect(trackPath(r.stops.map(by),narrow)).not.toMatch(/NaN|undefined/)}
 });
});
