// Phase 9.2 review capture. "before" = approved Phase 9.0.2 build (artifacts/phase92/dist-before on :4174);
// "after" = Phase 9.2 build (dist on :4173). Same viewport, DPR, intro state and paused atmosphere.
// Screenshots for both builds; recordings of the Phase 9.2 build (loading screen and three route journeys, plus mobile).
import {chromium} from '@playwright/test';
import {mkdir,writeFile,rename,readdir,rm} from 'node:fs/promises';
const out='artifacts/phase92/review',report={variants:{},recordings:{}};
const variants=[['before','http://127.0.0.1:4174'],['after','http://127.0.0.1:4173']];
const gpuArgs=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu-rasterization'];
const wait=(page,ms)=>page.waitForTimeout(ms);
const seen=()=>sessionStorage.setItem('bongani-intro-seen','1');
async function homeReady(page){await page.waitForFunction(()=>document.querySelector('.home-exhibition')?.dataset.homeEngine==='webgl',null,{timeout:30000}).catch(()=>{});await wait(page,2500)}
async function idle(page){await page.waitForFunction(()=>document.documentElement.dataset.creativeEngine!=='active',null,{timeout:20000});await wait(page,1500)}
async function menuTo(page,name,frames,shot){
 await page.getByRole('button',{name:'Menu',exact:true}).click();await page.locator('.menu-overlay[data-motion="open"]').waitFor({timeout:5000});
 const t0=Date.now();await page.getByRole('link',{name,exact:true}).click();
 for(const ms of frames){const d=ms-(Date.now()-t0);if(d>0)await wait(page,d);if(shot)await shot(`${ms}`)}
 await idle(page);
}
async function scrollToSelector(page,selector){await page.evaluate(s=>{const e=document.querySelector(s);if(e)scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*.18)},selector);await wait(page,1800)}

for(const [name,base] of variants){
 const dir=`${out}/${name}`;await mkdir(dir,{recursive:true});const v=report.variants[name]={base,errors:[],shots:[]};
 const browser=await chromium.launch({args:gpuArgs});
 try{
  const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1.5});await context.addInitScript(seen);
  const page=await context.newPage();page.on('pageerror',e=>v.errors.push(e.message));
  const shot=async id=>{await page.screenshot({path:`${dir}/${id}.png`});v.shots.push(id)};
  await page.goto(base+'/');await homeReady(page);
  v.renderer=await page.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2'),d=g?.getExtension('WEBGL_debug_renderer_info');return d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):null});
  const pause=page.getByRole('button',{name:'Pause atmosphere'});if(await pause.count())await pause.click();await wait(page,600);
  await shot('type-home-hero');await page.evaluate(()=>scrollTo(0,innerHeight));await wait(page,2200);await shot('type-home-project');
  await page.evaluate(()=>scrollTo(0,0));await wait(page,1500);
  // Menu: during the opening animation, open, and hover.
  await page.getByRole('button',{name:'Menu',exact:true}).click();await wait(page,380);await shot('menu-desktop-opening');
  await page.locator('.menu-overlay[data-motion="open"]').waitFor({timeout:5000});await wait(page,300);await shot('menu-desktop');
  await page.getByRole('link',{name:'About Me',exact:true}).hover();await wait(page,500);await shot('menu-desktop-hover');
  await page.keyboard.press('Escape');await wait(page,1200);
  // Transition frames at identical times after the click (before: gold ribbons; after: slogan).
  await menuTo(page,'About Me',[700,1100,1500,1900],ms=>shot(`transition-home-about-${ms}ms`));
  await shot('type-about-hero');
  for(const [id,sel] of [['type-about-philosophy','.about-philosophy-statement'],['type-about-focus','.about-focus'],['type-about-bio','.about-bio h2'],['type-about-approach','#approach-title'],['type-about-closing','.about-closing h2']]){await scrollToSelector(page,sel);await shot(id)}
  await page.evaluate(()=>scrollTo(0,0));await wait(page,1200);
  await menuTo(page,'Expertise',[1100],ms=>shot(`transition-about-expertise-${ms}ms`));
  await shot('type-expertise-hero');await scrollToSelector(page,'.expertise-heading');await shot('type-expertise-section');
  await page.evaluate(()=>scrollTo(0,0));await wait(page,1200);
  await menuTo(page,'Home',[1100],ms=>shot(`transition-expertise-home-${ms}ms`));
  await context.close();
  // Mobile.
  const mobile=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});await mobile.addInitScript(seen);
  const m=await mobile.newPage();m.on('pageerror',e=>v.errors.push('mobile: '+e.message));
  const mshot=async id=>{await m.screenshot({path:`${dir}/${id}.png`});v.shots.push(id)};
  await m.goto(base+'/');await homeReady(m);await mshot('mobile-type-home-hero');
  await m.getByRole('button',{name:'Menu',exact:true}).click();await m.locator('.menu-overlay[data-motion="open"]').waitFor({timeout:5000});await wait(m,300);await mshot('menu-mobile');
  await m.keyboard.press('Escape');await wait(m,1200);
  await menuTo(m,'About Me',[600,900,1200],ms=>mshot(`mobile-transition-home-about-${ms}ms`));
  await mshot('mobile-type-about-hero');
  await mobile.close();
  // Tablet slogan frame.
  const tablet=await browser.newContext({viewport:{width:768,height:1024},deviceScaleFactor:2});await tablet.addInitScript(seen);
  const t=await tablet.newPage();await t.goto(base+'/');await homeReady(t);await menuTo(t,'About Me',[1300],async ms=>{await t.screenshot({path:`${dir}/tablet-transition-home-about-${ms}ms.png`});v.shots.push(`tablet-transition-home-about-${ms}ms`)});
  await tablet.close();
 }catch(e){v.errors.push('capture: '+e.message)}finally{await browser.close()}
}

// Recordings of the Phase 9.2 build.
const rec=`${out}/recordings`;await mkdir(rec,{recursive:true});
const browser=await chromium.launch({args:gpuArgs});
async function record(id,{viewport,dpr=1,mobile=false,start,steps}){
 const tmp=`${rec}/tmp-${id}`;const context=await browser.newContext({viewport,deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,recordVideo:{dir:tmp,size:viewport}});
 await context.addInitScript(seen);const page=await context.newPage();const r=report.recordings[id]={errors:[]};page.on('pageerror',e=>r.errors.push(e.message));
 try{await page.goto('http://127.0.0.1:4173'+start);if(start==='/')await homeReady(page);else await wait(page,4000);await steps(page);await wait(page,1200)}catch(e){r.errors.push(e.message)}
 await context.close();const [file]=await readdir(tmp);await rename(`${tmp}/${file}`,`${rec}/${id}.webm`);await rm(tmp,{recursive:true,force:true});r.file=`${id}.webm`;
}
try{
 await record('loading-screen-desktop',{viewport:{width:1920,height:1080},start:'/',steps:p=>menuTo(p,'About Me',[])});
 await record('home-to-about',{viewport:{width:1440,height:900},start:'/',steps:p=>menuTo(p,'About Me',[])});
 await record('about-to-expertise',{viewport:{width:1440,height:900},start:'/about',steps:p=>menuTo(p,'Expertise',[])});
 await record('expertise-to-home',{viewport:{width:1440,height:900},start:'/expertise',steps:p=>menuTo(p,'Home',[])});
 await record('loading-screen-mobile',{viewport:{width:390,height:844},dpr:2,mobile:true,start:'/',steps:p=>menuTo(p,'About Me',[])});
}finally{await browser.close()}
await writeFile(`${out}/capture-report.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,1));
