import {test,expect,type Page} from '@playwright/test';
async function open(page:Page,reduced=false){await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));if(reduced)await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await expect(page.locator('#home')).toHaveAttribute('data-entrance-mode','returning');await page.waitForTimeout(1500)}
test('About Me uses the actual View My Work styling and existing transition navigation',async({page})=>{
 await open(page);const link=page.getByRole('link',{name:'About Me',exact:true});
 const styles=(selector:string)=>page.locator(selector).evaluate(e=>{const s=getComputedStyle(e);return{border:s.borderBottom,font:s.fontSize,weight:s.fontWeight,padding:s.padding,radius:s.borderRadius,spacing:s.letterSpacing,gap:s.gap,color:s.color}});
 const before=await styles('.hero-about-link');await link.click();await expect(page).toHaveURL(/about$/,{timeout:20000});await expect(page.locator('.about-page')).toBeVisible();await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active','false',{timeout:20000});expect(await styles('.about-page .about-work-cta')).toEqual(before);
 await page.goBack();await expect(page.locator('#home')).toHaveAttribute('data-entrance-mode','returning');await expect(page.getByRole('button',{name:'Skip intro'})).toHaveCount(0);
});
test('About Me supports keyboard activation and visible focus',async({page})=>{
 await open(page,true);const link=page.getByRole('link',{name:'About Me',exact:true});await link.focus();expect(await link.evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');await page.keyboard.press('Enter');await expect(page).toHaveURL(/about$/);
});
test('seal rotates independently, pauses on hover, and navigates through chapter motion',async({page})=>{
 await open(page);const cue=page.getByRole('link',{name:'Explore featured projects'}),orbit=cue.locator('.featured-orbit');
 expect(await orbit.getAttribute('aria-hidden')).toBe('true');expect(await orbit.evaluate(e=>getComputedStyle(e).animationDuration)).toBe('32s');expect(await cue.locator('.scroll-indicator-bounce').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');
 await cue.hover();expect(await orbit.evaluate(e=>getComputedStyle(e).animationPlayState)).toBe('paused');expect(await orbit.evaluate(e=>getComputedStyle(e).animationName)).toBe('featured-orbit');expect(await orbit.evaluate(e=>getComputedStyle(e).transform)).not.toBe('none');await page.waitForTimeout(350);expect(await cue.locator('.scroll-arrow').evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m42)).toBeCloseTo(4,0);
 await cue.click();await expect.poll(()=>page.evaluate(()=>Math.round(scrollY)),{timeout:10000}).toBe(720);await expect(page.locator('#enl-mutual-bank-title')).toBeFocused();
});
test('reduced motion stops circular text and keyboard navigation remains direct',async({page})=>{
 await open(page,true);const cue=page.getByRole('link',{name:'Explore featured projects'});expect(await cue.locator('.featured-orbit').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');await cue.focus();await page.keyboard.press('Enter');await expect.poll(()=>page.evaluate(()=>Math.round(scrollY))).toBe(720);await expect(page.locator('#enl-mutual-bank-title')).toBeFocused();
});
test('ordinary wheel input interrupts the programmatic chapter scroll',async({page})=>{
 await open(page);await page.getByRole('link',{name:'Explore featured projects'}).click();await page.waitForTimeout(100);await page.mouse.wheel(0,-200);await page.waitForTimeout(1600);expect(await page.evaluate(()=>scrollY)).toBeLessThan(600);await expect(page.locator('#enl-mutual-bank-title')).not.toBeFocused();
});
test('native touch input can interrupt the featured-project navigation',async({browser,baseURL})=>{
 const context=await browser.newContext({baseURL,viewport:{width:390,height:844},isMobile:true,hasTouch:true}),page=await context.newPage();await open(page);
 await page.getByRole('link',{name:'Explore featured projects'}).tap();await page.waitForTimeout(120);const cdp=await context.newCDPSession(page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:300,y:450}]});
 for(const y of [490,530,580]){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:300,y}]});await page.waitForTimeout(30)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(1500);
 expect(await page.evaluate(()=>scrollY)).toBeLessThan(740);await expect(page.locator('#enl-mutual-bank-title')).not.toBeFocused();await context.close();
});
test('hero CTA exits with its title and returns exactly without moving the heading',async({page})=>{
 await open(page);const link=page.locator('.hero-about-link'),first=(await link.boundingBox())!;await page.evaluate(()=>scrollTo(0,innerHeight*.6));await page.waitForTimeout(500);expect(await page.locator('#home [data-support-exit]').evaluate(e=>Number(getComputedStyle(e).opacity))).toBe(0);
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(600);const last=(await link.boundingBox())!;expect(last.x).toBeCloseTo(first.x,1);expect(last.y).toBeCloseTo(first.y,1);expect(await page.locator('#home [data-support-exit]').evaluate(e=>Number(getComputedStyle(e).opacity))).toBe(1);
});
test('all requested viewports retain accessible CTA placement and an unclipped seal',async({page})=>{
 test.setTimeout(60000);await open(page,true);
 for(const [width,height]of [[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[360,800],[844,390]]){
  await page.setViewportSize({width,height});await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(100);const button=(await page.locator('.hero-about-link').boundingBox())!,title=(await page.locator('.hero-description').boundingBox())!,seal=(await page.locator('.featured-scroll').boundingBox())!;
  expect(button.x).toBeGreaterThanOrEqual(0);expect(button.x+button.width).toBeLessThan(width);expect(button.y+button.height).toBeLessThan(height);expect(seal.y+seal.height).toBeLessThan(height);expect(seal.y).toBeGreaterThan(0);
  if(width<=600)expect(button.y).toBeGreaterThanOrEqual(title.y+title.height+8);else expect(button.x).toBeGreaterThan(title.x+title.width+15);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 }
});
test('visitor can pause and resume the continuously animated atmosphere',async({page})=>{
 await open(page);const surface=page.locator('.atmospheric-smoke');await expect(surface).toHaveAttribute('data-smoke-state','running');const frames=()=>surface.locator('canvas').evaluate(e=>(e as HTMLCanvasElement&{__smokeMetrics:{frames:number}}).__smokeMetrics.frames);
 await page.getByRole('button',{name:'Pause atmosphere'}).click();await expect(surface).toHaveAttribute('data-smoke-state','paused');const before=await frames();await page.waitForTimeout(500);expect(await frames()).toBe(before);expect(await surface.evaluate(e=>getComputedStyle(e).opacity)).toBe('1');expect(await page.locator('.featured-orbit').evaluate(e=>getComputedStyle(e).animationPlayState)).toBe('paused');await page.getByRole('button',{name:'Resume atmosphere'}).click();await expect.poll(frames).toBeGreaterThan(before);
});
test('blocked storage retains first-time introduction and a short in-app return',async({page})=>{
 test.setTimeout(60000);await page.addInitScript(()=>{Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('blocked','SecurityError')}})});await page.goto('/');await expect(page.getByRole('button',{name:'Skip intro'})).toBeVisible();await page.getByRole('button',{name:'Skip intro'}).click();await expect(page.locator('#home')).toHaveAttribute('data-entrance-mode','first');await page.getByRole('link',{name:'About Me',exact:true}).click();await expect(page).toHaveURL(/about$/,{timeout:20000});await expect(page.locator('.about-page')).toBeVisible();await expect(page.locator('.creative-engine-transition')).toHaveAttribute('data-active','false',{timeout:20000});await page.goBack();await expect(page.locator('#home')).toHaveAttribute('data-entrance-mode','returning');await expect(page.getByRole('button',{name:'Skip intro'})).toHaveCount(0);
});
