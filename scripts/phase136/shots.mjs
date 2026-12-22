// Phase 13.6 review screenshots of the CRM study. node scripts/phase136/shots.mjs [baseURL]   (development server running)
// Headless Chromium draws WebGL in software, so ?forceWebgl lets the opening run here; real visitors on such machines get the still fallback.
import {chromium} from '@playwright/test';
import {mkdirSync} from 'node:fs';
const base=process.argv[2]??'http://127.0.0.1:5173',out='docs/phase136-screens';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
async function page(width,height,motion='no-preference'){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:motion,deviceScaleFactor:1});
 const p=await context.newPage();p.on('pageerror',e=>errors.push(`${width}: ${e.message}`));p.on('console',m=>{if(m.type()==='error')errors.push(`${width} console: ${m.text()}`)});
 await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
 await p.goto(base+'/work/enl-qalo-crm?forceWebgl',{waitUntil:'networkidle'});await p.waitForFunction(()=>document.querySelector('.case-study-page')?.dataset.caseEngine!=='loading',null,{timeout:20000}).catch(()=>{});await p.waitForTimeout(3500);return {p,context};
}
const scrollTo=async(p,y)=>{await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(1200)};
const at=async(p,selector,frac=0)=>p.evaluate(([s,f])=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return Math.round(r.top+scrollY+(e.offsetHeight-innerHeight)*f)},[selector,frac]);
async function sceneShots(p,prefix){
 const opening=await p.evaluate(()=>{const e=document.querySelector('.case-opening');return{top:e.offsetTop,h:e.offsetHeight-innerHeight,engine:document.querySelector('.case-study-page')?.dataset.caseEngine}});
 console.log(prefix,'engine',opening.engine);
 for(const f of [0,.15,.35,.52,.7,.95]){await scrollTo(p,opening.top+opening.h*f);await p.screenshot({path:`${out}/${prefix}-01-opening-${String(Math.round(f*100)).padStart(2,'0')}.png`})}
 const scenes=[['crm-eco','02-complexity',0],['crm-chain','03-chain',0],['crm-roles','04-roles',0],['crm-ws','05-workspace',0],['crm-ia','06-ia',0],['crm-arch','06-architecture',0],
  ['crm-asm','07-assembly-a',.1],['crm-asm','07-assembly-b',.55],['crm-asm','07-assembly-c',.95],['crm-jr','08-journey-a',.1],['crm-jr','08-journey-b',.5],['crm-gal','09-gallery',0],
  ['crm-glass','10-glass',.5],['crm-ds','11-design-system',0],['crm-lib','11-library',0],['crm-par','12-parity',0],['crm-eng','13-engineering',0],['crm-val','14-validation',0],['crm-resp','15-responsive',0],
  ['crm-xp','16-experiences',0],['proto','17-prototype',0],['crm-cl','18-closing',.9]];
 for(const [cls,name,f] of scenes){const y=await at(p,`.${cls}`,f);if(y==null){console.log('missing',cls);continue}
  await scrollTo(p,f?y:Math.max(0,y-90));await p.screenshot({path:`${out}/${prefix}-${name}.png`})}
}
{const {p,context}=await page(1440,900);await sceneShots(p,'desktop');
 const width=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);console.log('desktop scroll width',width);await context.close()}
{const {p,context}=await page(390,844);await sceneShots(p,'phone');
 const width=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);console.log('phone scroll width',width);await context.close()}
{const {p,context}=await page(1440,900,'reduce');for(const [cls,name] of [['crm-asm','reduced-07-assembly'],['crm-jr','reduced-08-journey'],['crm-glass','reduced-10-glass'],['crm-cl','reduced-18-closing']]){const y=await at(p,`.${cls}`);await scrollTo(p,y-90);await p.screenshot({path:`${out}/${name}.png`})}
 await scrollTo(p,0);await p.screenshot({path:`${out}/reduced-01-opening.png`});await context.close()}
console.log('errors',errors.length?errors:'none');await browser.close();
