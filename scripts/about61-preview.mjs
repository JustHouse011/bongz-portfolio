import {chromium} from '@playwright/test';
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>console.log('PAGEERROR',e.message));page.on('console',e=>{if(e.type()==='error')console.log('CONSOLE',e.text())});
await page.goto('http://127.0.0.1:5173/about');await page.waitForTimeout(5000);console.log(await page.locator('.about-page').evaluate(el=>({...el.dataset})));await page.screenshot({path:'about61-hero.png'});
for(const [i,selector] of ['.about-philosophy','.about-experience','.about-marquee','.about-fingerprint','.about-closing'].entries()){await page.locator(selector).evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY+el.clientHeight/2-innerHeight/2));await page.waitForTimeout(1400);await page.screenshot({path:`about61-state-${i+1}.png`});console.log(await page.locator('canvas').first().evaluate(c=>c.__aboutMetrics))}
await browser.close();
