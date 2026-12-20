import {describe,it,expect} from 'vitest';
import {atmosphereResolution,photoUV} from './atmosphere';
import {heroImage,responsiveHeroAttributes} from './heroImage';
describe('responsive photograph and atmosphere mapping',()=>{
  it('caps smoke rendering independently of a 4K photograph',()=>{
    const result=atmosphereResolution(3916,3014,440000,1100);
    expect(result.width*result.height).toBeLessThan(442000);expect(result.width).toBeLessThan(1100);
    expect(heroImage.width).toBe(4000);expect(heroImage.height).toBe(2251);
  });
  it('excludes the 4K download from small-screen source selection',()=>{
    expect(responsiveHeroAttributes(390).srcSet).not.toContain('4000w');
    expect(responsiveHeroAttributes(768).srcSet).not.toContain('4000w');
    expect(responsiveHeroAttributes(1920).srcSet).toContain('4000w');
  });
  it('maps an object-fit cover crop to the same source-space subject mask',()=>{
    const centre=photoUV([.5,.5],390,1088,[.49,.5]);
    expect(centre[0]).toBeGreaterThan(.48);expect(centre[0]).toBeLessThan(.51);expect(centre[1]).toBe(.5);
    const bottom=photoUV([0,0],1920,900,[.5,.5]);
    expect(bottom[0]).toBeCloseTo(0);expect(bottom[1]).toBeGreaterThan(0);
    expect(photoUV([.5,.5],4000,2251,[.5,.5])).toEqual([.5,.5]);
  });
});
