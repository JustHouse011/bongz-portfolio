import {chromium} from 'playwright';

const baseURL=process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:5173';
const browser=await chromium.launch({headless:true});

const smokeContext=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'recordings',size:{width:1440,height:1000}}});
const smokePage=await smokeContext.newPage();
await smokePage.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
await smokePage.goto(baseURL,{waitUntil:'networkidle'});
await smokePage.waitForTimeout(3000);
await smokePage.waitForTimeout(15000);
await smokePage.mouse.move(980,280);
await smokePage.waitForTimeout(3000);
await smokeContext.close();

const completeContext=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:'recordings',size:{width:1440,height:1000}}});
const page=await completeContext.newPage();
await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
await page.goto(baseURL,{waitUntil:'networkidle'});
await page.waitForTimeout(2500);

for(let chapter=0;chapter<5;chapter++){
 await page.evaluate(v=>{document.documentElement.scrollTop=v*innerHeight;document.body.scrollTop=v*innerHeight},chapter);
 await page.waitForTimeout(1100);
 await page.screenshot({path:`home74-1440-state-${chapter}.png`});
 await page.waitForTimeout(900);
 if(chapter<4){
  for(const fraction of [.25,.5,.75]){
   await page.evaluate(([v,f])=>{document.documentElement.scrollTop=(v+f)*innerHeight;document.body.scrollTop=(v+f)*innerHeight},[chapter,fraction]);
   await page.waitForTimeout(420);
   await page.screenshot({path:`home74-1440-transition-${chapter}-${Math.round(fraction*100)}.png`});
  }
 }
}
await completeContext.close();
await browser.close();
