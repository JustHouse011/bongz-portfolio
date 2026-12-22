// Phase 9.3.1 evidence: the mobile My Approach sequence (sticky illustration band) at representative phone sizes,
// reduced motion, recordings, and a desktop/tablet regression comparison with the accepted Phase 9.3 measurements.
// Stage-indexed screenshots and comparisons use the development server (:5173, which exposes scene metrics);
// recordings use the production build (:4173).
import {chromium} from '@playwright/test';
import {mkdir,writeFile,readFile,rename,readdir,rm} from 'node:fs/promises';
const out='artifacts/phase931/review',report={mobile:{},reduced:{},desktopTablet:{},recordings:{}};
const gpuArgs=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu-rasterization'];
const seen=()=>sessionStorage.setItem('bongani-intro-seen','1');
await mkdir(`${out}/screens`,{recursive:true});
const seek=(page,p)=>page.evaluate(p=>{const g=document.querySelector('.about-approach-grid'),top=g.getBoundingClientRect().top+scrollY;scrollTo(0,top-innerHeight+p*(g.offsetHeight+innerHeight))},p);
const read=page=>page.evaluate(()=>{const c=document.querySelector('.about-animation-engine canvas'),a=document.querySelector('.about-approach-art').getBoundingClientRect(),h=document.querySelector('.about-principle[data-active="true"] h3');return{stage:+c.__aboutMetrics.approachProgress.toFixed(3),artTop:+a.top.toFixed(1),artBottom:+a.bottom.toFixed(1),activeHeadingTop:h?+h.getBoundingClientRect().top.toFixed(1):null,closingTop:+document.querySelector('.about-closing').getBoundingClientRect().top.toFixed(1),position:getComputedStyle(document.querySelector('.about-approach-art')).position}});
const browser=await chromium.launch({args:gpuArgs});
try{
 for(const [w,h] of [[360,740],[390,844],[430,932]]){
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:3,isMobile:true,hasTouch:true});await context.addInitScript(seen);const page=await context.newPage();
  const r=report.mobile[`${w}x${h}`]={samples:[],shots:[],errors:[]};page.on('pageerror',e=>r.errors.push(e.message));
  try{
   await page.goto('http://127.0.0.1:5173/about');await page.waitForFunction(()=>document.querySelector('.about-page')?.dataset.aboutEngine==='webgl',null,{timeout:30000});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(2500);
   for(let p=0;p<=1.2001;p+=.025){await seek(page,p);await page.waitForTimeout(260);r.samples.push({p:+p.toFixed(3),...await read(page)})}
   // Screens: entering, each stage while held, release, next section; then reverse.
   const pick=(test)=>r.samples.find(test)?.p;
   const plan=[['1-entering',pick(s=>s.artTop<h*.7&&s.artTop>120)],['2-understand',[...r.samples].reverse().find(s=>s.stage<.15&&s.artTop>=0&&s.artBottom<=h)?.p],['3-design',pick(s=>s.stage>.95)],['4-engineer',pick(s=>s.stage>1.95)],['5-measure',pick(s=>s.stage>2.95)],['6-released',pick(s=>s.artTop<0&&s.artBottom>0)],['7-next-section',pick(s=>s.closingTop<h*.6)],['8-reverse-engineer',pick(s=>s.stage>1.95)]];
   for(const [id,p] of plan){if(p===undefined){r.errors.push(`no sample for ${id}`);continue}await seek(page,p);await page.waitForTimeout(900);const file=`mobile-${w}x${h}-${id}.png`;await page.screenshot({path:`${out}/screens/${file}`});r.shots.push({id,p,...await read(page),file})}
  }catch(e){r.errors.push(e.message)}
  await context.close();
 }
 {const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,reducedMotion:'reduce'});await context.addInitScript(seen);const page=await context.newPage();
  try{await page.goto('http://127.0.0.1:5173/about');await page.waitForTimeout(4000);await seek(page,.55);await page.waitForTimeout(900);report.reduced={...await read(page)};await page.screenshot({path:`${out}/screens/mobile-390x844-reduced-motion.png`})}catch(e){report.reduced.error=e.message}
  await context.close()}
 // Desktop and tablet: projected cube positions must equal the accepted Phase 9.3 measurements.
 const accepted=JSON.parse(await readFile('artifacts/phase93/review/measurements.json','utf8')).measurements;
 for(const [label,viewport] of [['desktop-1440x900',{width:1440,height:900}],['tablet-768x1024',{width:768,height:1024}]]){
  const context=await browser.newContext({viewport});await context.addInitScript(seen);const page=await context.newPage();const rows=report.desktopTablet[label]=[];
  try{
   await page.goto('http://127.0.0.1:5173/about?scrollDebug=1&markers=0');await page.waitForFunction(()=>document.querySelector('.about-page')?.dataset.aboutEngine==='webgl',null,{timeout:30000});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(2500);
   for(const name of ['portrait','cube'])for(const p of [0,.25,.5,.75,1]){
    await page.evaluate(({name,p})=>{const H=innerHeight,el=document.querySelector(name==='portrait'?'.about-nerd-visual':'.about-approach-grid'),top=el.getBoundingClientRect().top+scrollY,hh=el.offsetHeight;scrollTo(0,top+hh/2-(H+hh/2-p*(H+hh)))},{name,p});await page.waitForTimeout(650);
    const y=await page.evaluate(name=>document.querySelector('.about-animation-engine canvas').__spatialAudit.sample()[name].screen.y,name);
    const before=accepted[label][name].find(x=>x.direction==='forward'&&x.progress===p).projectedY;rows.push({name,progress:p,phase93:before,phase931:+y.toFixed(2),difference:+(y-before).toFixed(2)});
   }
  }catch(e){rows.push({error:e.message})}
  await context.close();
 }
 const rec=`${out}/recordings`;await mkdir(rec,{recursive:true});
 for(const [w,h] of [[390,844],[360,740]]){
  const id=`mobile-approach-${w}x${h}`,tmp=`${rec}/tmp-${id}`;const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true,recordVideo:{dir:tmp,size:{width:w,height:h}}});await context.addInitScript(seen);
  const page=await context.newPage();const r=report.recordings[id]={errors:[]};page.on('pageerror',e=>r.errors.push(e.message));
  try{await page.goto('http://127.0.0.1:4173/about');await page.waitForTimeout(3500);await seek(page,-.05);await page.waitForTimeout(1500);await page.mouse.move(w/2,h/2);
   const total=await page.evaluate(()=>document.querySelector('.about-approach-grid').offsetHeight+innerHeight*1.4);
   for(const dir of [1,-1]){for(let y=0;y<total;y+=40){await page.mouse.wheel(0,dir*40);await page.waitForTimeout(55)}await page.waitForTimeout(1300)}
  }catch(e){r.errors.push(e.message)}
  await context.close();const [file]=await readdir(tmp);await rename(`${tmp}/${file}`,`${rec}/${id}.webm`);await rm(tmp,{recursive:true,force:true});r.file=`${id}.webm`;
 }
}finally{await browser.close()}
await writeFile(`${out}/capture-report.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify({mobile:Object.fromEntries(Object.entries(report.mobile).map(([k,v])=>[k,{shots:v.shots.map(s=>[s.id,s.stage,s.artTop,s.activeHeadingTop]),errors:v.errors}])),reduced:report.reduced,desktopTablet:report.desktopTablet,recordings:report.recordings},null,1));
