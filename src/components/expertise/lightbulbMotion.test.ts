import {describe,it,expect} from 'vitest';
import {lightbulbSpatialY} from './lightbulbMotion';
describe('lightbulb spatial ownership',()=>{
 it('leaves every other complete discipline and the authentic signature unchanged',()=>{
  for(const stage of [0,1,2,3,4,6])expect(lightbulbSpatialY(stage,6000,5200,450)).toBe(450);
 });
 it('uses document travel throughout the bulb reading and exit window, reversibly',()=>{
  const scrolls=[5500,5600,5700,5800,5700,5600,5500];
  const ys=scrolls.map(scroll=>lightbulbSpatialY(5.3,6000,scroll,450));
  expect(ys).toEqual([500,400,300,200,300,400,500]);
 });
});
