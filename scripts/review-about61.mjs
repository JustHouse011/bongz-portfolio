import {chromium} from '@playwright/test';
import {writeFile,copyFile,stat} from 'node:fs/promises';
const browser=await chromium.launch(),report=[];
for(const [width,height,dpr] of [[1440,1000,1],[390,844,3]]){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<700,hasTouch:width<700});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.__longTasks=[];new PerformanceObserver(list=>window.__longTasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true})});
 await page.goto('http://127.0.0.1:5173/about');await page.waitForFunction(()=>document.querySelector('.about-page')?.dataset.aboutEngine==='webgl');await page.waitForTimeout(2500);
 const anchors=await page.locator('.about-animation-engine canvas').evaluate(c=>c.__aboutLayout.centres.map(y=>Math.max(0,y-innerHeight/2)));
 const get=()=>page.locator('.about-animation-engine canvas').evaluate(c=>({...c.__aboutMetrics,at:performance.now(),heap:performance.memory?.usedJSHeapSize,buffer:[c.width,c.height]}));
 for(const index of [0,1,2,3,4,5]){
  await page.evaluate(top=>scrollTo(0,top),anchors[index]);await page.waitForTimeout(1100);await page.screenshot({path:`about61-${width}-state-${index}.png`});
  const a=await get();await page.waitForTimeout(2200);const b=await get();
  report.push({width,height,dpr,stage:index,renderer:b.renderer,buffer:b.buffer,fps:+((b.frames-a.frames)/((b.at-a.at)/1000)).toFixed(2),cpuSubmissionMilliseconds:+((b.cpuMilliseconds-a.cpuMilliseconds)/(b.frames-a.frames)).toFixed(3),heapBytes:b.heap,geometries:b.geometries,textures:b.textures,drawCalls:b.drawCalls,paths:b.paths,samples:b.samples,longTasks:await page.evaluate(([start,end])=>window.__longTasks.filter(e=>e.start>=start&&e.start<=end),[a.at,b.at]),errors});
 }
 const figma=page.locator('.about-tech-item').filter({hasText:'Figma'});await figma.focus();await page.waitForTimeout(1100);await page.screenshot({path:`about61-${width}-ecosystem.png`});
 for(let i=4;i>=0;i--){await page.evaluate(top=>scrollTo(0,top),(anchors[i]+anchors[i+1])*.5);await page.waitForTimeout(700);await page.screenshot({path:`about61-${width}-mid-${i}.png`})}
 await context.close();
}
await writeFile('about61-performance.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report.map(({width,stage,fps,cpuSubmissionMilliseconds,longTasks})=>({width,stage,fps,cpuSubmissionMilliseconds,longTasks:longTasks.length})),null,2));
const context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'about61-recordings',size:{width:960,height:666}}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5173/about');await page.waitForFunction(()=>document.querySelector('.about-page')?.dataset.aboutEngine==='webgl');await page.waitForTimeout(2200);
const anchors=await page.locator('.about-animation-engine canvas').evaluate(c=>c.__aboutLayout.centres.map(y=>Math.max(0,y-innerHeight/2)));
for(const targets of [anchors,anchors.slice().reverse()])for(const target of targets){
 const y=await page.evaluate(()=>scrollY);for(let step=0;step<6;step++){await page.mouse.wheel(0,(target-y)/6);await page.mouse.move(930+Math.sin(step)*130,400+Math.cos(step)*120);await page.waitForTimeout(100)}await page.waitForTimeout(600);
 if(Math.abs(target-anchors[4])<1){await page.locator('.about-tech-item').filter({hasText:'Figma'}).focus();await page.waitForTimeout(500);await page.locator('.about-tech-item').filter({hasText:'Figma'}).evaluate(el=>el.blur())}
}
await page.waitForTimeout(600);const video=page.video();await context.close();await copyFile(await video.path(),'about61-forward-reverse.webm');await writeFile('about61-recording-report.json',JSON.stringify({forwardAndReverse:true,mouseWhileScrolling:true,keyboardTechnologySelection:true,bytes:(await stat('about61-forward-reverse.webm')).size,errors},null,2));await browser.close();
