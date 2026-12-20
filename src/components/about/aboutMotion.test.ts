import {describe,it,expect} from 'vitest';
import {aboutGold,aboutStage,portraitFit,connectionPoints,technologyRelated,technologyLinks} from './aboutMotion';
describe('About measured structural motion',()=>{
 it('reconstructs the same stage in either scroll direction with uneven section heights',()=>{
  const anchors=[450,1300,2220,2800,3400,4350],positions=[0,200,900,1550,2320,2900,3700];
  const forward=positions.map(y=>aboutStage(y,900,anchors));expect(positions.slice().reverse().map(y=>aboutStage(y,900,anchors)).reverse()).toEqual(forward);expect(aboutStage(850,900,anchors)).toBe(1);expect(aboutStage(9000,900,anchors)).toBe(5);
 });
 it('fits the original photograph without changing its aspect ratio or bottom alignment',()=>{const fit=portraitFit({x:700,y:70,width:600,height:830},1023,1537);expect(fit.width/fit.height).toBeCloseTo(1023/1537);expect(fit.y+fit.height).toBe(900);expect(fit.width).toBeLessThanOrEqual(600)});
 it('connects the actual centres of responsive technology tiles',()=>{const a={x:17,y:930,width:90,height:110},b={x:214,y:1230,width:110,height:100};const p=connectionPoints(a,b,40);expect(Array.from(p.slice(0,2))).toEqual([62,985]);expect(Array.from(p.slice(-3,-1))).toEqual([269,1280]);expect(p.every(Number.isFinite)).toBe(true)});
 it('exposes symmetric meaningful conceptual links and the original gold',()=>{for(const[a,b]of technologyLinks){expect(technologyRelated(a,b)).toBe(true);expect(technologyRelated(b,a)).toBe(true)}expect(technologyRelated(4,0)).toBe(true);expect(technologyRelated(4,3)).toBe(false);expect(aboutGold).toBe('#FFB912')});
});
