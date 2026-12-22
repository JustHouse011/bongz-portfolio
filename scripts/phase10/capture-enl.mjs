// Screenshots of the eNL case study. Usage: node scripts/phase10/capture-enl.mjs <out folder> [base url] [sizes]
import {chromium} from '@playwright/test';import {mkdir} from 'node:fs/promises';
const [,,out='artifacts/phase10/screenshots',base='http://127.0.0.1:5173',only]=process.argv;await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const sizes={desktop:[1440,900,1],tablet:[768,1024,1],mobile:[390,844,2]};
for(const [name,[width,height,scale]] of Object.entries(sizes)){
 if(only&&!only.split(',').includes(name))continue;
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:scale});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>m.type()==='error'&&errors.push(m.text()));
 await page.goto(base+'/work/enl-mutual-bank');await page.waitForFunction(()=>['webgl','fallback'].includes(document.querySelector('.case-study-page')?.dataset.caseEngine),null,{timeout:30000});
 const engine=await page.locator('.case-study-page').getAttribute('data-case-engine');
 await page.waitForTimeout(900);await page.screenshot({path:`${out}/${name}-01-outline.png`});await page.waitForTimeout(2600);await page.screenshot({path:`${out}/${name}-02-opening.png`});
 const range=await page.locator('.case-opening').evaluate(e=>e.offsetHeight-innerHeight);
 for(const [i,p] of [[3,.35],[4,.95]]){await page.evaluate(y=>scrollTo(0,y),range*p);await page.waitForTimeout(1100);await page.screenshot({path:`${out}/${name}-0${i}-scroll-${p*100}.png`})}
 const ids=['context','problem','role','strategy','decisions','scale','engineering','outcome','evaluation','reflection'];
 for(const [i,id] of ids.entries()){await page.evaluate(id=>scrollTo(0,document.getElementById(id).getBoundingClientRect().top+scrollY-100),id);await page.waitForTimeout(500);await page.screenshot({path:`${out}/${name}-${10+i}-${id}.png`})}
 // Each scene, centred and left to finish, then the state that explains it best.
 const states={'.case-facts-scene':[['without','.case-switch']],'.case-track':[['tablet','button:nth-of-type(2)']]};
 for(const [i,scene] of ['.case-paths','.case-flow','.case-credit','.case-steps','.case-facts-scene','.case-frame','.case-track','.case-ledger','.case-effort','.case-routes'].entries()){
  const file=`${out}/${name}-${20+i}-scene${scene.replace('.case','')}`;await page.locator(scene).evaluate(e=>{const r=e.getBoundingClientRect();scrollTo(0,scrollY+r.top-Math.max(90,(innerHeight-r.height)/2))});await page.waitForTimeout(scene==='.case-routes'?13500:7600);await page.screenshot({path:`${file}.png`});
  for(const [state,button] of states[scene]??[]){await page.locator(`${scene} ${button}`).first().click();await page.waitForTimeout(1500);await page.screenshot({path:`${file}-${state}.png`})}
 }
 console.log(name,engine,'overflow',await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'errors',errors);await page.close();
}
await browser.close();
