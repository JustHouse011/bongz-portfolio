import { test, expect } from '@playwright/test';

const sizes = [[1920,1080],[1440,900],[1024,768],[768,1024],[390,844],[844,390]];

test('About Me route renders the complete cinematic page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/about', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1, name: 'I THINK. I DESIGN. I ENGINEER. I CREATE.' })).toBeVisible();
  await expect(page.locator('.about-portrait img')).toBeVisible();
  await expect.poll(() => page.locator('.about-portrait img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBeGreaterThan(500);
  await expect(page.getByText('MY PHILOSOPHY', { exact: true })).toBeVisible();
  await expect(page.getByText('CORE FOCUS', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'VIEW MY WORK' })).toBeVisible();
  const technologyNames = ['React','TypeScript','NestJS','Supabase','Figma','CorelDRAW','Adobe Creative Cloud','Node.js','Three.js','GitHub'];
  await expect.poll(() => page.locator('.about-tech-item span').allTextContents()).toEqual(technologyNames);
  await expect(page.locator('.about-tech-item img[src="/images/technology/coreldraw.svg"]')).toHaveCount(1);
  await expect(page.locator('.about-tech-item img[src="/images/technology/adobe-creative-cloud-white.png"]')).toHaveCount(1);
  await expect(page.locator('.about-tech-item img[src="/images/tools/react-white.png"]')).toHaveCount(1);
  await expect(page.locator('.about-closing-logo')).toBeVisible();
  await expect(page.locator('.about-atmosphere')).toHaveAttribute('data-ready', 'true');
  const iconMetrics = await page.locator('.about-tech-item img').evaluateAll(imgs => imgs.map(img => {
    const rect = img.getBoundingClientRect();
    const style = getComputedStyle(img);
    return { width: rect.width, height: rect.height, opacity: style.opacity, filter: style.filter };
  }));
  expect(iconMetrics).toHaveLength(10);
  expect(iconMetrics.every(icon => icon.width >= 44 && icon.width <= 49 && icon.height >= 44 && icon.height <= 49)).toBe(true);
  expect(iconMetrics.every(icon => icon.opacity === '1')).toBe(true);
  expect(iconMetrics.every(icon => icon.filter === 'none')).toBe(true);
  const adobeTile = page.locator('.about-tech-item').filter({ hasText: 'Adobe Creative Cloud' });
  await adobeTile.focus();
  await page.waitForTimeout(500);
  const adobeIcon = await adobeTile.locator('img').evaluate(img => {
    const style = getComputedStyle(img);
    return { filter: style.filter, transform: style.transform, opacity: style.opacity };
  });
  expect(adobeIcon.opacity).toBe('1');
  expect(adobeIcon.filter).not.toBe('none');
  expect(adobeIcon.filter).toContain('sepia');
  expect(adobeIcon.transform).not.toBe('none');
  await adobeTile.evaluate(el => (el as HTMLElement).blur());
  await page.waitForTimeout(600);
  const adobeRest = await adobeTile.locator('img').evaluate(img => ({ filter: getComputedStyle(img).filter, transform: getComputedStyle(img).transform }));
  expect(adobeRest.filter).toBe('none');
  await page.screenshot({ path: 'about-desktop-full.png', fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('About Me menu navigation and browser history return to the homepage', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('link', { name: 'About Me', exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { level: 1, name: 'I THINK. I DESIGN. I ENGINEER. I CREATE.' })).toBeVisible();
  await expect(page.locator('.header')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { level: 1, name: 'I THINK. I DESIGN. I ENGINEER. I CREATE.' })).toBeVisible();
});

test('About Me scroll reveals, counter and marquee remain bidirectional', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/about');
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.about-experience')!.getBoundingClientRect().top + scrollY));
  await page.waitForTimeout(1800);
  expect(await page.locator('[data-experience-counter]').textContent()).toMatch(/[0-9]+\+/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);
  await expect(page.locator('.about-hero-heading')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.about-technology')!.getBoundingClientRect().top + scrollY));
  await page.waitForTimeout(1200);
  await expect(page.locator('.about-tech-item')).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('About Me remains readable and overflow-free across responsive sizes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: 'I THINK. I DESIGN. I ENGINEER. I CREATE.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('.about-portrait img')).toBeVisible();
    await expect(page.locator('.about-closing-logo')).toBeVisible();
    if (width === 390) {
      const mobileIcons = await page.locator('.about-tech-item img').evaluateAll(imgs => imgs.map(img => {
        const rect = img.getBoundingClientRect();
        return { width: rect.width, height: rect.height, opacity: getComputedStyle(img).opacity };
      }));
      expect(mobileIcons).toHaveLength(10);
      expect(mobileIcons.every(icon => icon.width >= 44 && icon.width <= 49 && icon.height >= 44 && icon.height <= 49)).toBe(true);
      expect(mobileIcons.every(icon => icon.opacity === '1')).toBe(true);
      await page.screenshot({ path: 'about-mobile-hero.png', fullPage: false });
    }
  }
});

test('About Me WebGL fallback preserves the page', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type: string, ...args: unknown[]) {
      if (type.includes('webgl')) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1, name: 'I THINK. I DESIGN. I ENGINEER. I CREATE.' })).toBeVisible();
  await expect(page.locator('.about-atmosphere')).toHaveAttribute('data-fallback', 'static');
});
