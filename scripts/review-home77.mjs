import {chromium} from '@playwright/test';
import {writeFile,readFile,mkdir} from 'node:fs/promises';
import sharp from 'sharp';
const dir='artifacts/phase77';await mkdir(dir,{recursive:true});
const browser=await chromium.launch(),report={errors:[],frames:[],responsive:[],wheel:[]};
const context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:`${dir}/video`,size:{width:1440,height:1000}}});
const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
async function at(p,wait=250){await page.evaluate(p=>scrollTo(0,p*innerHeight),p);await page.waitForTimeout(wait)}
async function travel(to,duration){await page.evaluate(async({to,duration})=>{const from=scrollY,target=to*innerHeight,start=performance.now();await new Promise(resolve=>{function frame(now){const p=Math.min(1,(now-start)/duration);scrollTo(0,from+(target-from)*p);if(p<1)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)})},{to,duration})}
try{
 await page.goto('http://127.0.0.1:5173/');await page.waitForTimeout(16000);
 if(await page.getByRole('button',{name:'Skip intro'}).isVisible())await page.getByRole('button',{name:'Skip intro'}).click();
 await page.waitForFunction(()=>document.querySelector('.home-animation-engine canvas')?.__homeMetrics.loaded===5);await at(0,2200);
 await page.screenshot({path:`${dir}/entrance-settled.png`});await page.waitForTimeout(21000);await page.screenshot({path:`${dir}/idle-21-seconds.png`});
 // Video overhead is intentionally excluded from audit-home77 measurements.
 for(let chapter=0;chapter<4;chapter++){
  await travel(chapter+1,2400);
  for(const p of [.25,.5,.75,1]){
   await at(chapter+p);await page.screenshot({path:`${dir}/forward-${chapter}-${p*100}.png`});
   report.frames.push(await page.evaluate(({chapter,p})=>({chapter,p,direction:'forward',scroll:scrollY,groups:[...document.querySelectorAll('.home-exhibition>section')].slice(chapter,chapter+2).map(s=>[...s.querySelectorAll('.character-editorial,.heading-line-content,.heading-word')].filter(e=>e.style.transform).map(e=>({transform:e.style.transform,opacity:e.style.opacity})))}),{chapter,p}));
  }
 }
 await travel(0,1600);await travel(4,1000);await travel(0,1400);
 for(const p of [.2,.7,.35,.8,.25]){await travel(p,350);const b=await page.locator('#home .interactive-character').first().boundingBox();if(b)await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(120)}
 for(let chapter=3;chapter>=0;chapter--)for(const p of [1,.75,.5,.25]){
  await at(chapter+p);await page.screenshot({path:`${dir}/reverse-${chapter}-${p*100}.png`});
  report.frames.push(await page.evaluate(({chapter,p})=>({chapter,p,direction:'reverse',scroll:scrollY,groups:[...document.querySelectorAll('.home-exhibition>section')].slice(chapter,chapter+2).map(s=>[...s.querySelectorAll('.character-editorial,.heading-line-content,.heading-word')].filter(e=>e.style.transform).map(e=>({transform:e.style.transform,opacity:e.style.opacity})))}),{chapter,p}));
 }
 await at(0,600);await page.mouse.move(1400,50);await page.waitForTimeout(1000);
 await page.addStyleTag({content:'.home-exhibition{--heading-shadow-strength:0!important}'});await page.screenshot({path:`${dir}/shadow-off.png`});await page.addStyleTag({content:'.home-exhibition{--heading-shadow-strength:1!important}'});await page.screenshot({path:`${dir}/shadow-on.png`});
 for(const delta of [700,-700]){await page.waitForTimeout(700);const start=await page.evaluate(()=>({time:performance.now(),y:scrollY}));await page.mouse.wheel(0,delta);await page.waitForFunction(y=>Math.abs(scrollY-y)>1,start.y);report.wheel.push({delta,...await page.evaluate(start=>({responseMs:performance.now()-start.time,displacement:scrollY-start.y}),start)});}
 await at(0);await writeFile(`${dir}/visual-review.json`,JSON.stringify(report,null,2));const video=page.video();await page.close();await video.saveAs(`${dir}/homepage-journey.webm`);await context.close();
 for(const [name,width,height]of [['laptop',1280,720],['tablet',768,1024],['mobile',390,844]]){
  const c=await browser.newContext({viewport:{width,height},isMobile:name==='mobile',hasTouch:name==='mobile'}),p=await c.newPage();await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));p.on('pageerror',e=>report.errors.push(e.message));await p.goto('http://127.0.0.1:5173/');await p.waitForTimeout(2200);
  for(let chapter=0;chapter<5;chapter++){await p.evaluate(i=>scrollTo(0,i*innerHeight),chapter);await p.waitForTimeout(500);await p.screenshot({path:`${dir}/${name}-${chapter}.png`});report.responsive.push(await p.evaluate(({name,chapter})=>({name,chapter,overflow:document.documentElement.scrollWidth-innerWidth,headings:[...document.querySelectorAll('h1,h2')].length}),{name,chapter}));}await c.close();
 }
 for(const phase of ['before','after'])await sharp(await readFile(`${dir}/${phase}-hero.png`)).extract({left:500,top:60,width:420,height:350}).toFile(`${dir}/${phase}-head-closeup.png`);
 await writeFile(`${dir}/visual-review.json`,JSON.stringify(report,null,2));console.log(JSON.stringify({errors:report.errors,frames:report.frames.length,responsive:report.responsive,wheel:report.wheel}));
}finally{await browser.close()}
