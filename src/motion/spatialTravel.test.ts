import { describe, expect, it } from 'vitest';
import { spanTravelScreenY, spatialTravelOffset } from './spatialTravel';

const H = 900, h = 500, half = H / 2 + h / 2, options = { distance: .2 };
const screen = (slot: number) => slot + spatialTravelOffset(slot, h, H, options);
const speed = (slot: number) => (screen(slot - 1) - screen(slot + 1)) / -2;

describe('spatialTravelOffset', () => {
  it('starts below its slot, passes it exactly at the centre and leaves above it', () => {
    expect(spatialTravelOffset(H + h / 2, h, H, options)).toBeCloseTo(.2 * H);
    expect(spatialTravelOffset(H / 2, h, H, options)).toBeCloseTo(0);
    expect(spatialTravelOffset(-h / 2, h, H, options)).toBeCloseTo(-.2 * H);
  });
  it('stays below its slot before the centre and above it after, so it never drifts over earlier content', () => {
    for (let slot = H / 2 + 5; slot <= H + h / 2; slot += 25) expect(spatialTravelOffset(slot, h, H, options)).toBeGreaterThan(0);
    for (let slot = H / 2 - 5; slot >= -h / 2; slot -= 25) expect(spatialTravelOffset(slot, h, H, options)).toBeLessThan(0);
  });
  it('keeps its offset outside the visible range, so the path is continuous', () => {
    expect(spatialTravelOffset(H * 3, h, H, options)).toBeCloseTo(.2 * H);
    expect(spatialTravelOffset(-H * 2, h, H, options)).toBeCloseTo(-.2 * H);
  });
  it('always rises at least at page speed and clearly faster than the page through its centre', () => {
    for (let slot = H + h / 2 - 2; slot >= -h / 2 + 2; slot -= 10) expect(speed(slot)).toBeGreaterThanOrEqual(.999);
    expect(speed(H / 2)).toBeCloseTo(1 + .2 * H * Math.PI / 2 / half, 3);
    expect(speed(H / 2)).toBeGreaterThan(1.3);
  });
});

describe('spanTravelScreenY', () => {
  const span = 1600, object = 520, cube = { distance: .2, linger: .55, composition: .17 };
  const y = (spanCentre: number) => spanTravelScreenY(spanCentre, span, object, H, cube);
  it('enters from below the viewport, holds its approved composition at the section centre and exits above', () => {
    expect(y(H / 2 + (H / 2 + span / 2))).toBeCloseTo(H + object / 2 + .2 * H);
    expect(y(H / 2)).toBeCloseTo(.17 * H + object / 2);
    expect(y(H / 2 - (H / 2 + span / 2))).toBeCloseTo(-object / 2 - .2 * H);
  });
  it('always rises with the scroll, gently through the centre and faster at the edges', () => {
    let previous = Infinity;
    for (let c = H / 2 + H / 2 + span / 2; c >= H / 2 - H / 2 - span / 2; c -= 10) { const v = y(c); expect(v).toBeLessThan(previous); previous = v; }
    const centre = (y(H / 2 - 1) - y(H / 2 + 1)) / -2, edge = (y(H / 2 + H / 2 + span / 2 - 11) - y(H / 2 + H / 2 + span / 2 - 9)) / -2;
    expect(centre).toBeGreaterThan(.2);
    expect(centre).toBeLessThan(edge);
  });
});
