// Phase 13.7: recaptures the running-app pictures from the isolated demo (port 5322) once the page is really ready:
// no loading or skeleton element, fonts and images decoded, and the activity chart drawn. When the default 7-day range
// holds no activity on the capture date, the dashboard's own "30 days" range is chosen, because the seeded records
// are dated relative to the data, not to today. Writes PNGs into the folder given; assets are made from them separately.
import {chromium} from '@playwright/test';import {mkdirSync} from 'node:fs';
const out=process.argv[2];mkdirSync(out,{recursive:true});
const base='http://127.0.0.1:5322';
const b=await chromium.launch();
async function ready(p){
 await p.waitForFunction(()=>!document.querySelector('.crm-loading,.lv-loading,.lv-skeleton')&&document.fonts.status==='loaded'&&[...document.images].every(i=>i.complete),null,{timeout:20000});
 if(await p.locator('.dashboard-header, .dashboard-activity-chart').count()||await p.getByText('Support activity').count()){
  if(await p.getByText('No support activity in this date range.').count()||await p.evaluate(()=>{const c=[...document.querySelectorAll('.dashboard-activity-chart .recharts-line-curve')];return !c.length||c.every(e=>e.getBBox().height<2)})){
   await p.getByRole('button',{name:'30 days',exact:true}).first().click();
   await p.waitForFunction(()=>[...document.querySelectorAll('.dashboard-activity-chart .recharts-line-curve')].some(e=>e.getBBox().height>=2),null,{timeout:15000});
  }
 }
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.waitForTimeout(400);
}
async function enter(workspace,role,{width=1440,height=900,dark=false}={}){
 const c=await b.newContext({viewport:{width,height},deviceScaleFactor:2,reducedMotion:'reduce'});
 if(dark)await c.addInitScript(()=>{for(const k of ['qalo-theme']){localStorage.setItem(k,'dark')}});
 // The seeded records are dated 29 September 2026, the data's own "today"; the clock is set to that day so the dashboards
 // show the week the data describes instead of an empty December range.
 await c.clock.setFixedTime(new Date('2026-09-29T15:00:00+02:00'));
 const p=await c.newPage();await p.goto(`${base}/demo?workspace=${workspace}`,{waitUntil:'networkidle'});
 await p.locator(`input[name=role][value=${role}]`).check({force:true});await p.getByRole('button',{name:/Enter CRM Demo/}).click();
 await p.waitForURL(/\/overview/);await ready(p);return {c,p};
}
async function shot(name,workspace,role,opts={},after){
 const {c,p}=await enter(workspace,role,opts);if(after)await after(p);
 // The demo toolbar belongs to the portfolio demo, not to the CRM, so it is hidden in pictures of the CRM itself.
 if(!opts.keepToolbar)await p.addStyleTag({content:'.demo-toolbar{display:none!important}'});
 await p.screenshot({path:`${out}/${name}.png`});console.log(name,await p.evaluate(()=>[document.querySelectorAll('.recharts-line-curve').length,document.querySelector('[data-theme],html')?.className]));await c.close();
}
await shot('app-enl-overview','enl','administrator');
await shot('app-qalo-overview','qalo','administrator');
await shot('app-qalo-overview-tablet','qalo','administrator',{width:768,height:1024});
await shot('app-qalo-overview-phone','qalo','administrator',{width:390,height:844});
await shot('app-role-agent','qalo','agent');
await shot('app-role-supervisor','enl','supervisor');
await shot('demo-qalo-viewer','qalo','viewer',{keepToolbar:true});
await shot('app-switcher','qalo','administrator',{},async p=>{await p.locator('.workspace-switcher button, [aria-haspopup]').first().click();await p.waitForTimeout(400);});
for(const [w,d] of [['enl',false],['qalo',false],['enl',true],['qalo',true]])await shot(`shell-${w}-${d?'dark':'light'}`,w,'administrator',{dark:d});
await b.close();
