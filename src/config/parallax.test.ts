import {describe,it,expect} from 'vitest';
import {safeBackgroundTravel,fullscreenParallax} from './parallax';
import {cinematicMinimalism} from './parallax';
describe('fullscreen parallax geometry',()=>{
  it('allows clearly visible desktop travel within actual layer bounds',()=>{
    const height=900,layer=height*(1+2*fullscreenParallax.overscan);
    const travel=safeBackgroundTravel(height,layer,fullscreenParallax.backgroundTravel);
    expect(travel).toBeGreaterThan(60);expect(travel).toBeLessThanOrEqual((layer-height)/2-4);
  });
  it('retains visible mobile movement without exhausting overscan',()=>{
    const height=844,layer=height*(1+2*fullscreenParallax.mobileOverscan);
    expect(safeBackgroundTravel(height,layer,fullscreenParallax.mobileTravel)).toBeCloseTo(38.2);
  });
  it('clamps safely for short viewports or zero overscan',()=>{
    expect(safeBackgroundTravel(360,360,170)).toBe(0);
    expect(safeBackgroundTravel(360,489.6,170)).toBeCloseTo(60.8);
    expect(fullscreenParallax.pointerIntensity+8).toBeGreaterThan(fullscreenParallax.pointerIntensity);
  });
  it('uses uniform scale and restrained positional parallax',()=>{
    expect(cinematicMinimalism.photographicScaleMin).toBe(1);
    expect(cinematicMinimalism.photographicScaleMax).toBeLessThanOrEqual(1.025);
    expect(cinematicMinimalism.mouseParallaxDesktop).toBeLessThanOrEqual(12);
    expect(cinematicMinimalism.mouseParallaxDesktop).toBeGreaterThanOrEqual(6);
  });
});
