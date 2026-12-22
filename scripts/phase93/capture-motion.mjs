// Phase 9.3 motion evidence. Measurements: projected screen-space origins of the golden portrait and the
// architecture cubes (world matrix x camera, from the development-only ?scrollDebug diagnostics on :5173), at
// journey progress 0-100% forwards and in reverse, desktop and mobile. Recordings: Phase 9.3 production build (:4173).
import {chromium} from '@playwright/test';
import {mkdir,writeFile,rename,readdir,rm} from 'node:fs/promises';
const out='artifacts/phase93/review',report={measurements:{},recordings:{}};
const gpuArgs=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu-rasterization'];
const seen=()=>sessionStorage.setItem('bongani-intro-seen','1');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:gpuArgs});
try{
 for(const [label,viewport] of [['desktop-1440x900',{width:1440,height:900}],['tablet-768x1024',{width:768,height:1024}],['mobile-390x844',{width:390,height:844}]]){
  const context=await browser.newContext({viewport});await context.addInitScript(seen);const page=await context.newPage();
  const m=report.measurements[label]={renderer:null,portrait:[],cube:[],errors:[]};page.on('pageerror',e=>m.errors.push(e.message));
  try{
   await page.goto('http://127.0.0.1:5173/about?scrollDebug=1&markers=0');await page.waitForFunction(()=>/webgl|fallback/.test(document.querySelector('.about-page')?.dataset.aboutEngine||''),null,{timeout:30000});
   await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(2500);
   m.renderer=await page.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2'),d=g?.getExtension('WEBGL_debug_renderer_info');return d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):null});
   for(const name of ['portrait','cube']){
    for(const [direction,steps] of [['forward',[0,.25,.5,.75,1]],['reverse',[.75,.5,.25,0]]])for(const p of steps){
     await page.evaluate(({name,p})=>{const H=innerHeight,el=document.querySelector(name==='portrait'?'.about-nerd-visual':'.about-approach-grid'),top=el.getBoundingClientRect().top+scrollY,h=el.offsetHeight;scrollTo(0,top+h/2-(H+h/2-p*(H+h)))},{name,p});
     await page.waitForTimeout(700);
     m[name].push(await page.evaluate(({name,p,direction})=>{const c=document.querySelector('.about-animation-engine canvas'),s=c.__spatialAudit.sample(),o=s[name],mobile=innerWidth<=700&&name==='cube';const y=mobile&&o.svg?o.svg.screen.y:o.screen.y,slot=s.anchors[name]-s.scroll;
      return{direction,progress:p,scroll:+s.scroll.toFixed(1),projectedY:+y.toFixed(2),pageAnchoredY:+slot.toFixed(2),travel:+s.travel[name].toFixed(2),difference:+(y-slot).toFixed(2),representation:mobile?'svg':'webgl',visible:mobile?!!o.svg?.visible:o.visible,opacity:+(+o.opacity).toFixed(3),internal:+o.internalProgress.toFixed(3),exit:+o.exit.toFixed(3)}},{name,p,direction}));
    }
   }
  }catch(e){m.errors.push(e.message)}
  await context.close();
 }
 const rec=`${out}/recordings`;await mkdir(rec,{recursive:true});
 async function record(id,{viewport,dpr=1,mobile=false,steps}){
  const tmp=`${rec}/tmp-${id}`;const context=await browser.newContext({viewport,deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile,recordVideo:{dir:tmp,size:viewport}});await context.addInitScript(seen);
  const page=await context.newPage();const r=report.recordings[id]={errors:[]};page.on('pageerror',e=>r.errors.push(e.message));
  try{await page.goto('http://127.0.0.1:4173/about');await page.waitForTimeout(3500);await page.mouse.move(viewport.width/2,viewport.height/2);await steps(page)}catch(e){r.errors.push(e.message)}
  await context.close();const [file]=await readdir(tmp);await rename(`${tmp}/${file}`,`${rec}/${id}.webm`);await rm(tmp,{recursive:true,force:true});r.file=`${id}.webm`;
 }
 const jump=(page,selector,fraction)=>page.evaluate(({selector,fraction})=>{const el=document.querySelector(selector);scrollTo(0,el.getBoundingClientRect().top+scrollY-innerHeight*fraction)},{selector,fraction});
 const wheel=async(page,distance,step=60,pause=55)=>{const n=Math.ceil(Math.abs(distance)/step);for(let i=0;i<n;i++){await page.mouse.wheel(0,Math.sign(distance)*step);await page.waitForTimeout(pause)}await page.waitForTimeout(1200)};
 const journey=(selector)=>async page=>{await jump(page,selector,1.35);await page.waitForTimeout(1500);await wheel(page,2300);await wheel(page,-2300)};
 await record('portrait-journey',{viewport:{width:1440,height:900},steps:journey('.about-nerd-visual')});
 await record('cube-journey',{viewport:{width:1440,height:900},steps:async page=>{await jump(page,'.about-approach-grid',1.15);await page.waitForTimeout(1500);await wheel(page,3200);await wheel(page,-3200)}});
 await record('technology-tools',{viewport:{width:1440,height:900},steps:async page=>{await jump(page,'.about-tech-grid',1.15);await page.waitForTimeout(1500);await wheel(page,1700,45,60);await wheel(page,-1700,45,60)}});
 await record('about-forward',{viewport:{width:1440,height:900},steps:async page=>{await wheel(page,7200,80,55)}});
 await record('about-reverse',{viewport:{width:1440,height:900},steps:async page=>{await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(2000);await wheel(page,-7200,80,55)}});
 await record('about-mobile',{viewport:{width:390,height:844},dpr:2,mobile:true,steps:async page=>{await wheel(page,9000,90,55);await wheel(page,-3000,90,55)}});
}finally{await browser.close()}
await writeFile(`${out}/measurements.json`,JSON.stringify(report,null,2));console.log(JSON.stringify({renderer:Object.fromEntries(Object.entries(report.measurements).map(([k,v])=>[k,[v.renderer,v.errors]])),recordings:report.recordings},null,1));
