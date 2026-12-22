// Phase 13.6: the production preview (port 5197, serves dist) keeps the CRM card's Coming Soon and has no CRM study.
import {chromium} from '@playwright/test';
const base=process.argv[2]??'http://127.0.0.1:5197',b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900}});
await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await p.goto(base+'/',{waitUntil:'networkidle'});
const card=p.locator('#project-qalo-enl-crm');
const r={heading:(await card.locator('h2').textContent())?.trim(),comingSoon:await card.getByText('Coming soon',{exact:true}).count(),link:await card.getByRole('link',{name:'VIEW CASE STUDY'}).count()};
await p.goto(base+'/work/enl-qalo-crm',{waitUntil:'networkidle'});await p.waitForTimeout(1500);
r.studySections=await p.locator('.case-section').count();r.path=new URL(p.url()).pathname;
console.log(JSON.stringify(r));await b.close();process.exit(r.comingSoon===1&&r.link===0&&r.studySections===0?0:1);
