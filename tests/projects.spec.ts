import {test,expect} from '@playwright/test';
const project='#project-enl-mutual-bank';
const sizes=[[1920,1080],[1440,900],[1280,720],[1024,768],[768,1024],[390,844],[360,800],[844,390],[800,360]];
test('five fullscreen sections, correct source image, semantic type and safe CTA at every size',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height});await page.goto('/');
    await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
    await expect(page.getByRole('heading',{level:2,name:'eNL MUTUAL BANK.'})).toHaveCount(1);
    const geometry=await page.locator(project).evaluate(section=>({top:section.getBoundingClientRect().top+scrollY,height:section.getBoundingClientRect().height}));
    expect(geometry.top).toBeCloseTo(height,0);expect(geometry.height).toBeGreaterThanOrEqual(height);
    await page.getByRole('link',{name:'Explore featured projects'}).click();
    await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(height);
    await expect(page.locator('#project-enl-mutual-bank').getByRole('heading',{level:2})).toBeFocused();
    const heading=await page.locator(`${project} h2`).evaluate(el=>({weight:getComputedStyle(el).fontWeight,characters:[...el.querySelectorAll('.character-slot')].map(char=>{const b=char.getBoundingClientRect();return{x:b.x,right:b.right,top:b.top,bottom:b.bottom}})}));
    expect(heading.weight).toBe('900');expect(heading.characters.every(b=>b.x>=0&&b.right<=width&&b.top>=0&&b.bottom<=height),`${width}x${height}`).toBe(true);
    const image=page.locator(`${project} img`);await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0&&/\/images\/hero\/enl-mutual-bank-\d+\.webp$/.test(el.currentSrc))).toBe(true);
    expect(await image.getAttribute('src')).toBe('/images/hero/eNL Mutual Bank.png');
    await expect(page.locator(project).getByRole('link',{name:'VIEW CASE STUDY'})).toHaveAttribute('href','/work/enl-mutual-bank');
    await expect(page.locator('#project-ezitransact').getByRole('link',{name:'VIEW CASE STUDY'})).toHaveAttribute('href','/work/ezitransact');await expect(page.locator('#project-ezitransact').getByText('Coming soon')).toHaveCount(0);
    // The CRM study opens in development builds only (Phase 13.6); scripts/phase136/check-build.mjs proves production keeps Coming Soon.
    await expect(page.locator('#project-qalo-enl-crm').getByRole('link',{name:'VIEW CASE STUDY'})).toHaveAttribute('href','/work/enl-qalo-crm');
    // Projects without a case study keep the approved Coming Soon state.
    const waiting='#project-apricity-hr',cta=page.locator(waiting).getByRole('button',{name:'VIEW CASE STUDY'});await expect(cta).toHaveAttribute('aria-disabled','true');
    await cta.focus();await page.keyboard.press('Enter');expect(new URL(page.url()).pathname).toBe('/');
    await expect(page.locator(waiting).getByText('Coming soon',{exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Menu',exact:true})).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
test('scroll parallax, project entrance, character interaction and menu pause',async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
  await page.setViewportSize({width:1440,height:900});await page.goto('/');
  const background=page.locator(`${project} .project-background-scroll`);
  const before=await background.evaluate(el=>getComputedStyle(el).transform);
  await page.getByRole('link',{name:'Explore featured projects'}).click();
  await expect.poll(()=>page.evaluate(()=>Math.round(scrollY)),{timeout:7000}).toBe(900);
  await expect(page.locator(`${project} .heading-anchor`)).toHaveAttribute('data-entrance-complete','true');
  await expect.poll(()=>background.evaluate(el=>getComputedStyle(el).transform)).not.toBe(before);
  await expect.poll(()=>page.locator(`${project} .project-metadata`).evaluate(el=>getComputedStyle(el).opacity)).toBe('1');
  expect(Number(await page.locator('#home .character-editorial').first().evaluate(el=>getComputedStyle(el).opacity))).toBeLessThan(.1);
  const coverage=await page.locator(`${project} .project-background img`).evaluate(el=>{const b=el.getBoundingClientRect();return{top:b.top,bottom:b.bottom,left:b.left,right:b.right}});
  expect(coverage.top).toBeLessThanOrEqual(0);expect(coverage.bottom).toBeGreaterThanOrEqual(900);expect(coverage.left).toBeLessThanOrEqual(0);expect(coverage.right).toBeGreaterThanOrEqual(1440);
  const slot=page.locator(`${project} .character-slot`).first(),box=(await slot.boundingBox())!;
  await page.mouse.move(box.x+box.width/2-10,box.y+box.height/2+12);
  await expect.poll(()=>page.locator(`${project} .interactive-character`).first().evaluate(el=>parseFloat(getComputedStyle(el).getPropertyValue('--character-weight')))).toBeLessThan(899);
  await expect.poll(()=>page.locator(`${project} .project-background-pointer`).evaluate(el=>getComputedStyle(el).transform)).not.toBe('none');
  await page.getByRole('button',{name:'Menu',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator(project)).toHaveAttribute('inert','');
  await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Menu',exact:true})).toBeFocused();
  expect(new URL(page.url()).pathname).toBe('/');expect(errors).toEqual([]);
});
test('the cinematic introduction completes before scrolling into the project',async({page})=>{
  await page.goto('/');await expect(page.locator('.intro')).toHaveCount(0,{timeout:20000});
  await page.getByRole('link',{name:'Explore featured projects'}).click();
  await expect(page.locator('#project-enl-mutual-bank').getByRole('heading',{level:2})).toBeInViewport();
  await expect(page.locator('.intro')).toHaveCount(0);
  await page.getByRole('button',{name:'Menu',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveAttribute('data-motion','open');
  await page.getByRole('link',{name:'Home',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(0);
});




