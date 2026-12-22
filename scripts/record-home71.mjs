import {chromium} from 'playwright';

const baseURL=process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:5173';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'recordings',size:{width:1440,height:1000}}});
const page=await context.newPage();
await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
await page.goto(baseURL,{waitUntil:'networkidle'});
await page.waitForTimeout(2500);

for(let chapter=0;chapter<5;chapter++){
 await page.evaluate(v=>{document.documentElement.scrollTop=v*innerHeight;document.body.scrollTop=v*innerHeight},chapter);
 await page.waitForTimeout(900);
 await page.screenshot({path:`home71-1440-state-${chapter}.png`});
 if(chapter<4){
  for(const fraction of [.25,.5,.75]){
   await page.evaluate(([v,position])=>{document.documentElement.scrollTop=v*innerHeight+position*innerHeight;document.body.scrollTop=v*innerHeight+position*innerHeight},[chapter,fraction]);
   await page.waitForTimeout(500);
   await page.screenshot({path:`home71-1440-transition-${chapter}-${Math.round(fraction*100)}.png`});
  }
 }
}

for(const fraction of [.75,.5,.25]){
 await page.evaluate(v=>{document.documentElement.scrollTop=4*innerHeight-v*innerHeight;document.body.scrollTop=4*innerHeight-v*innerHeight},fraction);
 await page.waitForTimeout(700);
 await page.screenshot({path:`home71-1440-reverse-${Math.round(fraction*100)}.png`});
}

await context.close();
await browser.close();
