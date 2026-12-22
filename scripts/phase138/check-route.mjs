// Phase 13.8: checks a production build of the portfolio with the CRM study published (VITE_PUBLISH_ENL_QALO_CRM=true),
// served statically with the site's rewrites: the homepage card, the route, metadata, sitemap, sharing image and the
// two experiences' unavailable states. node scripts/phase138/check-route.mjs [base]
import {chromium} from '@playwright/test';
const base=process.argv[2]??'http://127.0.0.1:5198',path='/work/enl-qalo-crm',b=await chromium.launch(),results=[];
const check=(name,ok,detail='')=>results.push({name,ok:!!ok,detail});
const ctx=async(o={})=>{const c=await b.newContext({viewport:o.viewport??{width:1440,height:900},reducedMotion:o.motion??'no-preference'});
 if(o.noWebgl)await c.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...r){return /webgl/.test(t)?null:g.call(this,t,...r)}});
 await c.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));return {c,p,errors}};
const sections=p=>p.locator('.case-section').count();
{ // homepage card
 const {c,p,errors}=await ctx();await p.goto(base+'/',{waitUntil:'networkidle'});
 const card=await p.evaluate(()=>{const s=document.querySelector('#project-qalo-enl-crm');
  return {found:!!s&&/eNL\s×\sQalo\sCRM/.test(s.textContent),link:[...(s?.querySelectorAll('a')??[])].find(a=>/VIEW CASE STUDY/.test(a.textContent))?.getAttribute('href')??null,soon:/coming soon/i.test(s?.textContent??''),img:[...(s?.querySelectorAll('img')??[])].map(i=>(i.currentSrc||i.src).split('/').pop())}});
 check('homepage: CRM card present',card.found);check('homepage: card links to /work/enl-qalo-crm',card.link==='/work/enl-qalo-crm',JSON.stringify(card));check('homepage: card no longer says Coming soon',!card.soon);
 check('homepage: no script errors',!errors.length,errors.join('; '));await c.close();
}
{ // direct navigation, refresh, metadata, deep link, history, chapter navigation
 const {c,p,errors}=await ctx();const r=await p.goto(base+path,{waitUntil:'networkidle'});check('direct navigation: 200',r.status()===200);
 check('direct navigation: twelve chapters',await sections(p)===12);
 const meta=await p.evaluate(()=>({title:document.title,desc:document.querySelector('meta[name=description]')?.content,og:document.querySelector('meta[property="og:image"]')?.content,card:document.querySelector('meta[name="twitter:card"]')?.content,robots:document.querySelector('meta[name=robots]')?.content??''}));
 check('metadata: title',meta.title==='eNL × Qalo CRM case study — Bongani Nombamba',meta.title);check('metadata: description',/enterprise UX and frontend engineering/.test(meta.desc??''),meta.desc);
 check('metadata: sharing image and large card',/\/images\/social\/enl-qalo-crm\.jpg$/.test(meta.og??'')&&meta.card==='summary_large_image',JSON.stringify(meta));
 const img=await p.request.get(base+'/images/social/enl-qalo-crm.jpg');check('sharing image served (image/jpeg)',img.status()===200&&/jpeg/.test(img.headers()['content-type']??''));
 const sm=await (await p.request.get(base+'/sitemap.xml')).text();check('sitemap lists the study',sm.includes('https://bongz.co.za/work/enl-qalo-crm'));
 await p.reload({waitUntil:'networkidle'});check('refresh: study still renders',await sections(p)===12);
 await p.goto(base+path+'#decisions',{waitUntil:'networkidle'});await p.waitForTimeout(1500);
 check('deep link #decisions lands on its chapter',Math.abs(await p.locator('#decisions').evaluate(e=>e.getBoundingClientRect().top))<220);
 await p.goto(base+'/',{waitUntil:'networkidle'});await p.goBack({waitUntil:'networkidle'});check('history: back returns to the study',p.url().includes(path)&&await sections(p)===12);
 await p.goForward({waitUntil:'networkidle'});check('history: forward returns home',new URL(p.url()).pathname==='/');await p.goBack({waitUntil:'networkidle'});
 await p.locator('#pitch').scrollIntoViewIfNeeded();await p.waitForTimeout(500);await p.locator('.case-nav').getByRole('link',{name:'Outcomes'}).click();
 await p.waitForTimeout(1600);check('chapter navigation jumps to Outcomes',(await p.locator('#outcomes').evaluate(e=>e.getBoundingClientRect().top))<220);
 const xp=await p.evaluate(()=>[...document.querySelectorAll('.crm-xp a,.crm-xp button')].map(e=>({t:e.textContent.trim(),href:e.getAttribute('href'),dis:e.getAttribute('aria-disabled')??e.disabled})));
 check('experiences: no localhost or 127.0.0.1 link',!xp.some(x=>/localhost|127\.0\.0\.1/.test(x.href??'')),JSON.stringify(xp));
 check('experiences: both actions unavailable until their addresses are verified',xp.filter(x=>/Explore Figma Prototype|Launch Live CRM Demo/.test(x.t)).every(x=>x.dis===true||x.dis==='true'||!x.href),JSON.stringify(xp));
 // The sharing image's address is built from the serving host (here the local preview); everything else must name none.
 const html=(await p.content()).replace(/<meta (property|name)="(og|twitter):image" content="[^"]*">/g,'');check('no local address anywhere in the page',!/127\.0\.0\.1|localhost:\d/.test(html));
 check('prototype viewer not rendered without a verified public copy',await p.locator('#prototype').count()===0);
 check('study: no script errors',!errors.length,errors.join('; '));await c.close();
}
{ // scroll restoration: leave mid-study, come back with the back button
 const {c,p}=await ctx();await p.goto(base+path,{waitUntil:'networkidle'});await p.locator('#engineering').scrollIntoViewIfNeeded();await p.waitForTimeout(600);
 const y=await p.evaluate(()=>scrollY);await p.goto(base+'/',{waitUntil:'networkidle'});await p.goBack({waitUntil:'networkidle'});await p.waitForTimeout(1500);
 const y2=await p.evaluate(()=>scrollY);check('scroll position on returning (recorded, not required)',true,`left at ${Math.round(y)}, returned at ${Math.round(y2)}`);await c.close();
}
{ // phone: menu, chapter pill, no overflow
 const {c,p,errors}=await ctx({viewport:{width:390,height:844}});await p.goto(base+path,{waitUntil:'networkidle'});
 await p.locator('.menu-trigger').click();const opened=await p.getByRole('dialog').waitFor({timeout:5000}).then(()=>true,()=>false);check('phone: menu opens',opened);await p.keyboard.press('Escape');await p.waitForTimeout(600);
 const over=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);check('phone: no sideways overflow',!over);
 check('phone: no script errors',!errors.length,errors.join('; '));await c.close();
}
{ const {c,p}=await ctx({motion:'reduce'});await p.goto(base+path,{waitUntil:'networkidle'});check('reduced motion: study renders',await sections(p)===12&&await p.locator('h1').isVisible());await c.close();}
{ const {c,p}=await ctx({noWebgl:true});await p.goto(base+path,{waitUntil:'networkidle'});await p.waitForFunction(()=>document.querySelector('.case-study-page')?.getAttribute('data-case-engine')==='fallback');check('no WebGL: fallback engine and readable heading',await p.locator('.case-study-page').getAttribute('data-case-engine')==='fallback'&&await p.locator('h1').isVisible());await c.close();}
{ // error handling: an unknown study address
 const {c,p}=await ctx();await p.goto(base+'/work/enl-qalo-crm-unknown',{waitUntil:'networkidle'});check('unknown address: not-found page',/not found/i.test(await p.title()),await p.title());await c.close();}
await b.close();
for(const r of results)console.log(`${r.ok?'PASS':'FAIL'}  ${r.name}${r.detail&&(!r.ok||/recorded/.test(r.name))?'  ('+r.detail.slice(0,300)+')':''}`);
console.log(`${results.filter(r=>r.ok).length} of ${results.length} passed`);process.exitCode=results.every(r=>r.ok)?0:1;
