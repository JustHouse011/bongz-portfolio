import {chromium} from '@playwright/test';import {writeFileSync} from 'node:fs';
const browser=await chromium.launch(),report=[];
for(const width of [1440,390])for(const route of ['/','/about','/expertise','/work/enl-mutual-bank','/work/ezitransact','/work/enl-qalo-crm']){
 const page=await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'});
 await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto('http://127.0.0.1:5173'+route,{waitUntil:'networkidle'});
 const name=route.replaceAll('/','-')||'home';await page.screenshot({path:`docs/phase140/before/${width}${name}.png`});
 report.push({route,width,...await page.evaluate(()=>({font:getComputedStyle(document.body).fontFamily,gold:getComputedStyle(document.documentElement).getPropertyValue('--gold').trim(),heading:document.querySelector('h1')?{font:getComputedStyle(document.querySelector('h1')).fontFamily,size:getComputedStyle(document.querySelector('h1')).fontSize,weight:getComputedStyle(document.querySelector('h1')).fontWeight}:null,overflow:document.documentElement.scrollWidth>innerWidth}))});
 const editorial=page.locator('.case-section[data-tone=paper],.case-section[data-tone=warm]').first();if(await editorial.count()){await editorial.scrollIntoViewIfNeeded();await page.screenshot({path:`docs/phase140/before/${width}${name}-editorial.png`})}
 await page.close();
}
await browser.close();writeFileSync('docs/phase140/before/computed.json',JSON.stringify(report,null,2));console.log('Before captures and computed typography saved for six main routes at two sizes.');
