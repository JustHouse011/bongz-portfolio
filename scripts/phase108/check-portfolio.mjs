/** Checks the integrated eNL case study in the running portfolio (npm run dev on 127.0.0.1:5199). node check-portfolio.mjs */
import {chromium} from 'playwright';
const url='http://127.0.0.1:5199/work/enl-mutual-bank',b=await chromium.launch(),fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
for(const w of[1920,1440,1024,768,390,320]){
 const p=await b.newPage({viewport:{width:w,height:w<500?844:w<1000?1024:900},reducedMotion:w===1024?'reduce':'no-preference'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.goto(url);await p.waitForSelector('.case-section');
 // The pictures' addresses arrive in their own file, after the page has started; then each diagram is visited and loads as a reader reaches it.
 await p.waitForFunction(()=>!document.querySelector('.story img:not([src])'),null,{timeout:120000});
 await p.evaluate(async()=>{for(const d of document.querySelectorAll('.story-dia')){d.scrollIntoView({block:'center'});for(let k=0;k<200&&!d.querySelector('svg');k++)await new Promise(r=>setTimeout(r,50))}});
 const r=await p.evaluate(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,25))}
  document.querySelectorAll('img').forEach(i=>{i.loading='eager'});await new Promise(r=>setTimeout(r,1200));await Promise.all([...document.images].map(i=>i.decode().catch(()=>0)));
  const vw=document.documentElement.clientWidth,wide=[...document.querySelectorAll('.case-section *')].filter(e=>{const x=e.getBoundingClientRect();return x.width&&x.right>vw+1&&!e.closest('.story-strip,.story-tabs,.story-table,.case-table,.story-zoom,.case-scene')});
  return{over:document.documentElement.scrollWidth-vw,wide:wide.slice(0,4).map(e=>e.className||e.tagName),imgs:document.querySelectorAll('.case-section img').length,broken:[...document.querySelectorAll('.case-section img')].filter(i=>!i.naturalWidth).map(i=>i.src.slice(-40)),
   dias:document.querySelectorAll('.story-dia svg').length,waits:document.querySelectorAll('.story-dia-wait').length,noAlt:[...document.querySelectorAll('.case-section img')].filter(i=>!i.hasAttribute('alt')||!i.alt&&!i.closest('.case-scene')).length,
   ids:(()=>{const s=[...document.querySelectorAll('[id]')].map(e=>e.id);return s.filter((x,i)=>s.indexOf(x)!==i)})(),
   h:[...document.querySelectorAll('h1,h2,h3,h4,h5')].map(h=>+h.tagName[1]).reduce((bad,l,i,a)=>bad+(i&&l>a[i-1]+1?1:0),0)}});
 ok(r.over<=0,`${w}: page is ${r.over}px too wide`);ok(!r.wide.length,`${w}: wider than the screen: ${r.wide}`);ok(!r.broken.length,`${w}: broken ${r.broken}`);
 ok(r.dias===36&&!r.waits,`${w}: diagrams ${r.dias}, waiting ${r.waits}`);ok(!r.noAlt,`${w}: ${r.noAlt} pictures without a description`);ok(!r.ids.length,`${w}: repeated ids ${r.ids}`);ok(!r.h,`${w}: ${r.h} skipped heading levels`);
 // Zoom from the keyboard, Escape closes it and focus comes back
 const shot=p.locator('.story-shot button').nth(3);await shot.scrollIntoViewIfNeeded();await shot.focus();await p.keyboard.press('Enter');
 ok(await p.locator('.story-zoom[open]').count()===1,`${w}: zoom did not open`);await p.keyboard.press('Escape');await p.waitForTimeout(100);
 ok(await p.locator('.story-zoom[open]').count()===0,`${w}: zoom did not close`);ok(await shot.evaluate(e=>e===document.activeElement),`${w}: focus did not return`);
 // Walkthrough: every journey, every step, picture inside its stage
 const tabs=p.locator('.story-tabs [role=tab]');ok(await tabs.count()===5,`${w}: walkthrough tabs`);
 for(let i=0;i<5;i++){await tabs.nth(i).click();const n=+(await p.locator('.story-step').textContent()).match(/of (\d+)/)[1];
  for(let s=0;s<n;s++){const f=await p.evaluate(()=>{const v=document.querySelector('.story-view'),i=v.querySelector('img'),a=v.getBoundingClientRect(),c=i.getBoundingClientRect();return c.width>20&&c.right<=a.right+1&&c.bottom<=a.bottom+1&&c.top>=a.top-1});ok(f,`${w}: walkthrough ${i} step ${s} does not fit`);await p.locator('.story-go button').last().click()}}
 await tabs.first().focus();await p.keyboard.press('ArrowRight');ok(await tabs.nth(1).evaluate(e=>e===document.activeElement&&e.getAttribute('aria-selected')==='true'),`${w}: arrow keys`);
 // Chapter navigation lists all fifteen and jumps
 ok(await p.locator('.case-nav a').count()===15,`${w}: chapter list`);
 if(w<=1024){await p.locator('.case-nav-toggle').click({force:true})}
 await p.locator('.case-nav a').nth(13).click();await p.waitForTimeout(2500);
 ok(await p.evaluate(()=>{const t=document.getElementById('evaluation').getBoundingClientRect().top;return t>-200&&t<innerHeight/2}),`${w}: menu jump`);
 ok(!errors.length,`${w}: console ${errors.slice(0,3)}`);
 console.log(w,'checked',r.imgs,'pictures');await p.close();
}
// Readable without JS is not possible for this single-page app; the review page covers that. Contrast of the story text:
const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto(url);await p.waitForSelector('.case-section');
const low=await p.evaluate(()=>{const lum=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
 const bg={black:'rgb(0,0,0)',ink:'rgb(13,12,10)',field:'rgb(23,9,36)',paper:'rgb(244,241,247)'};let min=99,at='';
 for(const s of document.querySelectorAll('.case-section[data-tone]'))for(const e of s.querySelectorAll('.story p,.story figcaption,.story dd,.story dt,.story li,.story span,.story small,.story h3,.story h4,.case-chapter')){if(e.closest('.story-demo,.story-shot button,.case-scene,.story-ann-pic'))continue;const c=getComputedStyle(e).color,l1=lum(c),l2=lum(bg[s.dataset.tone]),r=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);if(r<min){min=r;at=s.id+' '+e.className+' '+e.textContent.slice(0,30)}}
 return{min:Math.round(min*10)/10,at}});
ok(low.min>=4.5,`contrast ${low.min} at ${low.at}`);console.log('lowest contrast',low);
await b.close();console.log(fails.length?fails.join('\n'):'all passed');process.exit(fails.length?1:0);
