import {chromium} from '@playwright/test';
import {copyFile,stat,writeFile} from 'node:fs/promises';
const watchdog=setTimeout(()=>{console.error('Journey recording exceeded 150 seconds');process.exit(1)},150000);
const browser=await chromium.launch(),context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'expertise51-recordings',size:{width:1440,height:1000}}});
const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5173/expertise');await page.waitForFunction(()=>document.querySelector('.expertise-page')?.dataset.expertiseEngine==='webgl');await page.waitForTimeout(2600);
const anchors=await page.locator('[data-expertise-section]').evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect();return Math.max(0,b.top+scrollY+b.height/2-innerHeight/2)}));
for(const direction of [anchors,anchors.slice().reverse()])for(const top of direction){
 const current=await page.evaluate(()=>scrollY);await page.mouse.wheel(0,top-current);await page.waitForTimeout(1450);
 const art=await page.locator('.expertise-page').evaluate(el=>{const s=getComputedStyle(el),size=parseFloat(s.getPropertyValue('--art-size'));return{x:parseFloat(s.getPropertyValue('--art-left')),y:parseFloat(s.getPropertyValue('--art-top')),size}});
 await page.mouse.move(art.x+art.size*.35,art.y+art.size*.45);await page.waitForTimeout(180);await page.mouse.move(art.x+art.size*.67,art.y+art.size*.6);await page.waitForTimeout(180);
}
await page.waitForTimeout(700);const video=page.video();await context.close();const path='expertise51-forward-reverse.webm';await copyFile(await video.path(),path);await writeFile('expertise51-recording-report.json',JSON.stringify({path,bytes:(await stat(path)).size,forwardAndReverse:true,mouseInteractions:true,errors},null,2));console.log('Saved',path);clearTimeout(watchdog);await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,5000))]);process.exit(0);
