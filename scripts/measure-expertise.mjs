import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch(),report=[];
for(const [width,height,dpr] of [[1440,1000,1],[390,844,3]]){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<700,hasTouch:width<700});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173/expertise');await page.waitForFunction(()=>document.querySelector('.expertise-page')?.dataset.expertiseEngine==='webgl');if(width<700)await page.locator('.expertise-hero .expertise-illustration').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY+el.clientHeight/2-innerHeight/2));await page.waitForTimeout(10000);
 const get=()=>page.locator('.expertise-canvas canvas').evaluate(c=>({...c.__expertiseMetrics,bufferWidth:c.width,bufferHeight:c.height,at:performance.now()}));
 const a=await get();await page.waitForTimeout(3000);const b=await get();
 report.push({width,height,dpr,renderer:b.renderer,buffer:[b.bufferWidth,b.bufferHeight],fps:(b.frames-a.frames)/((b.at-a.at)/1000),cpuSubmissionMilliseconds:(b.cpuMilliseconds-a.cpuMilliseconds)/(b.frames-a.frames),paths:b.paths,samples:b.samples,drawCalls:b.drawCalls,errors});
 await page.screenshot({path:`expertise-performance-${width}.png`});
 const tops=await page.locator('[data-expertise-section]').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().top+scrollY));
 if(width===1440)for(let i=0;i<tops.length;i++){await page.evaluate(y=>window.scrollTo(0,y),tops[i]);await page.waitForTimeout(i===3?3000:1000);await page.screenshot({path:`expertise-state-${i}.png`})}
 await context.close();
}
await writeFile('expertise-performance.json',JSON.stringify(report,null,2));console.log(report);await browser.close();
