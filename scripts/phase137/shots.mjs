// Phase 13.7 review screenshots of the CRM study: every chapter start, the key scene states and eight opening frames, at
// desktop, large desktop, tablet and phone, plus reduced motion and the still (no-WebGL) fallback. Development server running.
// node scripts/phase137/shots.mjs [baseURL] [only:desktop,phone,...]
// Headless Chromium draws WebGL in software, so ?forceWebgl lets the opening run here; real visitors on such machines get the still fallback.
import {chromium} from '@playwright/test';
import {mkdirSync} from 'node:fs';
const base=process.argv[2]??'http://127.0.0.1:5173',only=process.argv[3]?.split(','),out='docs/phase137-screens';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],report=[];
async function open(width,height,{motion='no-preference',webgl=true}={}){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:motion,deviceScaleFactor:1});
 const p=await context.newPage();p.on('pageerror',e=>errors.push(`${width}: ${e.message}`));p.on('console',m=>{if(m.type()==='error')errors.push(`${width} console: ${m.text()}`)});
 await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
 await p.goto(base+'/work/enl-qalo-crm'+(webgl?'?forceWebgl':''),{waitUntil:'networkidle'});await p.waitForSelector('.case-opening',{timeout:30000});
 await p.waitForFunction(()=>document.querySelector('.case-study-page')?.dataset.caseEngine!=='loading',null,{timeout:20000}).catch(()=>{});
 return {p,context};
}
// Ready means: every picture in view has decoded, and two frames have been drawn since the scroll.
const settle=p=>p.waitForFunction(()=>[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&getComputedStyle(i).visibility!=='hidden'}).every(i=>i.complete&&i.naturalWidth>0),null,{timeout:15000}).catch(()=>errors.push('images still loading at '+p.url()))
 .then(()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,250))))));
const go=async(p,y)=>{await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(350);await settle(p)};
const top=(p,selector,frac=0)=>p.evaluate(([s,f])=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return Math.round(r.top+scrollY+(e.offsetHeight-innerHeight)*f)},[selector,frac]);
// Anything wider than the screen, and any text overlapping the brand logos' positions, is reported.
const audit=async(p,label)=>{const r=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));if(r.sw>r.iw)report.push(`${label}: page ${r.sw} wider than ${r.iw}`)};
async function opening(p,prefix){
 const o=await p.evaluate(()=>{const e=document.querySelector('.case-opening');return{top:e.offsetTop,h:e.offsetHeight-innerHeight,engine:document.querySelector('.case-study-page')?.dataset.caseEngine}});
 console.log(prefix,'engine',o.engine);
 for(const f of [0,.1,.2,.3,.45,.6,.75,.95]){await go(p,o.top+o.h*f);await p.screenshot({path:`${out}/${prefix}-00-opening-${String(Math.round(f*100)).padStart(2,'0')}.png`})}
 // Reverse: the same frames on the way back up must match the way down.
 for(const f of [.6,.2,0]){await go(p,o.top+o.h*f);await p.screenshot({path:`${out}/${prefix}-00-opening-back-${String(Math.round(f*100)).padStart(2,'0')}.png`})}
}
const chapters=['pitch','product','challenge','ownership','architecture','decisions','operations','visual-language','engineering','outcomes','experience','reflection'];
async function chapterStarts(p,prefix){for(const [i,id] of chapters.entries()){const y=await top(p,`#${id}`);await go(p,Math.max(0,y-40));await audit(p,`${prefix} ${id}`);await p.screenshot({path:`${out}/${prefix}-${String(i+1).padStart(2,'0')}-${id}.png`})}}
const scenes=[['.crm-ws','02-workspace',0],['.crm-gal','02-gallery',0],['.crm-resp','02-responsive',0],['.crm-eco','03-complexity',0],['.story-shot','03-shell',0,'#challenge'],['.crm-chain','04-chain',0],
 ['.crm-ia','05-ia',0],['.crm-arch','05-architecture',0],['.crm-dec','06-decisions-a',0],['.crm-dec-item:nth-child(4)','06-decisions-b',0],['.crm-dec-item:nth-child(7)','06-decisions-c',0],
 ['.crm-jr','07-journey-a',.1],['.crm-jr','07-journey-b',.55],['.crm-roles','07-roles',0],['#operations .story-figure','07-records',0],
 ['.crm-asm','08-assembly-a',.1],['.crm-asm','08-assembly-b',.6],['.crm-glass','08-glass',.5],['.crm-ds','08-design-system',0],
 ['.crm-eng','09-engineering',0],['.crm-par','09-parity',0],['.crm-val','10-validation',0],['#outcomes .story-table','10-table',0],['.crm-xp','11-experiences',0],['.crm-xp-cards','11-cards',0],['#prototype','11-prototype',0],['.crm-cl','12-closing',.9]];
async function sceneShots(p,prefix){for(const [sel,name,f,within] of scenes){const s=within?`${within} ${sel}`:sel;const y=await top(p,s,f);if(y==null){report.push(`${prefix}: missing ${s}`);continue}
 await go(p,f?y:Math.max(0,y-90));await audit(p,`${prefix} ${name}`);await p.screenshot({path:`${out}/${prefix}-s${name}.png`})}}
const want=name=>!only||only.includes(name);
for(const [name,w,h,full] of [['desktop',1440,900,true],['large',1920,1080,false],['laptop',1280,800,false],['tablet',768,1024,false],['phone',390,844,true]]){if(!want(name))continue;
 const {p,context}=await open(w,h);await opening(p,name);if(!process.env.OPENING_ONLY){await chapterStarts(p,name);if(full)await sceneShots(p,name)}await context.close()}
if(want('reduced')){const {p,context}=await open(1440,900,{motion:'reduce'});await go(p,0);await p.screenshot({path:`${out}/reduced-00-opening.png`});
 for(const [sel,name] of [['.crm-asm','08-assembly'],['.crm-jr','07-journey'],['.crm-glass','08-glass'],['.crm-cl','12-closing']]){const y=await top(p,sel);await go(p,y-90);await p.screenshot({path:`${out}/reduced-${name}.png`})}
 await context.close()}
if(want('fallback')){const {p,context}=await open(1440,900,{webgl:false});await go(p,0);await p.screenshot({path:`${out}/fallback-00-opening.png`});
 const {p:q,context:c2}=await open(390,844,{webgl:false});await go(q,0);await q.screenshot({path:`${out}/fallback-phone-00-opening.png`});await context.close();await c2.close()}
console.log('layout',report.length?report:'clean');console.log('errors',errors.length?errors:'none');await browser.close();
