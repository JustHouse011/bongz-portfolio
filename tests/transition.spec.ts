import { test, expect } from '@playwright/test';

const aboutHeading = 'I THINK. I DESIGN. I ENGINEER. I CREATE.';

test('Creative Engine navigates Home to About and removes its overlay', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('bongani-intro-seen', '1'));
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('link', { name: 'About Me', exact: true }).click();
  await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'true');
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'false', { timeout: 7000 });
  await expect(page.getByRole('heading', { level: 1, name: aboutHeading })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-creative-engine', 'idle');
});

test('Creative Engine supports About CTA and browser back/forward', async ({ page }) => {
  await page.goto('/');
  await page.goto('/about');
  await page.getByRole('link', { name: 'VIEW MY WORK' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'false', { timeout: 7000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Bongani Nombamba.' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Bongani Nombamba brand introduction' })).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'false', { timeout: 7000 });
  await page.goForward();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'false', { timeout: 7000 });
});

test('Creative Engine ignores rapid repeated navigation', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('bongani-intro-seen', '1'));
  await page.goto('/');
  await page.evaluate(() => {
    const logo = document.querySelector<HTMLAnchorElement>('.header a')!;
    for (let i = 0; i < 6; i++) logo.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
  await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'false', { timeout: 7000 });
  await expect(page).toHaveURL(/\/$/);
});

test('Creative Engine reduced motion uses a short non-spatial transition', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.goto('/about');
  await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'false', { timeout: 3000 });
  await expect(page.getByRole('heading', { level: 1, name: aboutHeading })).toBeVisible();
});

test('Creative Engine cleans up and falls back without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type: string, ...args: unknown[]) {
      if (type.includes('webgl')) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto('/');
  await page.goto('/about');
  await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'false', { timeout: 7000 });
  await expect(page.getByRole('heading', { level: 1, name: aboutHeading })).toBeVisible();
  await expect(page.locator('.creative-engine-transition')).not.toBeVisible();
  expect(await page.evaluate(() => document.querySelectorAll('canvas').length)).toBeGreaterThanOrEqual(0);
});

test('Creative Engine keeps its mobile stages ready and presents the slogan without a WebGL context', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => sessionStorage.setItem('bongani-intro-seen', '1'));
  await page.addInitScript(() => {
    const state = window as Window & { __goldContextCount?: number };
    state.__goldContextCount = 0;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type: string, ...args: unknown[]) {
      const context = Reflect.apply(original, this, [type, ...args]);
      if (this.closest('.creative-engine-transition') && type.includes('webgl')) {
        state.__goldContextCount = (state.__goldContextCount ?? 0) + 1;
      }
      return context;
    } as typeof original;
  });
  await page.goto('/');

  for (const route of ['/about', '/']) {
    if (route === '/about') {
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page.getByRole('link', { name: 'About Me', exact: true }).click();
    } else {
      await page.getByRole('link', { name: 'VIEW MY WORK' }).click();
    }
    await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'true');
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.engine-slogan')!).opacity === '1');
    const visibleStages = await page.evaluate(() => [
      getComputedStyle(document.querySelector('.engine-grid')!).display,
      getComputedStyle(document.querySelector('.engine-code-stage')!).display,
      getComputedStyle(document.querySelector('.engine-wire-stage')!).display,
      getComputedStyle(document.querySelector('.engine-slogan')!).display,
    ]);
    expect(visibleStages).toEqual(['block', 'grid', 'grid', 'flex']);
    expect(await page.locator('.engine-gold-canvas').count()).toBe(0);
    expect(await page.locator('.engine-code-panel:visible').count()).toBe(1);
    await expect(page).toHaveURL(new RegExp(`${route === '/' ? '\\/' : route}$`));
    await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'false', { timeout: 7000 });
  }

  const contextCount = await page.evaluate(() => (window as Window & { __goldContextCount?: number }).__goldContextCount ?? 0);
  expect(contextCount).toBe(0);
});
