import {chromium} from '@playwright/test';
import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch(),report=[];
for(const [width,height,mode] of [[1440,900,'diagnostic'],[1440,900,'cinematic'],[502,568,'cinematic'],[3840,2160,'cinematic']]){
  const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(/Bongz-hero-\d+\.webp/.test(r.url()))requests.push({url:r.url(),status:r.status()})});
  await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
  await page.goto(`http://127.0.0.1:5173/${mode==='diagnostic'?'?smokeDebug=1':''}`);await page.locator('.atmospheric-smoke[data-smoke-state="running"]').waitFor();await page.waitForTimeout(3500);
  const state=await page.evaluate(()=>{const i=document.querySelector('.hero-photo'),e=document.querySelector('.atmospheric-smoke'),c=e.querySelector('canvas');return{url:i.currentSrc,rendered:i.getBoundingClientRect().toJSON(),dpr:devicePixelRatio,mode:e.dataset.smokeMode,state:e.dataset.smokeState,metrics:{...c.__smokeMetrics},filter:getComputedStyle(i).filter,opacity:getComputedStyle(e).opacity}});
  await page.screenshot({path:`hotfix-${mode}-${width}.png`});
  await page.addStyleTag({content:'.hero-content,.hero-interface-entrance,.header,.custom-cursor,.vertical-note{visibility:hidden!important}'});
  const a=await page.screenshot();await page.waitForTimeout(2200);const b=await page.screenshot();
  const aa=await sharp(a).ensureAlpha().raw().toBuffer(),bb=await sharp(b).ensureAlpha().raw().toBuffer();let sum=0,changed=0;
  for(let j=0;j<aa.length;j+=4){let d=0;for(let k=0;k<3;k++)d+=Math.abs(aa[j+k]-bb[j+k]);sum+=d;if(d>0)changed++}
  report.push({viewport:`${width}x${height}`,...state,requests,meanPixelChange:sum/(width*height*3),changedPercent:changed/(width*height)*100,errors});await context.close();
}
await writeFile('hotfix-verification.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));await browser.close();
