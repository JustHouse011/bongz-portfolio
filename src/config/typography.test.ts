import { describe, it, expect } from 'vitest';
import { heroTypography, proximityInfluence, caseStudyHeroTypography } from './typography';
describe('typography interaction boundaries', () => {
  it('smoothly limits proximity to the configured radius', () => {
    expect(proximityInfluence(0, 135)).toBe(1);
    expect(proximityInfluence(67.5, 135)).toBeCloseTo(0.5);
    expect(proximityInfluence(135, 135)).toBe(0);
    expect(proximityInfluence(500, 135)).toBe(0);
  });
  it('keeps the approved resting weight and experimental outline disabled', () => {
    expect(heroTypography.weight).toBe(900);
    expect(heroTypography.interactionWeight).toBeGreaterThanOrEqual(750);
    expect(heroTypography.interactionWeight).toBeLessThan(900);
    expect(heroTypography.outline).toBe(false);
    expect(heroTypography.scroll).toBe(false);
  });
  it('shares the approved case-study reveal contract without mutating the homepage configuration',()=>{
    const lines=['Two worlds.','One system.'] as const;
    const caseHero=caseStudyHeroTypography(lines);
    expect(caseHero).toEqual({...heroTypography,text:lines,delay:.1,scroll:false});
    caseHero.weight=400;
    expect(heroTypography.weight).toBe(900);
    expect(heroTypography.delay).toBe(.5);
  });

});
