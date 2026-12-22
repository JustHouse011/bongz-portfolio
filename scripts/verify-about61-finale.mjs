import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
const report=JSON.parse(await readFile('about61-performance.json','utf8')),browser=await chromium.launch();
for(const [width,height,dpr] of [[1440,1000,1],[390,844,3]]){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<700,hasTouch:width<700}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{window.__longTasks=[];new PerformanceObserver(list=>window.__longTasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true})});
 await page.goto('http://127.0.0.1:5173/about');await page.waitForFunction(()=>document.querySelector('.about-page')?.dataset.aboutEngine==='webgl');await page.waitForTimeout(1800);
 const get=()=>page.locator('.about-animation-engine canvas').evaluate(c=>({...c.__aboutMetrics,at:performance.now(),heap:performance.memory?.usedJSHeapSize,buffer:[c.width,c.height]}));
 for(const stage of [5,'ecosystem']){
  if(stage===5)await page.locator('.about-closing').evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY+el.clientHeight/2-innerHeight/2));else await page.locator('.about-tech-item').filter({hasText:'Figma'}).focus();
  await page.waitForTimeout(1700);const a=await get();await page.waitForTimeout(2200);const b=await get();const entry={width,height,dpr,stage,renderer:b.renderer,buffer:b.buffer,fps:+((b.frames-a.frames)/((b.at-a.at)/1000)).toFixed(2),cpuSubmissionMilliseconds:+((b.cpuMilliseconds-a.cpuMilliseconds)/(b.frames-a.frames)).toFixed(3),heapBytes:b.heap,geometries:b.geometries,textures:b.textures,drawCalls:b.drawCalls,paths:b.paths,samples:b.samples,longTasks:await page.evaluate(([start,end])=>window.__longTasks.filter(e=>e.start>=start&&e.start<=end),[a.at,b.at]),errors};
  const index=report.findIndex(r=>r.width===width&&r.stage===stage);if(index>=0)report[index]=entry;else report.push(entry);
  await page.screenshot({path:`about61-${width}-${stage===5?'state-5':'ecosystem'}.png`});console.log({width,stage,fps:entry.fps,errors});
 }
 await context.close();
}
await writeFile('about61-performance.json',JSON.stringify(report,null,2));await browser.close();
