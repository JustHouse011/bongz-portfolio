// Phase 13.7: writes the complete visible text of the study, chapter by chapter, as a reviewer would read it.
// node scripts/phase137/fulltext.mjs [base] > docs/phase137-crm-full-text.md
import {chromium} from '@playwright/test';
const base=process.argv[2]??'http://127.0.0.1:5173',b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await p.goto(base+'/work/enl-qalo-crm',{waitUntil:'networkidle'});
const h=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<h;y+=700){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(60)}
await p.waitForTimeout(800);
const out=await p.evaluate(()=>{
 const clean=s=>s.replace(/\n{3,}/g,'\n\n').trim();
 const o=document.querySelector('.case-opening');
 const parts=['## Opening\n\n'+clean(o?.innerText??'')];
 for(const s of document.querySelectorAll('.case-section')){
  const c=s.cloneNode(true);c.querySelectorAll('[aria-hidden=true],script,style,.crm-sr').forEach(e=>e.remove());
  parts.push(`## ${s.id}\n\n`+clean(s.innerText));
 }
 const after=[...document.querySelectorAll('.case-study-page > *')].filter(e=>!e.matches('.case-opening')&&!e.querySelector('.case-section')&&!e.matches('.case-section'));
 for(const e of after){const t=clean(e.innerText||'');if(t&&!/^Menu$/.test(t))parts.push('## '+(e.className||e.tagName)+'\n\n'+t)}
 return parts.join('\n\n');
});
console.log('# eNL × Qalo CRM · complete case study text (Phase 13.7 review)\n\nExtracted from the running study at '+base+'/work/enl-qalo-crm with reduced motion, every chapter in order, including the text inside scenes, figures and captions. Decorative text hidden from assistive technology is included where it is visible on screen.\n\n'+out);
await b.close();
