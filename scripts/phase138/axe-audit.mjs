// Phase 13.8: axe-core (WCAG 2.0, 2.1 and 2.2, levels A and AA, plus best practice) on the CRM study and the isolated demo.
// Automated checks find a subset of issues; they are not a conformance claim. node scripts/phase138/axe-audit.mjs
import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const portfolio=process.argv[2]??'http://127.0.0.1:5173',demo=process.argv[3]??'http://127.0.0.1:5322',b=await chromium.launch(),report=[];
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'];
async function audit(name,url,{viewport={width:1440,height:900},motion='reduce',prepare,include}={}){
 const c=await b.newContext({viewport,reducedMotion:motion});await c.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));const p=await c.newPage();
 await p.goto(url,{waitUntil:'networkidle'});
 // Scroll the whole page first so every lazily drawn scene and picture is in the document when axe runs.
 const h=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<h;y+=700){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(30)}
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);if(prepare)await prepare(p);
 let builder=new AxeBuilder({page:p}).withTags(tags);if(include)builder=builder.include(include);
 const r=await builder.analyze();
 report.push({name,url,violations:r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.length,targets:v.nodes.slice(0,4).map(n=>n.target.join(' '))})),passes:r.passes.length,incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length}))});
 await c.close();
}
await audit('CRM study, desktop',portfolio+'/work/enl-qalo-crm');
await audit('CRM study, phone',portfolio+'/work/enl-qalo-crm',{viewport:{width:390,height:844}});
if(!process.env.QUICK)await audit('CRM study, full motion',portfolio+'/work/enl-qalo-crm',{motion:'no-preference'});
if(!process.env.QUICK)await audit('Prototype viewer, open (local preview)',portfolio+'/work/enl-qalo-crm',{prepare:async p=>{const open=p.locator('#prototype').getByRole('button',{name:/open|explore|launch/i}).first();if(await open.count()){await open.scrollIntoViewIfNeeded();await open.click();await p.waitForTimeout(800)}},include:'#prototype'});
if(!process.env.QUICK)await audit('Demo entry',demo+'/demo?workspace=enl');
if(!process.env.QUICK)await audit('Demo, eNL Administrator overview',demo+'/demo?workspace=enl',{prepare:async p=>{await p.locator('input[name=role][value=administrator]').check();await p.getByRole('button',{name:'Enter CRM Demo'}).click();await p.waitForURL(/overview/);await p.waitForLoadState('networkidle');await p.waitForTimeout(800)}});
await b.close();
for(const r of report){console.log(`\n== ${r.name}: ${r.violations.length} rule(s) violated, ${r.passes} passed, ${r.incomplete.length} need review`);
 for(const v of r.violations)console.log(`  ${v.impact.padEnd(8)} ${v.id} (${v.nodes}): ${v.help}  e.g. ${v.targets.join(' | ').slice(0,220)}`);
 if(r.incomplete.length)console.log('  needs review: '+r.incomplete.map(i=>`${i.id} (${i.nodes})`).join(', '))}
