import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1440,height:900}});
await page.addInitScript(()=>{
 sessionStorage.setItem('bongani-intro-seen','1');window.__stageContextDisposals=0;
 const original=WebGL2RenderingContext.prototype.getExtension;
 WebGL2RenderingContext.prototype.getExtension=function(name){const extension=original.call(this,name);if(name!=='WEBGL_lose_context'||!extension)return extension;const canvas=this.canvas;return{loseContext(){if(canvas.closest('.duality-webgl'))window.__stageContextDisposals++;extension.loseContext()},restoreContext(){extension.restoreContext()}}};
});
const url='http://127.0.0.1:5173/work/enl-qalo-crm?forceWebgl=1';
await page.goto(url,{waitUntil:'networkidle'});
await page.waitForFunction(()=>document.querySelector('.duality-polish')?.dataset.rendering==='webgl');
const read=()=>page.locator('.duality-webgl').evaluate(e=>JSON.parse(e.dataset.metrics));
await page.waitForTimeout(1600);const before=await read();
await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});
await page.waitForTimeout(1600);assert.equal((await read()).frames,before.frames);
await page.evaluate(()=>{Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'))});
await page.waitForFunction(n=>JSON.parse(document.querySelector('.duality-webgl').dataset.metrics).frames>n,before.frames);
const initialDisposals=await page.evaluate(()=>window.__stageContextDisposals);
const cycles=[];
for(let i=0;i<2;i++){
 await page.getByRole('button',{name:'Menu',exact:true}).click();await page.getByRole('link',{name:'About Me',exact:true}).click();
 await page.waitForURL('**/about');await page.waitForFunction(()=>document.documentElement.dataset.creativeEngine==='idle');
 await page.waitForSelector('.duality-polish',{state:'detached'});
 const count=await page.evaluate(()=>window.__stageContextDisposals);assert.ok(count>initialDisposals+i);
 await page.goBack();await page.waitForFunction(()=>document.documentElement.dataset.creativeEngine==='idle');
 await page.waitForFunction(()=>document.querySelector('.duality-polish')?.dataset.rendering==='webgl');
 assert.equal(await page.locator('.duality-webgl canvas').count(),1);cycles.push({cycle:i+1,contextDisposals:count,openingCanvases:1});
}
await browser.close();writeFileSync('docs/phase140/cleanup.json',JSON.stringify({hiddenPauses:true,visibleResumes:true,cycles,note:'Context-release calls and single-canvas remounts verified. This does not measure GPU memory or prove all possible leak scenarios.'},null,2));
console.log('Visibility pause/resume and two renderer-disposal/remount cycles passed.');
