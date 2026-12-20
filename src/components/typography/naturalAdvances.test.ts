import { describe, expect, it } from 'vitest';
import { advancesFromLefts } from './naturalAdvances';

describe('advancesFromLefts', () => {
  it('uses the distance to the next glyph, including kerning, as each advance', () => {
    expect(advancesFromLefts([0, 50, 92, 130], 40, 100)).toEqual([.5, .42, .38, .4]);
  });
  it('keeps negative kerning between a pair instead of separating it', () => {
    const [t] = advancesFromLefts([10, 58], 60, 120);
    expect(t).toBeCloseTo(.4);
  });
});
