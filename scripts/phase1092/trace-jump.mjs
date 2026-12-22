// Records every frame of menu jumps made as soon as the page is ready, with the same clicks as the browser test.
// node scripts/phase1092/trace-jump.mjs <runs> [chapter] [base]
import {chromium} from 'playwright';
const runs=+(process.argv[2]??10),id=process.argv[3]??'conclusion',base=process.argv[4]??'http://127.0.0.1:5199',b=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});let bad=0;
for(let i=0;i<runs;i++){const p=await b.newPage({viewport:{width:1440,height:900}});await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
 await p.goto(base+'/work/enl-mutual-bank');await p.waitForSelector('.case-study-page[data-case-engine=webgl],.case-study-page[data-case-engine=fallback]',{timeout:20000});
 await p.evaluate(id=>{const t0=performance.now(),title=document.getElementById(id+'-title'),heights=()=>Object.fromEntries([...document.querySelectorAll('.case-sections>*')].map((s,i)=>[s.id||i,Math.round(s.getBoundingClientRect().height)]));window.trace=[];
  let last='',prev=heights(),focused=false,y=0;const note=x=>window.trace.push(`${Math.round(performance.now()-t0)}ms scroll ${Math.round(scrollY)} title ${Math.round(title.getBoundingClientRect().top)} ${x}`);
  addEventListener('click',e=>note('CLICK '+e.target.textContent.slice(0,20)),true);for(const t of ['wheel','touchmove','keydown','hashchange','popstate'])addEventListener(t,()=>note(t),{capture:true,passive:true});
  const f=()=>{const h=document.documentElement.scrollHeight;if(h!==last){const now=heights();note(`height ${last}→${h} `+Object.keys(now).filter(k=>now[k]!==prev[k]).map(k=>`${k} ${prev[k]}→${now[k]}`).join(', '));last=h;prev=now}
   if(!focused&&document.activeElement===title){focused=true;note('FOCUS')}if(Math.abs(scrollY-y)>200&&focused)note('jumped from '+Math.round(y));y=scrollY;requestAnimationFrame(f)};f()},id);
 const pub=p.getByRole('button',{name:'Public preview'});if(await pub.count())await pub.click();await p.locator('.case-section').count();
 await p.locator(`.case-nav a[href="#${id}"]`).click();await p.waitForFunction(id=>document.activeElement?.id===id+'-title',id,{timeout:15000});await p.waitForTimeout(2500);
 const top=await p.evaluate(id=>Math.round(document.getElementById(id+'-title').getBoundingClientRect().top),id),ok=top>=0&&top<400;if(!ok)bad++;console.log(ok?'ok ':'BAD',top,ok&&i?'':'\n   '+(await p.evaluate(()=>window.trace)).join('\n   '));await p.close()}
console.log(`${runs-bad} of ${runs} landed`);await b.close();
