// Phase 9.0.2 before/after visual capture. "before" = pre-remediation build (artifacts/phase902/dist-before on
// :4174); "after" = current build (:4173). Identical viewport, DPR, intro state and paused atmosphere.
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const out='artifacts/phase902/visual',report={variants:{}};
const variants=[['before','http://127.0.0.1:4174'],['after','http://127.0.0.1:4173']];
const gpuArgs=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu-rasterization'];
async function settle(page,ms){await page.waitForTimeout(ms)}
async function homeReady(page){await page.waitForFunction(()=>document.querySelector('.home-exhibition')?.dataset.homeEngine==='webgl',null,{timeout:30000});await page.waitForFunction(()=>document.querySelectorAll('[data-home-surface="ready"]').length>=5,null,{timeout:30000});await settle(page,2500)}
for(const [name,base] of variants){
 const dir=`${out}/${name}`;await mkdir(dir,{recursive:true});const v=report.variants[name]={base,errors:[],shots:[]};
 const browser=await chromium.launch({args:gpuArgs});
 try{
  const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1.5,recordVideo:{dir:`${dir}/video`,size:{width:1280,height:720}}});
  await context.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
  const page=await context.newPage();page.on('pageerror',e=>v.errors.push(e.message));
  const shot=async(id)=>{await page.screenshot({path:`${dir}/${id}.png`});v.shots.push(id)};
  await page.goto(base+'/');v.renderer=await page.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2'),d=g?.getExtension('WEBGL_debug_renderer_info');return d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):'unavailable'});
  await homeReady(page);v.homeTier=await page.evaluate(()=>document.querySelector('.home-exhibition').dataset.homeTier);
  await shot('home-smoke-live');
  const pause=page.getByRole('button',{name:'Pause atmosphere'});if(await pause.count())await pause.click();await settle(page,600);
  const vh=1080;for(let k=0;k<5;k++){await page.evaluate(y=>scrollTo(0,y),k*vh);await settle(page,1400);await shot(`home-chapter-${k}`);if(k<4)for(const f of [.25,.5,.75]){await page.evaluate(y=>scrollTo(0,y),(k+f)*vh);await settle(page,1100);await shot(`home-crossfade-${k}-${Math.round(f*100)}`)}}
  await page.evaluate(()=>scrollTo(0,0));await settle(page,1200);
  // Overlay mid-transition frame (Home -> About) and settled destination.
  await page.getByRole('button',{name:'Menu',exact:true}).click();await settle(page,1200);await page.getByRole('link',{name:'About Me',exact:true}).click();await settle(page,350+900);await shot('overlay-mid-home-to-about');
  await page.waitForFunction(()=>document.documentElement.dataset.creativeEngine==='idle',null,{timeout:20000});await settle(page,1500);await shot('about-0');
  for(const f of [1,2,3,4]){await page.evaluate(y=>scrollTo(0,y),f*vh);await settle(page,1500);await shot(`about-${f}`)}
  await page.goto(base+'/expertise');await page.waitForFunction(()=>/webgl|fallback/.test(document.querySelector('.expertise-page')?.dataset.expertiseEngine||''),null,{timeout:30000});await settle(page,2000);await shot('expertise-0');
  for(const f of [1,2,3,5]){await page.evaluate(y=>scrollTo(0,y),f*vh);await settle(page,1500);await shot(`expertise-${f}`)}
  await context.close();
  const mobile=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});await mobile.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
  const m=await mobile.newPage();m.on('pageerror',e=>v.errors.push('mobile: '+e.message));
  const mshot=async(id)=>{await m.screenshot({path:`${dir}/${id}.png`});v.shots.push(id)};
  await m.goto(base+'/');await settle(m,6000);await mshot('mobile-home-0');await m.evaluate(()=>scrollTo(0,844));await settle(m,1500);await mshot('mobile-home-1');
  v.mobileEnlSource=await m.evaluate(()=>document.querySelector('#project-enl-mutual-bank img')?.currentSrc);
  await m.goto(base+'/about');await settle(m,6000);await mshot('mobile-about-0');await m.goto(base+'/expertise');await settle(m,6000);await mshot('mobile-expertise-0');
  await mobile.close();
 }catch(e){v.errors.push('capture: '+e.message)}finally{await browser.close()}
}
await writeFile(`${out}/capture-report.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,1));
