import {chromium} from '@playwright/test';
import {copyFile} from 'node:fs/promises';
const watchdog=setTimeout(()=>{console.error('Recording startup/encoding exceeded the 45-second limit');process.exit(1)},45000);
console.log('Starting scroll recording');
const browser=await chromium.launch(),context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'expertise-recordings',size:{width:1440,height:1000}}});
const page=await context.newPage();await page.goto('http://127.0.0.1:5173/expertise');await page.waitForTimeout(3500);
for(let i=0;i<25;i++){await page.mouse.wheel(0,240);await page.waitForTimeout(300)}
await page.waitForTimeout(1800);
for(let i=0;i<20;i++){await page.mouse.wheel(0,-320);await page.waitForTimeout(220)}
await page.waitForTimeout(1500);const video=page.video();await context.close();await copyFile(await video.path(),'expertise-journey.webm');await browser.close();clearTimeout(watchdog);console.log('Saved expertise-journey.webm');
