import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch(),report=[];
for(const [width,height,dpr] of [[1440,1000,1],[390,844,3]]){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<700,hasTouch:width<700});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173/expertise');await page.waitForFunction(()=>document.querySelector('.expertise-page')?.dataset.expertiseEngine==='webgl');await page.waitForTimeout(3000);
 const anchors=await page.locator('[data-expertise-section]').evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect();return Math.max(0,b.top+scrollY+b.height/2-innerHeight/2)}));
 const get=()=>page.locator('.expertise-canvas canvas').evaluate(c=>({...c.__expertiseMetrics,bufferWidth:c.width,bufferHeight:c.height,at:performance.now()}));
 for(const stage of [0,3,5]){
  await page.evaluate(y=>window.scrollTo(0,y),anchors[stage]);await page.waitForTimeout(2500);
  const a=await get();await page.waitForTimeout(4000);const b=await get();
  report.push({width,height,dpr,stage,renderer:b.renderer,buffer:[b.bufferWidth,b.bufferHeight],fps:+((b.frames-a.frames)/((b.at-a.at)/1000)).toFixed(2),cpuSubmissionMilliseconds:+((b.cpuMilliseconds-a.cpuMilliseconds)/(b.frames-a.frames)).toFixed(3),paths:b.paths,samples:b.samples,drawCalls:b.drawCalls,errors});
 }
 await context.close();
}
await writeFile('expertise51-performance.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close();
