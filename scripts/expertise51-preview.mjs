import {chromium} from '@playwright/test';
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await page.goto('http://127.0.0.1:5173/expertise');await page.waitForTimeout(4500);
console.log(await page.locator('.expertise-page').evaluate(el=>({engine:el.dataset.expertiseEngine,error:el.dataset.expertiseError,height:el.scrollHeight})));
console.log(await page.locator('.expertise-canvas canvas').evaluate(c=>c.__expertiseMetrics));
await page.screenshot({path:'expertise-51-hero.png'});console.log(errors);await browser.close();
