import {test,expect,type Page} from '@playwright/test';

// Phase 9.0.2: the homepage must publish an accurate readiness state while the Creative Engine
// overlay is still covering it, so the transition never waits for its 8 s failure timeout.
async function instrument(page:Page){
 await page.addInitScript(()=>{sessionStorage.setItem('bongani-intro-seen','1');const w=window as unknown as {__ready:{fallbacks:number;arrivals:{readyWhileCovered:boolean}[]}};w.__ready={fallbacks:0,arrivals:[]};
  const watch=()=>new MutationObserver(ms=>ms.forEach(m=>{const t=m.target as HTMLElement;if(m.attributeName==='data-home-engine'){if(t.dataset.homeEngine==='fallback')w.__ready.fallbacks++;if(t.dataset.homeEngine==='webgl')w.__ready.arrivals.push({readyWhileCovered:document.documentElement.dataset.creativeEngine==='active'})}})).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['data-home-engine']});
  if(document.documentElement)watch();else addEventListener('DOMContentLoaded',watch)});
}
const idle=(page:Page)=>expect(page.locator('html')).toHaveAttribute('data-creative-engine','idle',{timeout:7000});
async function viaMenu(page:Page,name:string){await page.getByRole('button',{name:'Menu',exact:true}).click();await page.getByRole('link',{name,exact:true}).click()}

test('20 back/forward cycles reach a prepared homepage without readiness timeouts',async({page})=>{
 test.setTimeout(420000);await instrument(page);await page.goto('/');await expect(page.locator('.home-exhibition')).toHaveAttribute('data-home-engine','webgl',{timeout:20000});
 await viaMenu(page,'Expertise');await expect(page).toHaveURL(/\/expertise$/);await idle(page);
 for(let cycle=0;cycle<20;cycle++){
  const started=Date.now();await page.goBack();await expect(page).toHaveURL(/\/$/);await idle(page);
  // Seven seconds is below the 8 s failure timeout: a pass proves readiness was published, not timed out.
  expect(Date.now()-started,`cycle ${cycle} back`).toBeLessThan(7000);
  await expect(page.locator('.home-exhibition')).toHaveAttribute('data-home-engine','webgl');
  await expect(page.locator('.home-exhibition')).toHaveAttribute('data-home-prepared','true');
  await page.goForward();await expect(page).toHaveURL(/\/expertise$/);await idle(page);
  await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine',/webgl|fallback/);
 }
 const report=await page.evaluate(()=>(window as unknown as {__ready:{fallbacks:number;arrivals:{readyWhileCovered:boolean}[]}}).__ready);
 expect(report.fallbacks).toBe(0);
 expect(report.arrivals.filter(a=>a.readyWhileCovered).length).toBeGreaterThanOrEqual(20);
});

test('a deep-scroll return publishes readiness for the restored chapter while still covered',async({page})=>{
 test.setTimeout(120000);await instrument(page);await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await expect(page.locator('.home-exhibition')).toHaveAttribute('data-home-engine','webgl',{timeout:20000});
 await expect.poll(()=>page.locator('[data-home-surface="ready"]').count(),{timeout:20000}).toBeGreaterThanOrEqual(3);
 await page.mouse.wheel(0,900*2.3);await expect.poll(()=>page.evaluate(()=>Number(document.querySelector<HTMLElement>('.home-exhibition')?.dataset.homeChapter))).toBe(2);
 await viaMenu(page,'About Me');await expect(page).toHaveURL(/\/about$/);await idle(page);
 const started=Date.now();await page.goBack();await expect(page).toHaveURL(/\/$/);await idle(page);expect(Date.now()-started).toBeLessThan(7000);
 await expect(page.locator('.home-exhibition')).toHaveAttribute('data-home-engine','webgl');
 await expect(page.locator('.home-exhibition')).toHaveAttribute('data-home-prepared','true');
 const report=await page.evaluate(()=>(window as unknown as {__ready:{fallbacks:number;arrivals:{readyWhileCovered:boolean}[]}}).__ready);
 expect(report.fallbacks).toBe(0);expect(report.arrivals.at(-1)?.readyWhileCovered).toBe(true);
});

test('an interrupted homepage preparation is disposed without publishing stale readiness',async({page})=>{
 test.setTimeout(90000);await instrument(page);await page.goto('/expertise');await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine',/webgl|fallback/,{timeout:20000});
 await viaMenu(page,'Home');await expect(page).toHaveURL(/\/$/);
 // Leave again before the homepage can finish; the disposed scene must not mark any page ready.
 await page.goBack();await expect(page).toHaveURL(/\/expertise$/);await idle(page);
 await expect(page.locator('.home-exhibition')).toHaveCount(0);
 await expect(page.locator('.expertise-page')).toHaveAttribute('data-expertise-engine',/webgl|fallback/);
 expect(await page.evaluate(()=>(window as unknown as {__ready:{fallbacks:number}}).__ready.fallbacks)).toBe(0);
});
