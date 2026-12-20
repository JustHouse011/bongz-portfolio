import {describe,it,expect} from 'vitest';
import {textureTarget,parseSrcset,chooseVariant} from './homeTextures';
describe('homepage texture sizing',()=>{
  it('fits the hero to a 1920x1080 canvas at 1.5x with zoom headroom',()=>{
    const t=textureTarget(4000,2251,2880,1620);expect(t.resized).toBe(true);expect(t.width).toBe(2909);expect(t.height).toBe(1637);
  });
  it('covers a height-limited wide photograph (eNL 2:1) at exact cover when static',()=>{
    const t=textureTarget(5000,2500,2880,1620,{zoom:1});expect(t.width).toBe(3240);expect(t.height).toBe(1620);expect(t.width/t.height).toBeCloseTo(2,2);expect(t.height).toBeGreaterThanOrEqual(1620);
  });
  it('never upscales and keeps original pixels within tolerance',()=>{
    expect(textureTarget(3200,1801,3840,2160)).toEqual({width:3200,height:1801,resized:false});
    expect(textureTarget(2990,1993,2880,1620).resized).toBe(false);
  });
  it('covers both axes on portrait mobile canvases',()=>{
    const t=textureTarget(5460,3642,1170,2532);expect(t.height).toBeGreaterThanOrEqual(2532);expect(t.width).toBeGreaterThanOrEqual(1170);
  });
  it('respects the GPU texture limit',()=>{expect(textureTarget(20000,10000,30000,15000,{maxSize:8192}).width).toBeLessThanOrEqual(8192)});
});
describe('homepage texture variant selection',()=>{
  const set=parseSrcset('/images/hero/a-2560.webp 2560w, /images/hero/a-3200.webp 3200w, /images/hero/a-4000.webp 4000w','http://x/');
  it('parses width descriptors in ascending order',()=>{expect(set.map(c=>c.width)).toEqual([2560,3200,4000]);expect(set[0].url).toBe('http://x/images/hero/a-2560.webp')});
  it('chooses the smallest variant that covers the canvas requirement',()=>{expect(chooseVariant(set,2909)?.width).toBe(3200);expect(chooseVariant(set,1940)?.width).toBe(2560)});
  it('accepts a variant within 3% of the requirement (eNL 3200 for 3240)',()=>{expect(chooseVariant(set,3240)?.width).toBe(3200);expect(chooseVariant(set,3300)?.width).toBe(4000)});
  it('falls back to the largest variant and handles empty sets',()=>{expect(chooseVariant(set,9000)?.width).toBe(4000);expect(chooseVariant([],100)).toBeNull()});
});
