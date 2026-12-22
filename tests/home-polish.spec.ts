import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
async function open(page:Page){await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('/');await expect(page.locator('.home-exhibition')).toHaveAttribute('data-home-engine','webgl',{timeout:20000});await page.waitForTimeout(2000)}
async function at(page:Page,p:number){await page.evaluate(p=>scrollTo(0,p*innerHeight),p);await page.waitForTimeout(450)}
const groups=(page:Page)=>page.locator('#home .character-editorial').evaluateAll(es=>es.map(e=>({y:new DOMMatrixReadOnly(getComputedStyle(e).transform).m42,opacity:Number(getComputedStyle(e).opacity)})));
test('editorial cascade reverses exactly while settled geometry matches the checkpoint',async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width:1440,height:1000});await open(page);
 const baseline=JSON.parse(await readFile('artifacts/phase77/before.json','utf8'));
 for(let i=0;i<5;i++){await at(page,i);const actual=await page.locator('.home-exhibition>section').nth(i).locator('.animated-heading').evaluate(h=>{const b=h.getBoundingClientRect(),s=getComputedStyle(h);return{x:b.x,y:b.y,width:b.width,height:b.height,font:s.fontSize,weight:s.fontWeight,spacing:s.letterSpacing}});const b=baseline.layouts[i];expect(actual.font).toBe(b.font);expect(actual.weight).toBe(b.weight);expect(actual.spacing).toBe(b.spacing);for(const key of ['x','y','width','height'] as const)expect(actual[key]).toBeCloseTo(b.heading[key],1)}
 await at(page,.25);const first=await groups(page);expect(first[0].y).toBeGreaterThan(first[12].y);expect(first[0].opacity).toBeLessThan(first[12].opacity);
 await at(page,.8);await at(page,.25);const reverse=await groups(page);reverse.forEach((g,i)=>{expect(g.y).toBeCloseTo(first[i].y,1);expect(g.opacity).toBeCloseTo(first[i].opacity,3)});
 await at(page,0);expect((await groups(page)).every(g=>g.y===0&&g.opacity===1)).toBe(true);
});
test('settled typography is idle, hover owns its inner layer, and scheduler disposes on navigation',async({page})=>{
 await open(page);const root=page.locator('.home-exhibition');const writes=()=>root.evaluate(e=>(e as HTMLElement&{__editorialMetrics:{writes:number}}).__editorialMetrics.writes);
 await page.waitForTimeout(400);const before=await writes();await page.waitForTimeout(700);expect(await writes()).toBe(before);
 const char=page.locator('#home .interactive-character').first(),b=(await char.boundingBox())!;await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(350);
 expect(await char.evaluate(e=>getComputedStyle(e).color)).not.toBe('rgb(237, 234, 228)');expect((await groups(page))[0].y).toBe(0);
 await page.evaluate(()=>{history.pushState({},'','/missing');dispatchEvent(new PopStateEvent('popstate'))});await expect(page.getByText('Page not found',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>(window as unknown as {__homeScheduler:{clients:number}}).__homeScheduler.clients)).toBe(0);
});
test('mobile uses lines, stays within viewport, and reduced motion restores readable headings',async({page})=>{
 await page.setViewportSize({width:390,height:844});await open(page);await at(page,.3);
 expect(await page.locator('#home .character-editorial').first().evaluate(e=>getComputedStyle(e).transform)).toBe('none');
 expect(await page.locator('#home .heading-line-content').first().evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m42)).toBeGreaterThan(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.emulateMedia({reducedMotion:'reduce'});await at(page,1);await expect(page.locator('.home-animation-engine canvas')).toHaveCount(0);
 expect(await page.locator('#project-enl-mutual-bank .heading-line-content').first().evaluate(e=>Number(getComputedStyle(e).opacity))).toBe(1);
});
