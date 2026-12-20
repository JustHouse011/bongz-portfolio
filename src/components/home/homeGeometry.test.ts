import {describe,it,expect} from 'vitest';
import {homeArtworks,coverRect,screenPoint} from '../../config/homeEffects';
import {sampleArc,architecturalGeometry,sourceRegion} from './HomeGeometry';
import {rippleAge} from './HomePointerController';
import {chapterTimeline} from './HomeScrollTimeline';
describe('original-image home coordinates',()=>{
 it('projects asymmetric CSS cover coordinates without inventing camera perspective',()=>{expect(coverRect({x:0,y:0,width:400,height:800},2,[.6,.5])).toEqual({x:-720,y:0,width:1600,height:800});expect(screenPoint([[0,0],[2,0],[2,1],[0,1]],.5,.5)).toEqual([1,.5])});
 it('resamples closed paths by arc distance with matching endpoints',()=>{const p=sampleArc([[0,0],[1,0],[1,1],[0,1],[0,0]],17);expect(p).toHaveLength(17);expect(p[0]).toEqual(p.at(-1));expect(p[4]).toEqual([1,0]);expect(p[8]).toEqual([1,1])});
 it('uses original-image UVs for every extracted foreground polygon',()=>{for(const art of homeArtworks)for(const r of art.regions){const g=sourceRegion(r.polygon),p=g.getAttribute('position'),uv=g.getAttribute('uv');for(let i=0;i<p.count;i++){expect(uv.getX(i)).toBeCloseTo(p.getX(i));expect(uv.getY(i)).toBeCloseTo(1-p.getY(i))}g.dispose()}});
 it('only corresponds semantic device frames and keeps all segment pairs finite',()=>{for(let i=0;i<homeArtworks.length;i++){const g=architecturalGeometry(homeArtworks[i],homeArtworks[i+1]),p=g.getAttribute('position'),target=g.getAttribute('aTarget');expect(p.count%2).toBe(0);expect(target.count).toBe(p.count);expect([...p.array,...target.array].every(Number.isFinite)).toBe(true);g.dispose()}});
 it('calculates ripple age from an immutable stamp and prevents negative ages',()=>{
  expect(rippleAge(12.5,10)).toBe(2.5);
  expect(rippleAge(9,10)).toBe(0);
  expect(rippleAge(15,10)).toBe(5);
 });
 it('calculates deterministic continuous chapter progress in either scroll direction',()=>{
  expect(chapterTimeline(0,1000,5)).toEqual({chapter:0,localProgress:0,transition:0,incoming:1});
  const mid=chapterTimeline(1125,1000,5);
  expect(mid.chapter).toBe(1);expect(mid.localProgress).toBe(.125);expect(mid.transition).toBeCloseTo(.0064102564);expect(mid.incoming).toBe(2);
  expect(chapterTimeline(4500,1000,5)).toEqual({chapter:4,localProgress:.5,transition:0,incoming:null});
  expect(chapterTimeline(900,1000,5)).toEqual({chapter:0,localProgress:.9,transition:1,incoming:1});
 });
});
