import { test, expect } from '@playwright/test';
import { baseURL } from '../playwright.config';

const sizes = [
  [1920, 1080], [1440, 900], [1280, 720], [1024, 768],
  [768, 1024], [390, 844], [360, 800], [844, 390], [800, 360],
];

test('variable font, semantic headline, viewport fit and bold menu', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const h1 = page.getByRole('heading', { level: 1, name: 'Bongani Nombamba.' });
    await expect(h1).toHaveCount(1);
    const result = await h1.evaluate(el => {
      const style = getComputedStyle(el), box = el.getBoundingClientRect();
      const chars = Array.from(el.querySelectorAll('.character-slot')).map(char => char.getBoundingClientRect());
      const fontLoaded = [...document.fonts].some(font => font.family.includes('Inter Variable') && font.status === 'loaded' && font.weight === '100 900');
      return { font: style.fontFamily, weight: style.fontWeight, fontLoaded, inside: chars.every(c => c.left >= 0 && c.right <= innerWidth && c.top >= 0 && c.bottom <= innerHeight), box: { bottom: box.bottom }, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    expect(result.font).toContain('Inter Variable');
    expect(result.weight).toBe('900');
    expect(result.fontLoaded).toBe(true);
    expect(result.inside, `${width}x${height} headline fits`).toBe(true);
    expect(result.overflow).toBe(false);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const home = page.getByRole('link', { name: 'Home', exact: true });
    expect(await home.evaluate(el => getComputedStyle(el).fontWeight)).toBe('900');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const lastItem = page.getByText('Selected Work', { exact: true });
    const box = await lastItem.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
  }
});

test('proximity, magnetic movement, stable widths, reset and menu coordination', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => sessionStorage.setItem('bongani-intro-seen', '1'));
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('#home .heading-anchor')).toHaveAttribute('data-entrance-complete', 'true');
  const glyph = page.locator('.interactive-character').first();
  const slot = page.locator('.character-slot').first();
  const box = (await slot.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2 - 12, box.y + box.height / 2 + 12);
  await expect.poll(async () => glyph.evaluate(el => getComputedStyle(el).transform)).not.toBe('matrix(1, 0, 0, 1, 0, 0)');
  await expect.poll(async () => glyph.evaluate(el => parseFloat(getComputedStyle(el).getPropertyValue('--character-weight')))).toBeLessThan(899);
  await expect.poll(async () => page.locator('#home .heading-magnetic').evaluate(el => getComputedStyle(el).transform)).not.toBe('none');
  expect((await slot.boundingBox())!.width).toBeCloseTo(box.width, 1);
  await page.mouse.move(1435, 10);
  await expect.poll(async () => glyph.evaluate(el => parseFloat(getComputedStyle(el).getPropertyValue('--character-weight')))).toBeCloseTo(900, 0);
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await page.locator('.hero').getAttribute('inert')).not.toBeNull();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('link', { name: 'Expertise', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
  }
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.move(-1, -1);
  await expect.poll(async () => glyph.evaluate(el => parseFloat(getComputedStyle(el).getPropertyValue('--character-weight')))).toBeCloseTo(900, 0);
  expect(errors).toEqual([]);
});

test('reduced motion and touch keep the typography static', async ({ browser }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.addInitScript(() => sessionStorage.setItem('bongani-intro-seen', '1'));
  await page.goto('/');
  await expect(page.locator('#home .heading-anchor')).toHaveAttribute('data-entrance-complete', 'true');
  await page.locator('h1').tap();
  expect(await page.locator('#home .heading-magnetic').evaluate(el => getComputedStyle(el).transform)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(100, 550);
  expect(await page.locator('.interactive-character').first().evaluate(el => getComputedStyle(el).transform)).toBe('none');
  await context.close();
});

test('resizing the same page refreshes reserved character widths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[390, 844], [360, 800], [844, 390], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.locator('h1').evaluate(el => {
      const chars = Array.from(el.querySelectorAll('.character-slot'));
      return chars.every(char => {
        const box = char.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
      });
    })).toBe(true);
    const widths = await page.locator('.character-slot').first().evaluate(el => ({
      slot: el.getBoundingClientRect().width,
      glyph: el.querySelector('.interactive-character')!.getBoundingClientRect().width,
    }));
    expect(widths.slot).toBeCloseTo(widths.glyph, 0);
  }
});

test('the same hero remains readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Bongani');
  await expect(page.locator('.static-photo')).toBeVisible();
  await context.close();
});



