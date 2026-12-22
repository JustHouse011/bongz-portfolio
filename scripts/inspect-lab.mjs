import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('artifacts/phase75',{recursive:true});
const browser=await chromium.launch(),report=[];
for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:1000}});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('http://127.0.0.1:5173/cinematic-lab');await page.waitForSelector('.lab-ready',{timeout:60000});await page.waitForTimeout(1200);
 for(const p of [0,.48,1]){await page.evaluate(p=>scrollTo(0,(document.querySelector('main').offsetHeight-innerHeight)*p),p);await page.waitForTimeout(1000);await page.screenshot({path:`artifacts/phase75/inspect-${width}-${p}.png`});}
 report.push({width,errors,metrics:await page.evaluate(()=>document.querySelector('canvas').__labMetrics)});await page.close();
}await browser.close();await writeFile('artifacts/phase75/inspection.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
