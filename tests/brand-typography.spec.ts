import { test, expect, type Page } from '@playwright/test';

const slogan = ['Designer by instinct.', 'Engineer by discipline.', 'Nerd by nature.'];

async function open(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('bongani-intro-seen', '1'));
  await page.goto('/');
}

/** Width of every rendered space glyph, in em of its own font size. */
const spaceWidths = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]
  .filter(element => element.textContent === ' ')
  .map(element => element.getBoundingClientRect().width / parseFloat(getComputedStyle(element).fontSize));

test('menu keeps the visible space in About Me before, during and after its animation', async ({ page }) => {
  for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(size);
    await open(page);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const link = page.getByRole('link', { name: 'About Me', exact: true });
    await expect(link).toHaveCount(1);
    const selector = '.menu-row a[aria-label="About Me"] .menu-character';
    const during = await page.evaluate(spaceWidths, selector);
    expect(during).toHaveLength(1);
    expect(during[0]).toBeGreaterThan(.1);
    await expect(page.locator('.menu-overlay')).toHaveAttribute('data-motion', 'open', { timeout: 5000 });
    const visible = await link.evaluate(element => element.textContent?.replace(/ /g, ' '));
    expect(visible).toBe('About Me');
    if (size.width > 600) await link.hover();
    const after = await page.evaluate(spaceWidths, selector);
    expect(after[0]).toBeGreaterThan(.1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

for (const size of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
  test(`the transition presents the exact brand slogan without clipping, overflow or lost spaces at ${size.width}px`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await page.getByRole('link', { name: 'About Me', exact: true }).click();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.engine-slogan')!).opacity === '1');
    const result = await page.evaluate(() => {
      const lines = [...document.querySelectorAll<HTMLElement>('.engine-slogan-line')];
      return {
        text: lines.map(line => line.textContent?.replace(/ /g, ' ')),
        overflow: lines.some(line => { const box = line.getBoundingClientRect(); return box.left < 0 || box.right > innerWidth + 1; }),
        rowsPerSentence: lines.map(line => new Set([...line.querySelectorAll('.engine-slogan-mask')].map(mask => Math.round(mask.getBoundingClientRect().top))).size),
        thirdColor: getComputedStyle(document.querySelector('.engine-slogan-line-3')!).color,
        firstColor: getComputedStyle(document.querySelector('.engine-slogan-line-1')!).color,
        weight: getComputedStyle(document.querySelector('.engine-slogan-lines')!).fontWeight,
      };
    });
    expect(result.text).toEqual(slogan);
    expect(result.overflow).toBe(false);
    expect(result.rowsPerSentence).toEqual(size.width <= 600 ? [2, 2, 2] : [1, 1, 1]);
    expect(result.firstColor).toBe('rgb(237, 234, 228)');
    expect(result.thirdColor).toBe('rgb(255, 185, 18)');
    expect(result.weight).toBe('900');
    const spaces = await page.evaluate(spaceWidths, '.engine-slogan-char');
    expect(spaces).toHaveLength(6);
    for (const width of spaces) expect(width).toBeGreaterThan(.1);
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active', 'false', { timeout: 9000 });
  });
}

test('split headings expose complete accessible names', async ({ page }) => {
  await open(page);
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 2, name: 'Solve the problem. Not just the interface.' })).toHaveCount(1);
  await expect(page.locator('.creative-engine-transition')).toHaveAttribute('aria-hidden', 'true');
});
