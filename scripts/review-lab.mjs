import {chromium} from '@playwright/test';
import {mkdir,copyFile,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const dir='artifacts/phase75';await mkdir(dir,{recursive:true});const browser=await chromium.launch(),report={errors:[],runs:[],performance:[]};
async function scroll(page,to,duration=2600){await page.evaluate(async({to,duration})=>{const start=performance.now(),from=scrollY,max=document.querySelector('main').offsetHeight-innerHeight;await new Promise(resolve=>{function frame(){const t=Math.min(1,(performance.now()-start)/duration),e=t*t*(3-2*t);scrollTo(0,from+(max*to-from)*e);if(t<1)requestAnimationFrame(frame);else resolve()}frame()})},{to,duration});await page.waitForTimeout(450)}
const state=page=>page.evaluate(()=>({wall:performance.now(),...document.querySelector('canvas').__labMetrics,overflow:document.documentElement.scrollWidth>innerWidth}));
for(const mode of ['dolly','portal','assembly']){
 const context=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:`${dir}/raw`,size:{width:1008,height:700}}}),page=await context.newPage();
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});await page.goto('http://127.0.0.1:5173/cinematic-lab');await page.waitForSelector('.lab-ready',{timeout:60000});await page.getByRole('button',{name:{dolly:'A / Dolly',portal:'B / Portal',assembly:'C / Assembly'}[mode],exact:true}).click();await page.waitForTimeout(800);
 await page.screenshot({path:`${dir}/${mode}-desktop-hero.png`});
 if(mode==='dolly'){
  const a=await state(page),first=await page.screenshot();await page.waitForTimeout(15500);const last=await page.screenshot({path:`${dir}/hero-idle-15s.png`}),b=await state(page);
  const x=await sharp(first).removeAlpha().raw().toBuffer(),y=await sharp(last).removeAlpha().raw().toBuffer();let changed=0;for(let i=0;i<x.length;i+=3)if(Math.abs(x[i]-y[i])>5)changed++;
  report.performance.push({stage:'hero-idle',seconds:(b.wall-a.wall)/1000,fps:(b.frames-a.frames)/((b.wall-a.wall)/1000),callbackMs:(b.cpuMs-a.cpuMs)/(b.frames-a.frames),changedPixels:changed,renderer:b.renderer,software:b.software,pixelRatio:b.pixelRatio,drawCalls:b.drawCalls,triangles:b.triangles});
 }
 for(const p of [.28,.5,.72,1]){await scroll(page,p,1300);await page.screenshot({path:`${dir}/${mode}-desktop-forward-${p}.png`})}
 const a=await state(page);await page.waitForTimeout(mode==='dolly'?10000:1800);const b=await state(page);report.performance.push({stage:`${mode}-settled`,seconds:(b.wall-a.wall)/1000,fps:(b.frames-a.frames)/((b.wall-a.wall)/1000),callbackMs:(b.cpuMs-a.cpuMs)/(b.frames-a.frames),renderer:b.renderer,software:b.software,drawCalls:b.drawCalls,triangles:b.triangles});
 await scroll(page,.5,2200);await page.screenshot({path:`${dir}/${mode}-desktop-reverse-mid.png`});await scroll(page,0,2600);await page.screenshot({path:`${dir}/${mode}-desktop-return.png`});report.runs.push({mode,width:1440,...await state(page)});
 const video=page.video();await context.close();await copyFile(await video.path(),`${dir}/${mode}-forward-reverse.webm`);
}
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,recordVideo:{dir:`${dir}/raw`,size:{width:390,height:844}}}),page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));await page.goto('http://127.0.0.1:5173/cinematic-lab');await page.waitForSelector('.lab-ready',{timeout:60000});await page.waitForTimeout(700);await page.screenshot({path:`${dir}/mobile-hero.png`});
for(const mode of ['dolly','portal','assembly']){await page.getByRole('button',{name:{dolly:'A / Dolly',portal:'B / Portal',assembly:'C / Assembly'}[mode],exact:true}).click();await scroll(page,.5);await page.screenshot({path:`${dir}/${mode}-mobile-mid.png`});await scroll(page,1);await page.screenshot({path:`${dir}/${mode}-mobile-enl.png`});report.runs.push({mode,width:390,...await state(page)});await scroll(page,0)}
const video=page.video();await context.close();await copyFile(await video.path(),`${dir}/mobile-comparison.webm`);
const settled=await browser.newContext({viewport:{width:1440,height:1000},recordVideo:{dir:`${dir}/raw`,size:{width:1008,height:700}}}),stage=await settled.newPage();await stage.goto('http://127.0.0.1:5173/cinematic-lab');await stage.waitForSelector('.lab-ready',{timeout:60000});await scroll(stage,1,500);await stage.waitForTimeout(12000);await stage.screenshot({path:`${dir}/enl-settled.png`});const stageVideo=stage.video();await settled.close();await copyFile(await stageVideo.path(),`${dir}/enl-settled.webm`);
await browser.close();await writeFile(`${dir}/verification.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
