import { test, expect, type Page } from '@playwright/test';

type Snapshot = { scroll: number; stage: number; artTop: number; artBottom: number; svgCentre: number; modelled: number; activeHeadingTop: number | null; closingTop: number; position: string };

async function open(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.addInitScript(() => sessionStorage.setItem('bongani-intro-seen', '1'));
  await page.goto('/about?scrollDebug=1&markers=0');
  await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine', 'webgl', { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
}

/** Scroll My Approach to progress p (0: grid top at the viewport bottom; 1: grid bottom at the viewport top) and sample it. */
async function at(page: Page, p: number): Promise<Snapshot> {
  await page.evaluate(p => { const g = document.querySelector<HTMLElement>('.about-approach-grid')!; const top = g.getBoundingClientRect().top + scrollY; scrollTo(0, top - innerHeight + p * (g.offsetHeight + innerHeight)); }, p);
  await page.waitForTimeout(600);
  return page.evaluate(() => {
    const canvas = document.querySelector('.about-animation-engine canvas') as HTMLCanvasElement & { __aboutMetrics: { approachProgress: number }; __spatialAudit: { sample(): { scroll: number; anchors: { cube: number }; travel: { cube: number }; cube: { svg?: { screen: { y: number } } } } } };
    const s = canvas.__spatialAudit.sample(), art = document.querySelector<HTMLElement>('.about-approach-art')!, box = art.getBoundingClientRect();
    const active = document.querySelector<HTMLElement>('.about-principle[data-active="true"] h3');
    return { scroll: scrollY, stage: canvas.__aboutMetrics.approachProgress, artTop: box.top, artBottom: box.bottom, svgCentre: s.cube.svg!.screen.y,
      modelled: s.anchors.cube - s.scroll + s.travel.cube, activeHeadingTop: active ? active.getBoundingClientRect().top : null,
      closingTop: document.querySelector<HTMLElement>('.about-closing')!.getBoundingClientRect().top, position: getComputedStyle(art).position };
  });
}

for (const [width, height] of [[360, 740], [390, 844], [430, 932]]) {
  test(`mobile My Approach holds the cubes in view through all four stages at ${width}x${height}`, async ({ page }) => {
    await open(page, width, height);
    const samples: Snapshot[] = [];
    for (let p = 0; p <= 1.0001; p += .05) samples.push(await at(page, p));
    expect(samples[0].position).toBe('sticky');
    const stuck = samples.filter(s => Math.abs(s.artTop - 70) < 1.5);
    const inView = (s: Snapshot) => s.artTop >= -1 && s.artBottom <= height + 1;
    // Every assembly stage plays out with the complete illustration in view; Understand as the band arrives,
    // Design and Engineer while it is held, and Measure completes while it is still held.
    expect(stuck.length).toBeGreaterThanOrEqual(5);
    expect(samples.some(s => inView(s) && s.stage <= .3)).toBe(true);
    // Stage only increases with scroll, so holding the band for every sample from just after Understand until
    // Measure completes means Design and Engineer are also seen with the illustration held in view.
    const firstAfterUnderstand = samples.findIndex(s => s.stage > .3), firstMeasured = samples.findIndex(s => s.stage > 2.95);
    expect(firstAfterUnderstand).toBeGreaterThan(0);
    expect(firstMeasured).toBeGreaterThanOrEqual(firstAfterUnderstand);
    for (const s of samples.slice(firstAfterUnderstand, firstMeasured + 1)) expect(inView(s)).toBe(true);
    const measured = samples.find(s => s.stage > 2.95)!;
    expect(measured).toBeTruthy();
    expect(Math.abs(measured.artTop - 70)).toBeLessThan(1.5);
    expect(measured.artBottom).toBeLessThanOrEqual(height);
    // Each principle is below the band, in the readable area, when it becomes the active one. (Finished text later
    // scrolls beneath the opaque band, as under any sticky header.)
    let activations = 0;
    for (let i = 1; i < samples.length; i++) {
      if (Math.round(samples[i].stage) !== Math.round(samples[i - 1].stage) && samples[i].activeHeadingTop !== null && Math.abs(samples[i].artTop - 70) < 1.5) {
        activations++;
        expect(samples[i].activeHeadingTop!).toBeGreaterThanOrEqual(samples[i].artBottom - 2);
      }
    }
    expect(activations).toBeGreaterThanOrEqual(2);
    // The scene's model of the band matches the rendered SVG (same reference point offset throughout).
    const offsets = samples.map(s => s.svgCentre - s.modelled);
    expect(Math.max(...offsets) - Math.min(...offsets)).toBeLessThan(2);
    // After Measure, the band releases with the section and the closing section enters.
    const released = await at(page, 1.15);
    expect(released.artTop).toBeLessThan(60);
    expect(released.stage).toBeCloseTo(3, 1);
    expect(released.closingTop).toBeLessThan(height);
    // Reverse returns to the same states.
    for (const p of [.8, .5, .2]) {
      const back = await at(page, p), forward = samples[Math.round(p / .05)];
      expect(back.artTop).toBeCloseTo(forward.artTop, 0);
      expect(back.stage).toBeCloseTo(forward.stage, 1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('reduced motion keeps mobile My Approach in normal flow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 390, 844);
  const s = await at(page, .6);
  expect(s.position).toBe('relative');
  expect(Math.abs(s.svgCentre - s.modelled)).toBeLessThan(10);
});

test('desktop and tablet keep the released Phase 9.3 composition', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [768, 1024]]) {
    await open(page, width, height);
    await expect(page.locator('.about-approach-art')).toHaveCSS('position', 'relative');
  }
});
