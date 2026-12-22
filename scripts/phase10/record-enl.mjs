// Records the journey from the homepage card into the case study. Usage: node scripts/phase10/record-enl.mjs <out folder> [base url]
import {chromium} from '@playwright/test';import {mkdir,rename} from 'node:fs/promises';
const [,,out='artifacts/phase10',base='http://127.0.0.1:5173']=process.argv;await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
 const context=await browser.newContext({viewport:{width,height},recordVideo:{dir:out,size:{width,height}}}),page=await context.newPage();
 await page.addInitScript(()=>{sessionStorage.setItem('bongani-intro-seen','1');window.__frames=[];let last=0;const tick=now=>{if(last)window.__frames.push(now-last);last=now;requestAnimationFrame(tick)};requestAnimationFrame(tick)});
 await page.goto(base);await page.waitForFunction(()=>document.querySelector('.home-exhibition')?.dataset.homeEngine,null,{timeout:20000});await page.waitForTimeout(1200);
 await page.getByRole('link',{name:'Explore featured projects'}).click();await page.waitForTimeout(3200);
 await page.locator('#project-enl-mutual-bank').getByRole('link',{name:'VIEW CASE STUDY'}).click();
 await page.waitForURL('**/work/enl-mutual-bank');await page.waitForFunction(()=>document.documentElement.dataset.creativeEngine==='idle',null,{timeout:20000});await page.waitForTimeout(4200);
 const wheel=async(distance,step=38,pause=16)=>{for(let y=0;Math.abs(y)<Math.abs(distance);y+=step*Math.sign(distance)){await page.mouse.wheel(0,step*Math.sign(distance));await page.waitForTimeout(pause)}await page.waitForTimeout(700)};
 const range=await page.locator('.case-opening').evaluate(e=>e.offsetHeight-innerHeight);await page.mouse.move(width*.5,height*.5);
 await page.evaluate(()=>{window.__frames.length=0});await wheel(range);
 const frames=await page.evaluate(()=>[...window.__frames].sort((a,b)=>a-b));console.log(name,'opening scroll: median frame',frames[Math.floor(frames.length/2)].toFixed(1),'ms, 95th',frames[Math.floor(frames.length*.95)].toFixed(1),'ms, worst',frames.at(-1).toFixed(1),'ms, frames',frames.length);
 // Every chapter at reading pace: the scene arrives by scrolling, plays, then answers one press.
 await page.evaluate(()=>{window.__frames.length=0});
 const press={'.case-paths':null,'.case-steps':null,'.case-facts-scene':'.case-switch','.case-frame':'button:nth-of-type(5)'};
 for(const [scene,hold] of [['.case-paths',3200],['.case-flow',2600],['.case-credit',1800],['.case-effort',6800],['.case-steps',6000],['.case-facts-scene',4200],['.case-frame',5200],['.case-track',4800],['.case-routes',name==='desktop'?13000:600],['.case-ledger',1600]]){
  const away=()=>page.locator(scene).evaluate(e=>{const r=e.getBoundingClientRect();return r.top-Math.max(90,(innerHeight-r.height)/2)});
  // Let the smooth scroll settle, skip most of the text, then arrive slowly and correct the last few pixels.
  await page.waitForTimeout(900);let distance=await away();
  if(distance>height){await page.evaluate(y=>scrollTo(0,scrollY+y),distance-height*.8);await page.waitForTimeout(500);distance=await away()}
  await wheel(distance,26);await page.waitForTimeout(500);distance=await away();if(Math.abs(distance)>40)await wheel(distance,20);await page.waitForTimeout(hold);
  if(press[scene]){await page.locator(`${scene} ${press[scene]}`).first().click();await page.waitForTimeout(2000)}
 }
 const all=await page.evaluate(()=>[...window.__frames].sort((a,b)=>a-b));console.log(name,'all scenes: median frame',all[Math.floor(all.length/2)].toFixed(1),'ms, 95th',all[Math.floor(all.length*.95)].toFixed(1),'ms, 99th',all[Math.floor(all.length*.99)].toFixed(1),'ms, worst',all.at(-1).toFixed(1),'ms, frames',all.length);
 await wheel(height*.9,20);await page.waitForTimeout(1500);
 const video=page.video();await context.close();await rename(await video.path(),`${out}/enl-${name}.webm`);
}
await browser.close();
