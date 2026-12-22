// Phase 13.6: the homepage CRM card in development (opens the study) and in the production preview (Coming Soon).
import {chromium} from '@playwright/test';
const b=await chromium.launch();
for(const [name,base] of [['home-card-dev','http://127.0.0.1:5173'],['home-card-production','http://127.0.0.1:5197']]){
 const p=await b.newPage({viewport:{width:1440,height:900}});await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
 await p.goto(base+'/',{waitUntil:'networkidle'});await p.locator('#project-qalo-enl-crm').scrollIntoViewIfNeeded();await p.waitForTimeout(2500);
 await p.screenshot({path:`docs/phase136-screens/${name}.png`});await p.close();}
const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto('http://127.0.0.1:5322/demo',{waitUntil:'networkidle'});await p.screenshot({path:'docs/phase136-screens/demo-entry-5322.png'});
await b.close();
