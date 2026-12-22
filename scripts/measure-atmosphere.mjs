import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch(),results=[];
for(const [width,height,dpr,mobile] of [[1920,1080,1,false],[2560,1440,1,false],[3840,2160,1,false],[390,844,3,true]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile});const page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(/Bongz-hero-\d+\.webp/.test(r.url()))requests.push(r.url().split('/').at(-1))});
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('http://127.0.0.1:5173/');
  await page.locator('.atmospheric-smoke[data-smoke-state="running"]').waitFor();await page.waitForTimeout(7000);
  const a=await page.evaluate(()=>({wall:performance.now(),...document.querySelector('.atmospheric-smoke canvas').__smokeMetrics}));
  await page.waitForTimeout(2500);
  const b=await page.evaluate(()=>({wall:performance.now(),image:document.querySelector('.hero-photo').currentSrc,...document.querySelector('.atmospheric-smoke canvas').__smokeMetrics}));
  await page.screenshot({path:`smoke-${width}-preview.png`});
  results.push({viewport:`${width}x${height}`,dpr,selectedImage:b.image.split('/').at(-1),requests:[...new Set(requests)],fps:Number(((b.frames-a.frames)/((b.wall-a.wall)/1000)).toFixed(1)),cpuSubmitMs:Number(((b.cpuMilliseconds-a.cpuMilliseconds)/(b.frames-a.frames)).toFixed(2)),renderSize:`${b.width}x${b.height}`,layers:b.layers,octaves:b.octaves,renderer:b.renderer,errors});
  await context.close();
}
await writeFile('atmosphere-performance.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));await browser.close();
