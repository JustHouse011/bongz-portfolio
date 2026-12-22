import {chromium} from '@playwright/test';
import {writeFile,copyFile,stat} from 'node:fs/promises';
const watchdog=setTimeout(()=>{console.error('Recording exceeded 180 seconds');process.exit(1)},180000);
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'about61-recordings',size:{width:960,height:666}}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5173/about');await page.waitForFunction(()=>document.querySelector('.about-page')?.dataset.aboutEngine==='webgl');await page.waitForTimeout(2200);
const anchors=await page.locator('.about-animation-engine canvas').evaluate(c=>c.__aboutLayout.centres.map(y=>Math.max(0,y-innerHeight/2)));
for(const targets of [anchors,anchors.slice().reverse()])for(const target of targets){
 const y=await page.evaluate(()=>scrollY);for(let step=0;step<6;step++){await page.mouse.wheel(0,(target-y)/6);await page.mouse.move(930+Math.sin(step)*130,400+Math.cos(step)*120);await page.waitForTimeout(100)}await page.waitForTimeout(600);
 if(Math.abs(target-anchors[4])<1){await page.locator('.about-tech-item').filter({hasText:'Figma'}).focus();await page.waitForTimeout(500);await page.locator('.about-tech-item').filter({hasText:'Figma'}).evaluate(el=>el.blur())}
}
await page.waitForTimeout(600);const video=page.video();await context.close();await copyFile(await video.path(),'about61-forward-reverse.webm');await writeFile('about61-recording-report.json',JSON.stringify({forwardAndReverse:true,mouseWhileScrolling:true,keyboardTechnologySelection:true,bytes:(await stat('about61-forward-reverse.webm')).size,errors},null,2));await browser.close();

clearTimeout(watchdog);process.exit(0);
