import {test,expect,type Page} from '@playwright/test';
import {baseURL} from '../playwright.config';
const project='#project-enl-mutual-bank';
async function settle(page:Page,y:number){await page.evaluate(y=>window.scrollTo(0,y),y);await page.waitForTimeout(1000)}
async function geometry(page:Page){return page.evaluate(()=>{
  const number=(selector:string,property:string)=>{const el=document.querySelector(selector)!;return property==='opacity'?Number(getComputedStyle(el).opacity):new DOMMatrixReadOnly(getComputedStyle(el).transform).m42};
  const coverage=['#home','#project-enl-mutual-bank'].map(selector=>{
    const section=document.querySelector(selector)!,s=section.getBoundingClientRect(),img=section.querySelector('img')!.getBoundingClientRect();
    const top=Math.max(0,s.top),bottom=Math.min(innerHeight,s.bottom);
    return bottom<=top||img.top<=top+.5&&img.bottom>=bottom-.5&&img.left<=.5&&img.right>=innerWidth-.5;
  });
  return{hero:number('#home [data-parallax-background]','y'),project:number('#project-enl-mutual-bank [data-parallax-background]','y'),heroOpacity:number('#home .character-editorial','opacity'),projectOpacity:number('#project-enl-mutual-bank [data-heading-enter]','opacity'),characterOpacity:number('#project-enl-mutual-bank .heading-line-content','opacity'),coverage,scroll:scrollY};
})}

test('repeated bidirectional lifecycle restores positions and opacity with safe image coverage',async({page})=>{
  test.setTimeout(60000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.setViewportSize({width:1440,height:900});await page.goto('/');await page.waitForTimeout(2600);
  const snapshots=[];
  for(let cycle=0;cycle<2;cycle++){
    for(const y of [0,225,450,675,900,675,450,225,0]){await settle(page,y);const state=await geometry(page);expect(state.coverage.every(Boolean)).toBe(true);snapshots.push({cycle,y,...state})}
  }
  const at=(cycle:number,y:number)=>snapshots.find(s=>s.cycle===cycle&&s.y===y)!;
  expect(at(0,900).project-at(0,0).project).toBeGreaterThan(60);
  expect(at(0,900).hero-at(0,0).hero).toBeGreaterThan(60);
  for(const y of [0,225,450,675,900]){expect(at(1,y).project).toBeCloseTo(at(0,y).project,0);expect(at(1,y).heroOpacity).toBeCloseTo(at(0,y).heroOpacity,1)}
  expect(at(1,0).heroOpacity).toBe(1);expect(at(1,900).projectOpacity).toBe(1);expect(at(1,0).characterOpacity).toBe(0);
  await page.mouse.wheel(0,900);await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(900);await page.waitForTimeout(1000);expect((await geometry(page)).projectOpacity).toBe(1);
  await page.mouse.wheel(0,-1500);await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(0);await page.waitForTimeout(1000);expect((await geometry(page)).heroOpacity).toBe(1);
  expect(errors).toEqual([]);
});

test('circular navigation is centred, accessible, animated and functional',async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.setViewportSize({width:1440,height:900});await page.goto('/');
  const cue=page.getByRole('link',{name:'Explore featured projects'});await expect(cue).toBeVisible();await expect(cue.locator('textPath')).toContainText('FEATURED PROJECTS');
  const box=(await cue.boundingBox())!;expect(box.width).toBe(104);expect(box.x+box.width/2).toBeCloseTo(720,0);expect((await cue.locator('.scroll-indicator-ring').boundingBox())!.width).toBe(60);
  await expect(page.getByText('INDEPENDENT MIND.',{exact:true})).toHaveCount(0);await expect(page.getByText('LIMITLESS POSSIBILITIES.',{exact:true})).toHaveCount(0);
  expect(await cue.locator('.featured-orbit').evaluate(el=>getComputedStyle(el).animationName)).toBe('featured-orbit');expect(await cue.locator('.scroll-indicator-bounce').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
  await cue.focus();await page.keyboard.press('Enter');await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(900);
  await expect(page.locator('#project-enl-mutual-bank').getByRole('heading',{level:2})).toBeFocused();
  await expect(page.locator('#home .scroll-indicator-position')).toHaveAttribute('data-running','false');
});

test('mobile retains 60px scroll parallax while reduced motion remains static',async({browser})=>{
  const context=await browser.newContext({baseURL,viewport:{width:390,height:844},isMobile:true,hasTouch:true});const page=await context.newPage();
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');await page.waitForTimeout(2600);
  await settle(page,0);const first=await geometry(page);await settle(page,844);const last=await geometry(page);
  expect(last.project-first.project).toBeCloseTo(38,0);expect(last.coverage.every(Boolean)).toBe(true);
  await settle(page,0);expect((await page.getByRole('link',{name:'Explore featured projects'}).locator('.scroll-indicator-ring').boundingBox())!.width).toBe(46);
  await page.emulateMedia({reducedMotion:'reduce'});await settle(page,0);const still=await geometry(page);await settle(page,844);const stillEnd=await geometry(page);
  expect(still.project).toBe(stillEnd.project);expect(still.hero).toBe(stillEnd.hero);expect(stillEnd.projectOpacity).toBe(1);
  expect(await page.locator('#home .scroll-indicator-bounce').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');await context.close();
});

test('resize and refresh keep section-specific scroll ranges and pointer depth separate',async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.setViewportSize({width:1440,height:900});await page.goto('/');await settle(page,900);
  const before=await geometry(page);await page.mouse.move(1410,850);await page.waitForTimeout(750);
  const pointer=await page.locator(`${project} [data-parallax-pointer]`).evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el).transform).m41);
  expect(Math.abs(pointer)).toBeGreaterThan(8);expect(Math.abs(pointer)).toBeLessThanOrEqual(12);expect((await geometry(page)).project).toBeCloseTo(before.project,0);
  for(const [width,height] of [[1280,720],[768,1024],[1440,900]]){await page.setViewportSize({width,height});await settle(page,height);const state=await geometry(page);expect(state.project).toBeCloseTo(0,0);expect(state.projectOpacity).toBe(1);expect(state.coverage.every(Boolean)).toBe(true)}
  await page.reload();await settle(page,900);expect((await geometry(page)).projectOpacity).toBe(1);await settle(page,0);expect((await geometry(page)).heroOpacity).toBeGreaterThan(.9);
});

