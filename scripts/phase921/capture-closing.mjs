// Phase 9.2.1 About closing capture. "before" = Phase 9.2 build (artifacts/phase921/dist-before on :4174);
// "after" = Phase 9.2.1 build (dist on :4173). Captures the settled closing section and its heading at full
// device resolution, an unsplit-text reference of the same heading, and a forward/reverse scroll recording.
import {chromium} from '@playwright/test';
import {mkdir,writeFile,rename,readdir,rm} from 'node:fs/promises';
const out='artifacts/phase921/review',report={variants:{},reference:{},recording:{}};
const gpuArgs=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu-rasterization'];
const sizes=[{w:1920,h:1080,dpr:1},{w:1440,h:900,dpr:1.5},{w:1280,h:720,dpr:1},{w:768,h:1024,dpr:2,tablet:true},{w:390,h:844,dpr:3,mobile:true}];
const seen=()=>sessionStorage.setItem('bongani-intro-seen','1');
async function settleAtClosing(page){
 await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(2500);
 await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(2800);
 await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(1200);
}
const browser=await chromium.launch({args:gpuArgs});
try{
 for(const [name,base] of [['before','http://127.0.0.1:4174'],['after','http://127.0.0.1:4173']]){
  const dir=`${out}/${name}`;await mkdir(dir,{recursive:true});const v=report.variants[name]={base,errors:[],shots:[]};
  for(const s of sizes){
   const context=await browser.newContext({viewport:{width:s.w,height:s.h},deviceScaleFactor:s.dpr,isMobile:!!s.mobile,hasTouch:!!s.mobile});await context.addInitScript(seen);
   const page=await context.newPage();page.on('pageerror',e=>v.errors.push(`${s.w}: ${e.message}`));
   try{
    await page.goto(base+'/about');await settleAtClosing(page);
    const id=`${s.w}x${s.h}`;await page.screenshot({path:`${dir}/closing-${id}.png`});
    const heading=page.locator('.about-closing h2');await heading.screenshot({path:`${dir}/heading-${id}.png`});v.shots.push(id);
    if(name==='after'){
     // Unsplit reference: the same heading with its glyph spans replaced by plain text, nothing else changed.
     const transforms=await page.evaluate(()=>[...document.querySelectorAll('.about-closing-char')].filter(c=>{const t=getComputedStyle(c).transform;return t!=='none'&&t!=='matrix(1, 0, 0, 1, 0, 0)'}).length);
     await page.evaluate(()=>{for(const part of document.querySelectorAll('.about-closing-part'))part.textContent=part.textContent.replace(/ /g,' ')});
     await page.waitForTimeout(300);await heading.screenshot({path:`${dir}/heading-unsplit-${id}.png`});
     report.reference[id]={charsWithResidualTransform:transforms};
    }
   }catch(e){v.errors.push(`${s.w}: ${e.message}`)}
   await context.close();
  }
 }
 // Recording: forward and reverse scrolling through the closing reveal (Phase 9.2.1 build).
 const rec=`${out}/recordings`,tmp=`${rec}/tmp`;await mkdir(tmp,{recursive:true});
 const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:tmp,size:{width:1440,height:900}}});await context.addInitScript(seen);
 const page=await context.newPage();const r=report.recording;r.errors=[];page.on('pageerror',e=>r.errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:4173/about');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(2500);
  const start=await page.evaluate(()=>document.querySelector('.about-closing').getBoundingClientRect().top+scrollY-innerHeight*1.5);
  await page.evaluate(y=>scrollTo(0,y),start);await page.waitForTimeout(1500);await page.mouse.move(720,450);
  for(const dir of [1,-1,1]){for(let i=0;i<34;i++){await page.mouse.wheel(0,dir*60);await page.waitForTimeout(70)}await page.waitForTimeout(1300)}
 }catch(e){r.errors.push(e.message)}
 await context.close();const [file]=await readdir(tmp);await rename(`${tmp}/${file}`,`${rec}/closing-forward-reverse.webm`);await rm(tmp,{recursive:true,force:true});r.file='closing-forward-reverse.webm';
}finally{await browser.close()}
await writeFile(`${out}/capture-report.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,1));
