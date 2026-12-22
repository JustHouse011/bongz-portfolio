import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('artifacts/phase76',{recursive:true});const browser=await chromium.launch(),errors=[];
try{
const page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await page.goto('http://127.0.0.1:5173/cinematic-studio');await page.waitForSelector('[data-studio=ready]');await page.waitForTimeout(3200);
for(const p of [0,.25,.5,.75,1]){await page.evaluate(p=>scrollTo(0,(document.querySelector('main').offsetHeight-innerHeight)*p),p);await page.waitForTimeout(400);await page.screenshot({path:`artifacts/phase76/inspect-desktop-${p}.png`})}
await page.locator('.studio-review summary').click();await page.getByLabel('Rendering quality',{exact:true}).selectOption('balanced');await page.waitForSelector('[data-product-mode=webgl]');await page.waitForTimeout(500);await page.locator('.studio-review summary').click();await page.screenshot({path:'artifacts/phase76/inspect-desktop-balanced.png'});
await page.setViewportSize({width:390,height:844});for(const p of [0,1]){await page.evaluate(p=>scrollTo(0,(document.querySelector('main').offsetHeight-innerHeight)*p),p);await page.waitForTimeout(500);await page.screenshot({path:`artifacts/phase76/inspect-mobile-${p}.png`})}
const metrics=await page.evaluate(()=>document.querySelector('main').__studioMetrics);await page.close();await writeFile('artifacts/phase76/inspection.json',JSON.stringify({errors,metrics},null,2));console.log(JSON.stringify({errors,metrics:{quality:metrics.quality,contextCount:metrics.contextCount,drawCalls:metrics.drawCalls,triangles:metrics.triangles}},null,2));
}finally{await browser.close()}
