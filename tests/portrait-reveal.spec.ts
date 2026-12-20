import {expect,test,type Page} from '@playwright/test';
// Phase 9.3.2: the About portrait never shows its raw photograph (opaque studio backdrop) while loading,
// the prepared WebGL portrait emerges with the image reveal, and the static fallback is matted.
type Sample={engine:string;opacity:number};
const record=(page:Page)=>page.addInitScript(()=>{const w=window as unknown as {__pictureSamples:Sample[]};w.__pictureSamples=[];const tick=()=>{const picture=document.querySelector('.about-portrait picture'),root=document.querySelector<HTMLElement>('.about-page');if(picture&&root)w.__pictureSamples.push({engine:root.dataset.aboutEngine??'',opacity:Number(getComputedStyle(picture).opacity)});if(performance.now()<8000)requestAnimationFrame(tick)};requestAnimationFrame(tick)});
const samples=(page:Page)=>page.evaluate(()=>(window as unknown as {__pictureSamples:Sample[]}).__pictureSamples);
const reveal=(page:Page)=>page.locator('.about-animation-engine canvas').evaluate(c=>(c as HTMLCanvasElement&{__aboutMetrics:{portraitReveal:number}}).__aboutMetrics.portraitReveal);
test('the document never paints the browser-default white before the stylesheet',async({page})=>{
 await page.goto('/about');expect(await page.evaluate(()=>getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(0, 0, 0)');
});
test('the raw About photograph stays hidden while WebGL prepares, then the portrait is revealed progressively',async({page})=>{
 await record(page);await page.goto('/about');
 await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine','webgl',{timeout:20_000});
 const progress:number[]=[];for(let i=0;i<40;i++){progress.push(await reveal(page));if(progress.at(-1)===1)break;await page.waitForTimeout(40)}
 expect(progress.at(-1)).toBe(1);
 expect(progress.some(p=>p>0&&p<1)).toBe(true);
 expect(progress.every((p,i)=>!i||p>=progress[i-1])).toBe(true);
 const seen=await samples(page);expect(seen.length).toBeGreaterThan(10);
 expect(seen.filter(s=>s.opacity>0)).toEqual([]);
});
test('without WebGL the photograph is matted and faded in, never shown as a backdrop rectangle',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type:string,...rest:unknown[]){return String(type).includes('webgl')?null:Reflect.apply(original,this,[type,...rest])} as typeof original});
 await record(page);await page.goto('/about');
 await expect(page.locator('.about-page')).toHaveAttribute('data-about-engine','fallback',{timeout:20_000});
 const image=page.locator('.about-portrait img');
 expect(await image.evaluate(el=>getComputedStyle(el).maskImage||getComputedStyle(el).webkitMaskImage)).toContain('bongz-portrait-matte.png');
 expect(await page.evaluate(async()=>(await fetch('/images/about/bongz-portrait-matte.png')).status)).toBe(200);
 await expect.poll(()=>page.locator('.about-portrait picture').evaluate(el=>Number(getComputedStyle(el).opacity))).toBe(1);
 const seen=await samples(page);expect(seen.filter(s=>s.engine!=='fallback'&&s.opacity>0)).toEqual([]);
 const fading=seen.filter(s=>s.engine==='fallback'&&s.opacity>0&&s.opacity<1);expect(fading.length).toBeGreaterThan(0);
});
