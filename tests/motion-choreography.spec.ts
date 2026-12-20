import { test, expect, type Page } from '@playwright/test';

type Sample = { scroll: number; anchors: Record<string, number>; travel: Record<string, number>; portrait: Projected; cube: Projected };
type Projected = { screen: { y: number }; visible: boolean; opacity: number; internalProgress: number; sectionRect: { y: number; height: number } };

async function open(page: Page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.addInitScript(() => sessionStorage.setItem('bongani-intro-seen', '1'));
  await page.goto('/about?scrollDebug=1&markers=0');
  await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine', 'webgl', { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
}
const sample = (page: Page) => page.evaluate(() => (document.querySelector('.about-animation-engine canvas') as HTMLCanvasElement & { __spatialAudit: { sample(): unknown } }).__spatialAudit.sample() as Sample);

/** Scroll so the journey of `name` is at progress p (0: entering below the viewport, 1: gone above it). */
async function seekJourney(page: Page, name: 'portrait' | 'cube', p: number) {
  await page.evaluate(({ name, p }) => {
    const H = innerHeight;
    const el = document.querySelector<HTMLElement>(name === 'portrait' ? '.about-nerd-visual' : '.about-approach-grid')!;
    const top = el.getBoundingClientRect().top + scrollY, h = el.offsetHeight;
    scrollTo(0, top + h / 2 - (H + h / 2 - p * (H + h)));
  }, { name, p });
  await page.waitForTimeout(650);
  return sample(page);
}

for (const name of ['portrait', 'cube'] as const) {
  test(`${name} physically travels through the viewport as one object, forwards and in reverse`, async ({ page }) => {
    await open(page);
    const forward: { y: number; slot: number; build: number }[] = [];
    for (const p of [0, .25, .5, .75, 1]) {
      const s = await seekJourney(page, name, p), o = s[name];
      const slot = s.anchors[name] - s.scroll;
      // Rendered origin = page anchor + shared travel offset, measured through the real world matrix and camera.
      expect(Math.abs(o.screen.y - (slot + s.travel[name]))).toBeLessThanOrEqual(1);
      forward.push({ y: o.screen.y, slot, build: o.internalProgress });
    }
    // Enters from below the viewport and leaves above it, rising monotonically.
    expect(forward[0].y).toBeGreaterThan(900);
    expect(forward[4].y).toBeLessThan(0);
    for (let i = 1; i < 5; i++) expect(forward[i].y).toBeLessThan(forward[i - 1].y - 80);
    // Not page-anchored: its screen journey differs from its layout slot by over 100px while visible.
    expect(Math.max(Math.abs(forward[1].y - forward[1].slot), Math.abs(forward[3].y - forward[3].slot))).toBeGreaterThan(100);
    // Reverse replays the same path.
    for (const [i, p] of [[3, .75], [2, .5], [1, .25], [0, 0]] as const) {
      const s = await seekJourney(page, name, p);
      expect(s[name].screen.y).toBeCloseTo(forward[i].y, 0);
    }
  });
}

test('the outer spatial movement is independent of internal drawing and assembly', async ({ page }) => {
  await open(page);
  // Portrait: fully drawn at the centre and still moving between 50% and 62.5%.
  const a = await seekJourney(page, 'portrait', .5), b = await seekJourney(page, 'portrait', .625);
  expect(a.portrait.internalProgress).toBeCloseTo(1, 1);
  expect(b.portrait.internalProgress).toBeCloseTo(1, 1);
  expect(a.portrait.screen.y - b.portrait.screen.y).toBeGreaterThan(150);
  // Cubes: after the final assembly stage the complete structure keeps travelling upwards.
  const c = await seekJourney(page, 'cube', .7), d = await seekJourney(page, 'cube', .8);
  expect(c.cube.internalProgress).toBeCloseTo(3, 1);
  expect(d.cube.internalProgress).toBeCloseTo(3, 1);
  expect(c.cube.screen.y - d.cube.screen.y).toBeGreaterThan(60);
});

test('rapid direction changes settle on the deterministic path', async ({ page }) => {
  await open(page);
  const target = await seekJourney(page, 'portrait', .4);
  await page.mouse.move(700, 450);
  for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, i % 2 ? -260 : 260); await page.waitForTimeout(60); }
  const settled = await seekJourney(page, 'portrait', .4);
  // Smooth scrolling may settle a pixel or so from the exact target; at whatever scroll it settles,
  // the rendered position must equal the intended path, and it must be back at the target composition.
  expect(Math.abs(settled.portrait.screen.y - (settled.anchors.portrait - settled.scroll + settled.travel.portrait))).toBeLessThanOrEqual(1);
  expect(Math.abs(settled.portrait.screen.y - target.portrait.screen.y)).toBeLessThan(5);
});

test('Technology & Tools enter, rest and exit with reversible staggered motion', async ({ page }) => {
  await open(page);
  const state = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.about-tech-item')].map(el => {
    const style = getComputedStyle(el), m = new DOMMatrix(style.transform);
    return { opacity: Number(style.opacity), y: m.m42, scale: m.a };
  }));
  const seekGrid = async (viewportFraction: number) => {
    await page.evaluate(f => { const g = document.querySelector<HTMLElement>('.about-tech-grid')!; scrollTo(0, g.getBoundingClientRect().top + scrollY - innerHeight * f); }, viewportFraction);
    await page.waitForTimeout(900);
    return state();
  };
  const entering = await seekGrid(.8);
  expect(entering[0].opacity).toBeGreaterThan(entering.at(-1)!.opacity);
  expect(entering.at(-1)!.y).toBeGreaterThan(5);
  expect(entering.at(-1)!.scale).toBeLessThan(1);
  for (const item of entering) expect(item.scale).toBeGreaterThanOrEqual(.959);
  const resting = await seekGrid(.3);
  for (const item of resting) { expect(item.opacity).toBeCloseTo(1, 2); expect(Math.abs(item.y)).toBeLessThan(.5); }
  // Related-tools highlight still works at rest.
  await page.locator('.about-tech-item').first().hover();
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.about-tech-item')].filter(el => Number(getComputedStyle(el).opacity) < .5).length)).toBeGreaterThan(0);
  await page.mouse.move(5, 5);
  const exiting = await seekGrid(-.25);
  expect(exiting.some(item => item.opacity < .9 && item.y < -1)).toBe(true);
  const back = await seekGrid(.3);
  for (const item of back) expect(item.opacity).toBeCloseTo(1, 2);
  const again = await seekGrid(.8);
  expect(again.at(-1)!.opacity).toBeCloseTo(entering.at(-1)!.opacity, 1);
});

test('reduced motion keeps the approved static composition', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  const s = await seekJourney(page, 'portrait', .25);
  expect(s.travel.portrait).toBe(0);
  expect(s.travel.cube).toBe(0);
  const tiles = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.about-tech-item')].map(el => Number(getComputedStyle(el).opacity)));
  for (const opacity of tiles) expect(opacity).toBe(1);
});

test('mobile keeps the travel compact, readable and overflow-free', async ({ page }) => {
  await open(page, 390, 844);
  const a = await seekJourney(page, 'portrait', .25), b = await seekJourney(page, 'portrait', .5);
  expect(Math.abs(a.travel.portrait)).toBeLessThanOrEqual(844 * .08 + 1);
  expect(b.portrait.screen.y).toBeLessThan(a.portrait.screen.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
