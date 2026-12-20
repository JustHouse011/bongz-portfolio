import {test,expect} from '@playwright/test';
const paragraphs=[
 'I am a Senior Product Designer and Frontend Engineer with over 17 years of experience delivering scalable, human-centred digital products across banking, fintech, enterprise platforms and e-commerce.',
 'Operating at the intersection of design and engineering, I lead end-to-end product experiences — from UX strategy, design systems and interaction architecture to production-ready frontend implementation.',
 'I specialise in transforming complex business challenges into intuitive, accessible and high-performing digital experiences that deliver meaningful business value.',
];
test('approved introduction is exact and existing narrative and approved portrait remain',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/about');await expect(page.getByRole('heading',{name:'Beyond Design. Beyond Code.',exact:true})).toHaveCount(1);expect(await page.locator('.about-bio>p:not(.about-section-label)').allTextContents()).toEqual(paragraphs);
 await expect(page.locator('.about-nerd')).toHaveCount(1);await expect(page.locator('.about-closing h2')).toHaveAccessibleName('Designer by instinct. Engineer by discipline. Nerd by nature.');await expect(page.getByRole('link',{name:'VIEW MY WORK'})).toHaveCount(1);await expect(page.locator('[id="approach"]')).toHaveCount(1);
});
test('two-line heading fits without overlapping the preserved desktop tools grid',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/about');await page.evaluate(()=>document.fonts.ready);
 for(const [width,height]of [[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[360,800]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(100);const result=await page.evaluate(()=>{const lines=[...document.querySelectorAll('.about-bio h2>span')].map(e=>e.getBoundingClientRect()),tools=document.querySelector('.about-tooling')!.getBoundingClientRect(),grid=getComputedStyle(document.querySelector('.about-tech-grid')!);return{width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,lines:lines.map(b=>({x:b.x,right:b.right,y:b.y,bottom:b.bottom})),tools:{x:tools.x,y:tools.y},columns:grid.gridTemplateColumns.split(' ').length}});
  expect(result.overflow).toBe(false);expect(result.lines[1].y).toBeGreaterThan(result.lines[0].y);expect(result.lines.every(b=>b.x>=0&&b.right<=width)).toBe(true);if(width>1100)expect(result.columns).toBe(5);if(width>600)expect(result.lines[0].right).toBeLessThan(result.tools.x);
 }
});
test('static portrait is vector-only and is integrated after owner approval',async({page})=>{
 await page.goto('/images/about/bongz-line-portrait.svg');expect(await page.locator('path').count()).toBeGreaterThan(25);await expect(page.locator('image,foreignObject,filter')).toHaveCount(0);expect(await page.locator('path').evaluateAll(es=>es.every(e=>getComputedStyle(e).fill==='none'))).toBe(true);
 await page.goto('/about');await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine','webgl',{timeout:20000});await expect(page.locator('.about-page img[src*="bongz-line-portrait"]')).toHaveCount(1);await expect(page.locator('.about-nerd')).toHaveCount(1);
});
