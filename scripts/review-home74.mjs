import {chromium} from '@playwright/test';
import {mkdir,copyFile,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const dir='artifacts/phase74';await mkdir(dir,{recursive:true});const browser=await chromium.launch(),report={errors:[],viewports:[],idle:null};
for(const [width,height]of [[1440,1000],[390,844]]){
 const context=await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<700,recordVideo:{dir:`${dir}/raw-after`,size:width<700?{width:390,height:844}:{width:960,height:666}}}),page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 if(width<700)await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
 await page.goto('http://127.0.0.1:5173/');await page.waitForFunction(()=>document.querySelector('.home-animation-engine canvas')?.__homeMetrics.loaded===5,{},{timeout:30000});await page.waitForTimeout(1000);
 const state=()=>page.evaluate(()=>{const smoke=document.querySelector('.atmospheric-smoke canvas'),home=document.querySelector('.home-animation-engine canvas');return{at:performance.now(),smoke:{...smoke.__smokeMetrics},home:{...home.__homeMetrics},frame:home.__homeEntries[0].uniforms.uPhotoRect.value.toArray(),text:document.querySelector('.hero-content').getBoundingClientRect().toJSON(),overflow:document.documentElement.scrollWidth>innerWidth}});
 const a=await state(),first=await page.screenshot({path:`${dir}/after-${width}-hero.png`});
 if(width>700){await page.waitForTimeout(15000);const last=await page.screenshot({path:`${dir}/after-idle-15s.png`}),b=await state(),x=await sharp(first).raw().toBuffer(),y=await sharp(last).raw().toBuffer();let changed=0;for(let i=0;i<x.length;i+=3)if(Math.abs(x[i]-y[i])>5)changed++;report.idle={seconds:(b.at-a.at)/1000,frames:b.smoke.frames-a.smoke.frames,shaderSeconds:b.smoke.time-a.smoke.time,changedPixelsOver5:changed,fps:+((b.smoke.frames-a.smoke.frames)/((b.at-a.at)/1000)).toFixed(2),callbackMilliseconds:(b.smoke.cpuMilliseconds-a.smoke.cpuMilliseconds)/(b.smoke.frames-a.smoke.frames),renderer:b.smoke.renderer,buffer:[b.smoke.width,b.smoke.height]};await page.mouse.move(1140,380,{steps:12});await page.waitForTimeout(900);await page.mouse.move(980,650,{steps:12});await page.waitForTimeout(700);await page.screenshot({path:`${dir}/after-mouse.png`})}
 report.viewports.push({width,height,...await state()});
 for(const chapter of [1,2,3,4]){await page.evaluate(c=>scrollTo(0,c*innerHeight),chapter);await page.waitForTimeout(650);await page.screenshot({path:`${dir}/after-${width}-chapter-${chapter}.png`})}
 for(const chapter of [3,2,1,0]){await page.evaluate(c=>scrollTo(0,(c+.5)*innerHeight),chapter);await page.waitForTimeout(450);await page.screenshot({path:`${dir}/after-${width}-reverse-${chapter}.png`})}
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(700);await page.mouse.wheel(0,height*1.7);await page.waitForTimeout(1100);await page.mouse.wheel(0,-height*1.7);await page.waitForTimeout(1100);
 const video=page.video();await context.close();await copyFile(await video.path(),`${dir}/${width>700?'after-entrance-idle-mouse-scroll':'after-mobile'}.webm`);
}
await browser.close();await writeFile(`${dir}/verification.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
