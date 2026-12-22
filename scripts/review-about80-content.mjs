import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch(),page=await browser.newPage({reducedMotion:'reduce'}),report={errors:[],layouts:[]};page.on('pageerror',e=>report.errors.push(e.message));
try{await page.goto('http://127.0.0.1:5173/about');await page.evaluate(()=>document.fonts.ready);
 for(const [width,height]of [[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[360,800]]){
  await page.setViewportSize({width,height});await page.locator('#technology').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY));await page.waitForTimeout(300);await page.screenshot({path:`artifacts/phase80/content-${width}-${height}.png`});const result=await page.evaluate(()=>{const h=document.querySelector('.about-bio h2'),s=getComputedStyle(h),tools=document.querySelector('.about-tooling').getBoundingClientRect(),lines=[...h.querySelectorAll('span')].map(e=>e.getBoundingClientRect());return{width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,fontSize:s.fontSize,fontWeight:s.fontWeight,fontFamily:s.fontFamily,columns:getComputedStyle(document.querySelector('.about-tech-grid')).gridTemplateColumns.split(' ').length,headingRight:Math.max(...lines.map(b=>b.right)),toolsLeft:tools.x}});report.layouts.push(result);
 }
 await writeFile('artifacts/phase80/responsive-review.json',JSON.stringify(report,null,2));if(report.errors.length||report.layouts.some(r=>r.overflow||r.width>600&&r.headingRight>=r.toolsLeft))throw Error('Responsive review failed');console.log(JSON.stringify(report));
}finally{await browser.close()}
