import {chromium} from 'playwright';

const baseURL=process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:5173';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'recordings',size:{width:1440,height:1000}}});
const page=await context.newPage();
await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
await page.goto(baseURL,{waitUntil:'networkidle'});
await page.waitForTimeout(2500);

await page.evaluate(()=>{document.documentElement.scrollTop=0;document.body.scrollTop=0});
await page.waitForTimeout(1000);
await page.screenshot({path:'home72-smoke-start.png'});
await page.waitForTimeout(5000);
await page.screenshot({path:'home72-smoke-5s.png'});
await page.waitForTimeout(5000);
await page.screenshot({path:'home72-smoke-10s.png'});

for(let chapter=0;chapter<5;chapter++){
 await page.evaluate(v=>{document.documentElement.scrollTop=v*innerHeight;document.body.scrollTop=v*innerHeight},chapter);
 await page.waitForTimeout(1100);
 await page.screenshot({path:`home72-1440-state-${chapter}.png`});
 await page.waitForTimeout(4000);
 await page.screenshot({path:`home72-1440-settle-${chapter}.png`});
 for(const fraction of [.25,.5,.75]){
  if(chapter<4){
   await page.evaluate(([v,f])=>{document.documentElement.scrollTop=(v+f)*innerHeight;document.body.scrollTop=(v+f)*innerHeight},[chapter,fraction]);
   await page.waitForTimeout(450);
   await page.screenshot({path:`home72-1440-transition-${chapter}-${Math.round(fraction*100)}.png`});
  }
 }
}

await context.close();
await browser.close();
