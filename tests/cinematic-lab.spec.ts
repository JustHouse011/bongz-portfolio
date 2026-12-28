import {test,expect,type Page} from '@playwright/test';
import sharp from 'sharp';
async function ready(page:Page){await page.goto('/cinematic-lab?controls=1');await expect(page.locator('.lab-ready')).toBeVisible({timeout:45000});}
async function progress(page:Page,value:number){await page.evaluate(p=>scrollTo(0,(document.querySelector('main')!.offsetHeight-innerHeight)*p),value);await expect.poll(()=>page.evaluate(()=>Math.round((document.querySelector('canvas') as HTMLCanvasElement&{__labMetrics:{progress:number}}).__labMetrics.progress*100))).toBe(Math.round(value*100));}
test('lab has one persistent canvas and three reversible spatial camera timelines',async({page})=>{
 test.setTimeout(90000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);
 const canvas=page.locator('.lab-surface canvas');await expect(canvas).toHaveCount(1);
 for(const label of ['A / Dolly','B / Portal','C / Assembly']){
  await page.getByRole('button',{name:label,exact:true}).click();await progress(page,.48);
  const first=await canvas.evaluate(c=>(c as HTMLCanvasElement&{__labMetrics:{camera:number[]}}).__labMetrics.camera.slice());
  await progress(page,1);await expect(page.getByRole('heading',{name:'eNL Mutual Bank.'})).toBeAttached();
  await progress(page,.48);const reverse=await canvas.evaluate(c=>(c as HTMLCanvasElement&{__labMetrics:{camera:number[]}}).__labMetrics.camera.slice());
  expect(Math.abs(first[0]-reverse[0])).toBeLessThan(.17);expect(Math.abs(first[2]-reverse[2])).toBeLessThan(.03);
  await progress(page,0);await expect(page.getByRole('heading',{name:'Bongani Nombamba.'})).toBeVisible();await expect(canvas).toHaveCount(1);
 }expect(errors).toEqual([]);
});
test('hero stays alive at idle, pauses when hidden, and disposes on navigation',async({page})=>{
 await ready(page);const frames=()=>page.locator('.lab-surface canvas').evaluate(c=>(c as HTMLCanvasElement&{__labMetrics:{frames:number}}).__labMetrics.frames);
 const before=await frames();await page.waitForTimeout(1800);expect(await frames()).toBeGreaterThan(before+2);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});const paused=await frames();await page.waitForTimeout(500);expect(await frames()).toBe(paused);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'))});await expect.poll(frames).toBeGreaterThan(paused);
 await page.evaluate(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.getByRole('link',{name:/Exit lab/}).click();await expect(page.locator('.lab-surface')).toHaveCount(0,{timeout:15000});await expect(page.locator('.home-exhibition')).toBeVisible();
 await ready(page);await expect(page.locator('.lab-surface canvas')).toHaveCount(1);
});
test('mobile composition supports native scrolling, keyboard mode selection and no overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await ready(page);
 await page.getByRole('button',{name:'B / Portal',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.getByRole('button',{name:'B / Portal',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.mouse.wheel(0,500);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(200);await page.mouse.wheel(0,8000);await expect.poll(()=>page.evaluate(()=>scrollY/(document.querySelector('main')!.offsetHeight-innerHeight)),{timeout:15000}).toBeGreaterThan(.95);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('reduced motion preserves semantic exhibition without creating WebGL',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/cinematic-lab?controls=1');await expect(page.locator('.lab-reduced')).toBeVisible();await expect(page.locator('.lab-surface canvas')).toHaveCount(0);await expect(page.getByRole('heading',{name:'Bongani Nombamba.'})).toBeVisible();await expect(page.getByRole('heading',{name:'eNL Mutual Bank.'})).toBeVisible();
});
test('WebGL failure retains original images and navigable content',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type:string,...args:unknown[]){if(type==='webgl2')return null;return original.apply(this,[type,...args] as Parameters<typeof original>)} as typeof original});
 await page.goto('/cinematic-lab?controls=1');await expect(page.locator('.lab-fallback')).toBeVisible();await expect(page.locator('.lab-fallback-art img')).toHaveCount(2);await expect(page.getByRole('link',{name:/Exit lab/})).toBeVisible();
});
test('face highlights remain identical to the unmasked photographic reference',async({page})=>{
 test.setTimeout(60000);
 await page.setViewportSize({width:1440,height:1000});await ready(page);
 const clip=await page.locator('.lab-surface canvas').evaluate(c=>{const d=(c as HTMLCanvasElement&{__labDiagnostic:{freeze:boolean;faceRect:()=>{x:number;y:number;width:number;height:number}}}).__labDiagnostic;d.freeze=true;return d.faceRect()});await page.waitForTimeout(400);
 const actual=await sharp(await page.screenshot({clip})).removeAlpha().raw().toBuffer();
 await page.locator('.lab-surface canvas').evaluate(c=>{(c as HTMLCanvasElement&{__labDiagnostic:{original:{value:number}}}).__labDiagnostic.original.value=1});await page.waitForTimeout(400);
 const reference=await sharp(await page.screenshot({clip})).removeAlpha().raw().toBuffer();let total=0;for(let i=0;i<actual.length;i++)total+=Math.abs(actual[i]-reference[i]);expect(total/actual.length).toBeLessThan(1.5);
});
