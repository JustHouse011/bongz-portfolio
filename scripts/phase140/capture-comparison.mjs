import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
const browser=await chromium.launch(),report=[];
for(const [label,port] of [['before-verified',5169],['after-verified',5173]]){
 mkdirSync(`docs/phase140/${label}`,{recursive:true});
 const context=await browser.newContext({reducedMotion:'reduce'});
 await context.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
 for(const width of [1440,390])for(const route of ['/','/about','/expertise','/work/enl-mutual-bank','/work/ezitransact','/work/enl-qalo-crm']){
  const page=await context.newPage();await page.setViewportSize({width,height:width===390?844:900});
  await page.goto(`http://127.0.0.1:${port}${route}`,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  if(route==='/about')await page.waitForFunction(()=>document.querySelector('.about-page')?.dataset.aboutEngine!=='loading');
  await page.waitForTimeout(1200);
  const name=route.replaceAll('/','-')||'home';const path=`docs/phase140/${label}/${width}${name}.png`;await page.screenshot({path});report.push({label,route,width,path});
  if(route.startsWith('/work/')){let chapter=page.locator('#challenge,#context').first();if(!await chapter.count())chapter=page.locator('.case-section').nth(1);const chapterId=await chapter.getAttribute('id');await chapter.evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-110));await page.waitForTimeout(1300);const path=`docs/phase140/${label}/${width}${name}-editorial.png`;await page.screenshot({path});report.push({label,route,width,chapter:chapterId,path});}
  await page.close();
 }
 await context.close();
}
await browser.close();writeFileSync('docs/phase140/comparison-captures.json',JSON.stringify({baseline:'9c152b4',report},null,2));console.log(`${report.length} equivalent prepared captures saved.`);
