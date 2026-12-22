import {test,expect,type Page} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {baseURL} from '../playwright.config';
const enl='#project-enl-mutual-bank',ezi='#project-ezitransact',crm='#project-qalo-enl-crm',apri='#project-apricity-hr';
async function settle(page:Page,y:number){await page.evaluate(y=>window.scrollTo(0,y),y);await page.waitForTimeout(1000)}
async function geometry(page:Page){return page.evaluate(()=>{
  const result=[...document.querySelectorAll<HTMLElement>('.fullscreen-project')].map(section=>{
    const rect=section.getBoundingClientRect(),image=section.querySelector('img')!.getBoundingClientRect();
    const top=Math.max(0,rect.top),bottom=Math.min(innerHeight,rect.bottom);
    return{id:section.id,top:rect.top,height:rect.height,y:new DOMMatrixReadOnly(getComputedStyle(section.querySelector('[data-parallax-background]')!).transform).m42,
      headingY:new DOMMatrixReadOnly(getComputedStyle(section.querySelector('.heading-line-content')!).transform).m42,
      opacity:Number(getComputedStyle(section.querySelector('[data-support-exit]')!).opacity),
      covered:bottom<=top||image.top<=top+.5&&image.bottom>=bottom-.5&&image.left<=.5&&image.right>=innerWidth-.5};
  });return result;
})}
test('eZiTransact adds a reversible third scene with safe coverage and working navigation',async({page})=>{
  test.setTimeout(60000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
  await page.setViewportSize({width:1440,height:900});await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(5);
  await page.locator('#home').getByRole('link',{name:'Explore featured projects'}).click();
  await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(900);await page.waitForTimeout(1000);
  const before=await geometry(page);
  await page.locator(enl).getByRole('link',{name:'Scroll to eZiTransact'}).click();
  await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(1800);await page.waitForTimeout(1000);
  await expect(page.locator(`${ezi} h2`)).toBeFocused();
  const after=await geometry(page);
  expect(after[0].y-before[0].y).toBeGreaterThan(60);
  expect(after[0].headingY).toBeGreaterThan(15);expect(after[0].opacity).toBeLessThan(.05);
  expect(after[1].y-before[1].y).toBeGreaterThan(60);
  expect(after[1].opacity).toBeCloseTo(1,1);
  const heading=page.locator(`${ezi} h2`);
  expect(await heading.evaluate(el=>getComputedStyle(el).fontWeight)).toBe('900');
  expect(await heading.evaluate(el=>getComputedStyle(el).fontFamily)).toContain('Inter');
  expect(await page.locator(`${ezi} img`).evaluate((el:HTMLImageElement)=>el.currentSrc)).toContain('/images/hero/ezitransact-');
  await expect(page.locator(`${ezi} .scroll-indicator`)).toHaveCount(1);
  await page.locator(ezi).getByRole('link',{name:'Scroll to eNL × Qalo CRM'}).click();
  await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(2700);await page.waitForTimeout(1000);
  await expect(page.locator(`${crm} h2`)).toBeFocused();
  const crmState=await geometry(page);
  expect(crmState[1].opacity).toBeLessThan(.05);
  expect(crmState[2].opacity).toBeCloseTo(1,1);
  await expect(page.locator(`${crm} .scroll-indicator`)).toHaveCount(1);
  await expect(page.locator(ezi).getByRole('link',{name:'VIEW CASE STUDY'})).toHaveAttribute('href','/work/ezitransact');
  // Development builds open the CRM study (Phase 13.6); production keeps Coming Soon, checked by scripts/phase136/check-build.mjs.
  await expect(page.locator(crm).getByRole('link',{name:'VIEW CASE STUDY'})).toHaveAttribute('href','/work/enl-qalo-crm');
  await expect(page.locator(crm).getByText('Enterprise CRM / UX/UI / Frontend Engineering')).toBeVisible();
  expect(await page.locator(`${crm} img`).evaluate((el:HTMLImageElement)=>el.currentSrc)).toContain('/images/hero/crm-');
  // (The Coming Soon keyboard check is made on Apricity HR in projects.spec.ts.)
  await page.screenshot({path:'qalo-enl-crm-desktop-preview.png'});
  await expect(page.locator(`${crm} .heading-anchor`)).toHaveAttribute('data-entrance-complete','true');
  expect(await page.locator(`${crm} h2`).evaluate(el=>getComputedStyle(el).fontWeight)).toBe('900');
  expect(await page.locator(`${crm} h2`).evaluate(el=>getComputedStyle(el).fontFamily)).toContain('Inter');
  await expect(page.locator(`${crm} h2`)).toHaveAccessibleName('eNL × Qalo CRM.');
  await page.locator(crm).getByRole('link',{name:'Scroll to Apricity HR'}).click();
  await page.waitForTimeout(3000);
  await expect(page.locator(`${apri} h2`)).toBeFocused();
  await page.evaluate(()=>window.scrollTo(0,document.querySelector('#project-apricity-hr')!.getBoundingClientRect().top+scrollY));
  await page.waitForTimeout(1500);
  await expect.poll(()=>page.locator(`${apri}`).evaluate(el=>Math.round(el.getBoundingClientRect().top)),{timeout:5000}).toBe(0);
  await expect(page.locator(`${apri} h2`)).toBeFocused();
  await expect(page.locator(`${apri} .scroll-indicator`)).toHaveCount(0);
  await expect(page.locator(apri).getByRole('button',{name:'VIEW CASE STUDY'})).toHaveAttribute('aria-disabled','true');
  await expect(page.locator(apri).getByText('Enterprise HR Management / UX/UI / Frontend Engineering')).toBeVisible();
  expect(await page.locator(`${apri} img`).evaluate((el:HTMLImageElement)=>el.currentSrc)).toContain('/images/hero/apricity-');
  await expect(page.locator(`${apri} h2`)).toHaveAccessibleName('Apricity HR.');
  await page.screenshot({path:'apricity-hr-desktop-preview.png'});
  await page.getByRole('button',{name:'Menu',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');
  for(const y of [3375,3150,2925,2700,2925,3150,3375,3600,2700,1800,900]){
    await settle(page,y);expect((await geometry(page)).every(s=>s.covered)).toBe(true);
    if(y===2250)await page.screenshot({path:'qalo-enl-crm-transition-preview.png'});
  }
  const restored=(await geometry(page))[0];expect(restored.y).toBeCloseTo(before[0].y,0);expect(restored.opacity).toBeCloseTo(1,1);
  await writeFile('ezitransact-parallax-verification.json',JSON.stringify({before,after,restored},null,2));
  // Fast reverse must also retain coverage while scrub catches up.
  await settle(page,3600);await page.evaluate(()=>window.scrollTo(0,0));
  for(let i=0;i<8;i++){expect((await geometry(page)).every(s=>s.covered)).toBe(true);await page.waitForTimeout(60)}
  expect(errors).toEqual([]);
});

test('mobile eZiTransact retains independent scroll movement with a touch pointer',async({browser})=>{
  const context=await browser.newContext({baseURL,viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');
  await settle(page,844);
  await page.getByRole('link',{name:'Scroll to eZiTransact',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(1688);await page.waitForTimeout(1000);
  await settle(page,1688);
  await page.getByRole('link',{name:'Scroll to eNL × Qalo CRM',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(2532);await page.waitForTimeout(1000);
  await settle(page,2532);const crmBefore=(await geometry(page))[3];
  await page.getByRole('link',{name:'Scroll to Apricity HR',exact:true}).click();
  await page.waitForTimeout(3000);
  await expect(page.locator(`${apri} h2`)).toBeFocused();
  const after=(await geometry(page))[3];expect(after.y-crmBefore.y).toBeCloseTo(38,0);expect(after.covered).toBe(true);
  expect(await page.locator(`${ezi} [data-parallax-pointer]`).evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)).toBe(0);
  await page.screenshot({path:'qalo-enl-crm-mobile-preview.png'});await context.close();
});

test('eZiTransact stays fullscreen and readable on small screens without blank trailing space',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  for(const [width,height] of [[390,844],[360,800],[768,1024],[844,390]]){
    await page.setViewportSize({width,height});await settle(page,height*4);
    const state=(await geometry(page))[3];expect(state.top).toBeCloseTo(0,0);expect(state.height).toBe(height);expect(state.covered).toBe(true);
    const chars=await page.locator(`${apri} .character-slot`).evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect();return{left:b.left,right:b.right,top:b.top,bottom:b.bottom}}));
    expect(chars.every(b=>b.left>=0&&b.right<=width&&b.top>=0&&b.bottom<=height)).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&Math.abs(document.documentElement.scrollHeight-innerHeight*5)<2)).toBe(true);
    await expect(page.locator(apri).getByText('Enterprise HR Management / UX/UI / Frontend Engineering')).toBeInViewport();
    if(width===390)await page.screenshot({path:'ezitransact-mobile-preview.png'});
  }
});
