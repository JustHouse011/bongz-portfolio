import {chromium} from '@playwright/test';
import {writeFile,copyFile,stat} from 'node:fs/promises';
const browser=await chromium.launch(),performanceReport=[],states=[];
for(const [width,height,dpr] of [[1440,1000,1],[390,844,3]]){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<700,hasTouch:width<700}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{window.__tasks=[];new PerformanceObserver(list=>window.__tasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true})});
 await page.goto('http://127.0.0.1:5173/about');await page.waitForFunction(()=>document.querySelector('.about-page')?.dataset.aboutEngine==='webgl');await page.waitForTimeout(1800);
 const get=()=>page.locator('.about-animation-engine canvas').evaluate(c=>({...c.__aboutMetrics,writingPose:{...c.__aboutMetrics.writingPose},at:performance.now(),heap:performance.memory?.usedJSHeapSize,buffer:[c.width,c.height]}));
 const capture=async name=>{await page.screenshot({path:`about62-${width}-${name}.png`});states.push({width,name,metrics:await get()})};
 const profile=async environment=>{const a=await get();await page.waitForTimeout(2500);const b=await get();performanceReport.push({width,height,dpr,environment,renderer:b.renderer,buffer:b.buffer,fps:+((b.frames-a.frames)/((b.at-a.at)/1000)).toFixed(2),cpuSubmissionMilliseconds:+((b.cpuMilliseconds-a.cpuMilliseconds)/(b.frames-a.frames)).toFixed(3),heapBytes:b.heap,geometries:b.geometries,textures:b.textures,drawCalls:b.drawCalls,longTasks:await page.evaluate(([start,end])=>window.__tasks.filter(e=>e.start>=start&&e.start<=end),[a.at,b.at]),errors})};
 const photo=await page.locator('.about-animation-engine canvas').evaluate(c=>{const v=c.__aboutPortrait.uImageRect.value;return{x:v.x,y:v.y,width:v.z,height:v.w}});
 await capture('portrait-rest');await profile('portrait');
 await page.mouse.move(photo.x+photo.width*.68,photo.y+photo.height*.53);await page.waitForTimeout(180);await capture('portrait-mouse');
 await page.mouse.click(photo.x+photo.width*.58,photo.y+photo.height*.57);await page.waitForTimeout(130);await capture('portrait-ripple');
 await page.mouse.move(5,Math.min(height-5,500));await page.locator('.about-page').dispatchEvent('pointerleave');
 for(const fraction of [.23,.48,.68]){await page.evaluate(y=>scrollTo(0,y),height*fraction);await page.waitForTimeout(430);await capture(`portrait-deconstruct-${fraction}`)}
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(900);await capture('portrait-reverse');
 const write=async progress=>{await page.locator('.about-animation-engine canvas').evaluate((c,p)=>{const b=c.__aboutLayout.pencil;scrollTo(0,b.y-innerHeight*.65+p*(b.height+innerHeight*.12))},progress);await page.waitForTimeout(350)};
 for(const progress of [.015,.12,.32,.53,.76,1]){await write(progress);await capture(`pencil-${progress}`)}
 const returnProgress=await page.locator('.about-animation-engine canvas').evaluate(c=>{const {strokes,travels}=c.__aboutWriting;const index=strokes.findIndex((s,i)=>i>0&&s.line>strokes[i-1].line);return(travels[index].start+travels[index].end)/2});await write(returnProgress);await capture('pencil-line-return');
 await write(.53);await capture('pencil-reverse');await profile('pencil-writing');
 await page.locator('.about-fingerprint').evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY+el.clientHeight/2-innerHeight/2));await page.waitForTimeout(900);await capture('fingerprint-rest');await profile('fingerprint');
 const art=await page.locator('.about-fingerprint').boundingBox();await page.mouse.move(art.x+art.width*.53,art.y+art.height*.5);await page.waitForTimeout(200);await capture('fingerprint-mouse');await page.mouse.click(art.x+art.width*.58,art.y+art.height*.53);await page.waitForTimeout(140);await capture('fingerprint-ripple');
 await page.locator('.about-fingerprint').evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-innerHeight*.8));await page.waitForTimeout(450);await capture('fingerprint-progressive');
 await context.close();
}
await writeFile('about62-performance.json',JSON.stringify(performanceReport,null,2));await writeFile('about62-visual-states.json',JSON.stringify(states,null,2));console.log(JSON.stringify(performanceReport.map(({width,environment,fps,drawCalls,errors})=>({width,environment,fps,drawCalls,errors})),null,2));
const context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'about62-recordings',size:{width:960,height:666}}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5173/about');await page.waitForFunction(()=>document.querySelector('.about-page')?.dataset.aboutEngine==='webgl');await page.waitForTimeout(1800);
for(const [x,y] of [[1100,580],[960,660],[1160,760],[1030,570]]){await page.mouse.move(x,y,{steps:8});await page.waitForTimeout(230)}await page.mouse.click(1080,620);await page.waitForTimeout(500);
for(const delta of [150,180,150,-150,-180,-150]){await page.mouse.wheel(0,delta);await page.waitForTimeout(300)}
const writing=await page.locator('.about-animation-engine canvas').evaluate(c=>{const b=c.__aboutLayout.pencil;return{start:b.y-innerHeight*.65,range:b.height+innerHeight*.12}});await page.evaluate(y=>scrollTo(0,y),writing.start);await page.waitForTimeout(450);
for(const direction of [1,-1])for(let i=0;i<50;i++){await page.mouse.wheel(0,direction*writing.range/50);await page.waitForTimeout(60)}await page.waitForTimeout(500);
await page.locator('.about-fingerprint').evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY+el.clientHeight/2-innerHeight/2));await page.waitForTimeout(600);const box=await page.locator('.about-fingerprint').boundingBox();for(let i=0;i<8;i++){await page.mouse.move(box.x+box.width*(.3+i*.05),box.y+box.height*.5);await page.waitForTimeout(90)}await page.mouse.click(box.x+box.width*.55,box.y+box.height*.5);await page.waitForTimeout(400);await page.mouse.wheel(0,-200);await page.waitForTimeout(400);await page.mouse.wheel(0,200);await page.waitForTimeout(600);
const video=page.video();await context.close();await copyFile(await video.path(),'about62-refinements.webm');await writeFile('about62-recording-report.json',JSON.stringify({path:'about62-refinements.webm',bytes:(await stat('about62-refinements.webm')).size,portrait:true,forwardAndReverseWriting:true,fingerprint:true,errors},null,2));await browser.close();
