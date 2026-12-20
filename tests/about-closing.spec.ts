import { test, expect, type Page } from '@playwright/test';

const slogan = 'Designer by instinct. Engineer by discipline. Nerd by nature.';
const sizes = [
  { width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 1280, height: 720 },
  { width: 768, height: 1024 }, { width: 390, height: 844 },
];

async function openClosing(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('bongani-intro-seen', '1'));
  await page.goto('/about');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1600);
}

/** Geometry of the closing statement, compared with an unsplit Inter Black copy. */
const inspect = () => {
  const heading = document.querySelector<HTMLElement>('.about-closing-statement')!;
  const fontSize = parseFloat(getComputedStyle(heading).fontSize);
  const canvas = document.createElement('canvas').getContext('2d')!;
  canvas.font = `900 ${fontSize}px "Inter Variable"`;
  const metrics = canvas.measureText('gp');
  const lineHeight = parseFloat(getComputedStyle(heading).lineHeight);
  const halfLeading = (lineHeight - (metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent)) / 2;
  const parts = [...heading.querySelectorAll<HTMLElement>('.about-closing-part')];
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:nowrap;font-weight:900;letter-spacing:0;font-kerning:normal';
  probe.style.fontSize = `${fontSize}px`;
  heading.append(probe);
  const widthError = parts.map(part => {
    probe.textContent = part.textContent!.replace(/ /g, ' ');
    return Math.abs(part.getBoundingClientRect().width - probe.getBoundingClientRect().width);
  });
  probe.remove();
  // Glyph boxes carry their natural advances: each must end where the next begins, never overlap it.
  const overlaps = parts.flatMap(part => {
    const boxes = [...part.querySelectorAll<HTMLElement>('.about-closing-char')].map(char => ({ left: char.offsetLeft, right: char.offsetLeft + char.getBoundingClientRect().width }));
    return boxes.slice(1).filter((box, index) => box.left < boxes[index].right - 1);
  }).length;
  const lines = [...heading.querySelectorAll<HTMLElement>('.about-closing-line')].map(line => {
    const masks = [...line.querySelectorAll<HTMLElement>('.about-closing-mask')].map(mask => mask.getBoundingClientRect());
    const sameRow = Math.abs(masks[0].top - masks[1].top) < 2;
    // The lead mask carries .08em of right padding; the word space follows the text, not the padding.
    return { sameRow, gap: sameRow ? (masks[1].left - (masks[0].right - fontSize * .08)) / fontSize : null };
  });
  const descenderClear = [...heading.querySelectorAll<HTMLElement>('.about-closing-mask')].every(mask => {
    const box = mask.getBoundingClientRect(), part = (mask.firstElementChild as HTMLElement).getBoundingClientRect();
    const baseline = part.top + halfLeading + metrics.fontBoundingBoxAscent;
    return baseline + metrics.actualBoundingBoxDescent <= box.bottom + .5 && part.top + halfLeading >= box.top - .5;
  });
  const rows = [...new Set([...heading.querySelectorAll<HTMLElement>('.about-closing-mask')].map(mask => Math.round(mask.getBoundingClientRect().top)))].sort((a, b) => a - b);
  const rowGap = Math.min(...rows.slice(1).map((top, index) => (top - rows[index]) / fontSize));
  const section = document.querySelector<HTMLElement>('.about-closing')!;
  const style = getComputedStyle(heading);
  return {
    name: heading.getAttribute('aria-label'),
    text: [...heading.querySelectorAll('.about-closing-line')].map(line => line.textContent!.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()),
    lead: getComputedStyle(heading.querySelector('.about-closing-mask:not(.about-closing-accent)')!).color,
    accent: getComputedStyle(heading.querySelector('.about-closing-accent')!).color,
    weight: style.fontWeight, letterSpacing: style.letterSpacing, lineHeight: lineHeight / fontSize, fontSize,
    widthError: Math.max(...widthError), overlaps, lines, descenderClear, rowGap,
    overflow: document.documentElement.scrollWidth > innerWidth || parts.some(part => part.getBoundingClientRect().right > innerWidth),
    sectionGrew: section.getBoundingClientRect().height > parseFloat(getComputedStyle(section).minHeight) + 1,
    hidden: [...heading.querySelectorAll<HTMLElement>('.about-closing-char')].filter(char => Number(getComputedStyle(char).opacity) < .99).length,
  };
};

for (const size of sizes) {
  test(`About closing slogan keeps natural spacing at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await openClosing(page);
    await expect(page.locator('.about-closing h2')).toHaveAccessibleName(slogan);
    const result = await page.evaluate(inspect);
    expect(result.text).toEqual(['Designer by instinct.', 'Engineer by discipline.', 'Nerd by nature.']);
    expect(result.lead).toBe('rgb(255, 255, 255)');
    expect(result.accent).toBe('rgb(255, 185, 18)');
    expect(result.weight).toBe('900');
    expect(parseFloat(result.letterSpacing) || 0).toBe(0);
    expect(result.lineHeight).toBeCloseTo(1.15, 2);
    expect(result.widthError).toBeLessThan(1);
    expect(result.overlaps).toBe(0);
    for (const line of result.lines) if (line.sameRow) expect(line.gap!).toBeGreaterThan(.15);
    if (size.width >= 1280) expect(result.lines.every(line => line.sameRow)).toBe(true);
    expect(result.descenderClear).toBe(true);
    expect(result.rowGap).toBeGreaterThanOrEqual(1.1);
    expect(result.overflow).toBe(false);
    expect(result.sectionGrew).toBe(false);
    expect(result.hidden).toBe(0);
  });
}

test('About closing reveal runs forward and in reverse with constant spacing', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openClosing(page);
  const end = await page.evaluate(() => scrollY);
  const before = await page.evaluate(() => document.querySelector<HTMLElement>('.about-closing')!.getBoundingClientRect().top + scrollY - innerHeight * 1.4);
  const widths = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.about-closing-part')].map(part => Math.round(part.getBoundingClientRect().width * 10) / 10));
  const hidden = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.about-closing-char')].filter(char => Number(getComputedStyle(char).opacity) < .99).length);
  const settled = await widths();
  expect(await hidden()).toBe(0);
  await page.evaluate(y => scrollTo(0, y), before); await page.waitForTimeout(1200);
  expect(await hidden()).toBeGreaterThan(40);
  expect(await widths()).toEqual(settled);
  for (let step = 1; step <= 6; step++) {
    await page.evaluate(y => scrollTo(0, y), before + (end - before) * step / 6); await page.waitForTimeout(450);
    expect(await widths()).toEqual(settled);
  }
  expect(await hidden()).toBe(0);
  await page.evaluate(y => scrollTo(0, y), before); await page.waitForTimeout(1200);
  expect(await hidden()).toBeGreaterThan(40);
});

test('About closing is static and complete with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await openClosing(page);
  const result = await page.evaluate(inspect);
  expect(result.hidden).toBe(0);
  expect(result.overflow).toBe(false);
});
