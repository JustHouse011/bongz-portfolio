// Phase 13.7: a scripted accessibility audit of the CRM study (no axe-core is installed and none was added).
// Names, alternatives, heading order, duplicate ids, keyboard reach, and WCAG contrast of text over each chapter tone.
// node scripts/phase137/a11y.mjs [base]
import {chromium} from '@playwright/test';
const base=process.argv[2]??'http://127.0.0.1:5173',b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await p.goto(base+'/work/enl-qalo-crm',{waitUntil:'networkidle'});
const h=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<h;y+=800){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(40)}
const r=await p.evaluate(()=>{
 const vis=e=>{const s=getComputedStyle(e),q=e.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&q.width>0&&q.height>0&&!e.closest('[aria-hidden=true],[inert]')};
 const name=e=>(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')&&document.getElementById(e.getAttribute('aria-labelledby'))?.textContent||e.textContent||e.getAttribute('title')||e.querySelector('img[alt]')?.alt||'').trim();
 const main=document.querySelector('main');
 const unnamed=[...main.querySelectorAll('a,button,[role=button],[role=tab],[role=slider],input,select,textarea')].filter(vis).filter(e=>!name(e)&&!(e.labels&&e.labels.length)).map(e=>e.outerHTML.slice(0,90));
 const imgs=[...main.querySelectorAll('img')].filter(i=>!i.closest('[aria-hidden=true]'));const noAlt=imgs.filter(i=>!i.hasAttribute('alt')).map(i=>i.src.split('/').pop());
 const heads=[...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(e=>!e.closest('[aria-hidden=true]')).map(e=>+e.tagName[1]);const skips=[];for(let i=1;i<heads.length;i++)if(heads[i]>heads[i-1]+1)skips.push(`h${heads[i-1]}→h${heads[i]}`);
 const ids={};document.querySelectorAll('[id]').forEach(e=>ids[e.id]=(ids[e.id]||0)+1);const dup=Object.entries(ids).filter(([,n])=>n>1).map(([i])=>i);
 // Contrast: text over the chapter's own tone, where no element between the text and the section paints a background.
 const rgb=c=>{const m=c.match(/[\d.]+/g).map(Number);return {r:m[0],g:m[1],b:m[2],a:m[3]??1}};
 const L=({r,g,b})=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
 const ratio=(a,c)=>{const x=L(a),y=L(c);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const toneBg={warm:'rgb(246,242,236)',grey:'rgb(238,240,242)',white:'rgb(253,252,254)',enl:'rgb(244,238,249)'};
 const per={};
 for(const sec of document.querySelectorAll('.case-section')){const t=sec.dataset.tone;if(!toneBg[t])continue;const bg=rgb(toneBg[t]);
  for(const e of sec.querySelectorAll('p,li,h2,h3,h4,dt,dd,span,figcaption,td,th,small,b,strong,a,button')){
   if(!vis(e)||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
   let painted=false;for(let n=e;n&&n!==sec;n=n.parentElement){const s=getComputedStyle(n);if(s.backgroundImage!=='none'||rgb(s.backgroundColor).a>.1){painted=true;break}}
   if(painted)continue;const c=rgb(getComputedStyle(e).color);if(c.a<1)continue;
   const v=ratio(c,bg),size=parseFloat(getComputedStyle(e).fontSize),bold=+getComputedStyle(e).fontWeight>=700,large=size>=24||(bold&&size>=18.66);
   const k=t;per[k]??={min:99,low:[]};if(v<per[k].min)per[k].min=+v.toFixed(2);if(v<(large?3:4.5))per[k].low.push(`${e.tagName.toLowerCase()} ${v.toFixed(2)} "${e.textContent.trim().slice(0,40)}"`);
  }}
 return {unnamed,noAlt,headings:heads.length,skips:[...new Set(skips)],dup,contrast:Object.fromEntries(Object.entries(per).map(([k,v])=>[k,{min:v.min,below:v.low.length,examples:v.low.slice(0,6)}]))};
});
// Keyboard: tab through the page and confirm focus is always visible and never lost to the body.
await p.evaluate(()=>scrollTo(0,0));let lost=0,invisible=0,steps=0;const seen=new Set();
for(let i=0;i<160;i++){await p.keyboard.press('Tab');steps++;const f=await p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const s=getComputedStyle(e);const q=e.getBoundingClientRect();return {k:e.outerHTML.slice(0,60),ring:s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0||s.boxShadow!=='none',on:q.bottom>0&&q.top<innerHeight}});
 if(!f){lost++;continue}seen.add(f.k);if(!f.ring)invisible++;}
console.log(JSON.stringify({...r,keyboard:{tabs:steps,distinct:seen.size,lostToBody:lost,withoutVisibleRing:invisible}},null,1));await b.close();
