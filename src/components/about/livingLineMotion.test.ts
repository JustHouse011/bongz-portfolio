import {describe,it,expect} from 'vitest';
import {portraitPhase,approachPhase,stageWeights} from './livingLineMotion';
import {thoughtRecords} from './ThoughtArchitecture';
describe('Living Line deterministic geometry',()=>{
 it('holds a complete portrait before dissolution and reverses exactly',()=>{expect(portraitPhase(300,550,900)).toEqual({build:1,exit:0});const positions=[900,700,500,300,100,-200];expect(positions.map(y=>portraitPhase(y,550,900))).toEqual(positions.slice().reverse().map(y=>portraitPhase(y,550,900)).slice().reverse());expect(portraitPhase(-500,550,900).exit).toBe(1)});
 it('uses measured principle centres with exact endpoint states in either direction',()=>{const centres=[1000,1270,1530,1810];for(let i=0;i<4;i++)expect(approachPhase(centres[i]-900*.58,900,centres)).toBeCloseTo(i,8);expect(stageWeights(0)).toEqual({design:0,engineer:0,measure:0});expect(stageWeights(3)).toEqual({design:1,engineer:1,measure:1})});
 it('creates stable finite correspondence for all 27 modules and separate measurement guides',()=>{const a=thoughtRecords(),b=thoughtRecords();expect(a).toEqual(b);expect(a.filter(r=>!r.kind)).toHaveLength(324);expect(a.filter(r=>r.kind)).toHaveLength(75);for(const r of a){expect([...r.a,...r.b,...(r.gridA??[]),...(r.finalB??[])] .every(Number.isFinite)).toBe(true)}expect(a.some(r=>r.gridA?.some((v,i)=>v!==r.a[i]))).toBe(true)});
});
