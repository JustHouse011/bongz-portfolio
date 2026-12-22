// Measures what visiting a page leaves behind on the homepage. Usage: node measure-resources.mjs <base url> <about|expertise|case> <cycles> <out.json>
import {chromium} from '@playwright/test';import {writeFile} from 'node:fs/promises';import {execFileSync} from 'node:child_process';
const [,,base,destination,cycles='5',out]=process.argv;
const browser=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu','--enable-precise-memory-info']});
const page=await (await browser.newContext({viewport:{width:1440,height:900}})).newPage(),cdp=await page.context().newCDPSession(page),root=await browser.newBrowserCDPSession();
const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url().replace(base,'').split('?')[0]));
await page.addInitScript(()=>{
 sessionStorage.setItem('bongani-intro-seen','1');
 const w=window;w.__m={contexts:[],raf:0,rafPending:0};
 const get=HTMLCanvasElement.prototype.getContext,known=new WeakSet(),byContext=new WeakMap();
 HTMLCanvasElement.prototype.getContext=function(type,...rest){const c=get.call(this,type,...rest);if(c&&String(type).includes('webgl')&&!known.has(c)){known.add(c);const entry={ref:new WeakRef(c),path:location.pathname,gl:{}};w.__m.contexts.push(entry);byContext.set(c,entry.gl)}return c};
 for(const kind of ['Texture','Buffer','Program','Framebuffer','Renderbuffer','VertexArray']){const p=WebGL2RenderingContext.prototype,make=p['create'+kind],drop=p['delete'+kind],live=new WeakSet();
  p['create'+kind]=function(...a){const o=make.apply(this,a);const g=byContext.get(this);if(o&&g){live.add(o);g[kind]=(g[kind]??0)+1}return o};p['delete'+kind]=function(o){if(o&&live.has(o)){live.delete(o);const g=byContext.get(this);if(g)g[kind]--}return drop.call(this,o)}}
 const raf=w.requestAnimationFrame.bind(w),cancel=w.cancelAnimationFrame.bind(w),pending=new Set();
 w.requestAnimationFrame=f=>{const id=raf(t=>{pending.delete(id);w.__m.raf++;f(t)});pending.add(id);w.__m.rafPending=pending.size;return id};w.cancelAnimationFrame=id=>{pending.delete(id);cancel(id)};
});
const idle=()=>page.waitForFunction(()=>document.documentElement.dataset.creativeEngine!=='active',null,{timeout:30000});
const homeReady=async()=>{await page.waitForFunction(()=>['webgl','fallback'].includes(document.querySelector('.home-exhibition')?.dataset.homeEngine),null,{timeout:30000});await idle();await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(3000)};
const listeners=async expression=>{const {result}=await cdp.send('Runtime.evaluate',{expression});const {listeners:list}=await cdp.send('DOMDebugger.getEventListeners',{objectId:result.objectId});const count={};for(const l of list)count[l.type]=(count[l.type]??0)+1;return Object.fromEntries(Object.entries(count).sort())};
async function measure(label){
 for(let i=0;i<3;i++){await cdp.send('HeapProfiler.collectGarbage');await page.waitForTimeout(250)}
 const {metrics}=await cdp.send('Performance.getMetrics'),m=Object.fromEntries(metrics.map(x=>[x.name,x.value]));
 const frame=await page.evaluate(async()=>{const a=window.__m.raf,t=performance.now();let shown=0;await new Promise(r=>{const f=()=>{shown++;if(performance.now()-t<2000)requestAnimationFrame(f);else r()};requestAnimationFrame(f)});return{callbacksPerFrame:+((window.__m.raf-a-shown)/shown).toFixed(2),fps:+(shown/((performance.now()-t)/1000)).toFixed(1)}});
 const app=await page.evaluate(async()=>{
  const url=n=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.includes('/deps/'+n+'.js'));
  const g=url('gsap'),s=url('gsap_ScrollTrigger')??url('gsap_dist_ScrollTrigger');let ticker=null,triggers=null;
  if(g)ticker=(await import(g)).default.ticker._listeners.length;if(s){const x=await import(s);triggers=(x.ScrollTrigger??x.default).getAll().length}
  const c=window.__m.contexts;return{gsapTicker:ticker,scrollTriggers:triggers,webglCreated:c.length,webglLive:c.filter(x=>{const r=x.ref.deref();return r&&!r.isContextLost()}).length,webglFrom:c.map(x=>x.path),canvases:document.querySelectorAll('canvas').length,gl:c.filter(x=>{const r=x.ref.deref();return r&&!r.isContextLost()}).reduce((t,x)=>{for(const k in x.gl)t[k]=(t[k]??0)+x.gl[k];return t},{})}});
 const {processInfo}=await root.send('SystemInfo.getProcessInfo'),memory={};
 for(const p of processInfo.filter(p=>['renderer','GPU','browser'].includes(p.type)))memory[p.type]=(memory[p.type]??0)+Number(execFileSync('powershell',['-NoProfile','-Command',`(Get-Process -Id ${p.id}).PrivateMemorySize64`]).toString())/1048576|0;
 const row={label,heapMB:+(m.JSHeapUsedSize/1048576).toFixed(2),nodes:m.Nodes,listeners:m.JSEventListeners,documents:m.Documents,...app,...frame,privateMB:memory,window:await listeners('window'),document:await listeners('document')};
 console.log(label.padEnd(10),JSON.stringify({heap:row.heapMB,nodes:row.nodes,listeners:row.listeners,ticker:row.gsapTicker,triggers:row.scrollTriggers,glLive:row.webglLive,glMade:row.webglCreated,canvases:row.canvases,raf:row.callbacksPerFrame,fps:row.fps,gl:Object.values(row.gl).join('/'),proc:memory}));return row;
}
await cdp.send('Performance.enable');await page.goto(base);await homeReady();const rows=[await measure('start')],first=[...new Set(requests)];
for(let i=1;i<=+cycles;i++){
 if(destination==='case'){
  await page.locator('#project-enl-mutual-bank').scrollIntoViewIfNeeded();await page.waitForTimeout(900);await page.locator('#project-enl-mutual-bank').getByRole('link',{name:'VIEW CASE STUDY'}).click();
  await page.waitForURL('**/work/enl-mutual-bank');await page.waitForFunction(()=>['webgl','fallback'].includes(document.querySelector('.case-study-page')?.dataset.caseEngine),null,{timeout:30000});await idle();await page.waitForTimeout(1500);
  const range=await page.locator('.case-opening').evaluate(e=>e.offsetHeight-innerHeight);for(const p of [.3,.7,1,.4]){await page.evaluate(y=>scrollTo(0,y),range*p);await page.waitForTimeout(450)}
  if(i===1)rows.push(await measure('on page'));
  await page.evaluate(()=>scrollTo(0,0));await page.locator('.case-return').scrollIntoViewIfNeeded();await page.waitForTimeout(700);await page.locator('.case-return').click();
 }else{
  const go=async name=>{await page.getByRole('button',{name:'Menu',exact:true}).click();await page.waitForTimeout(900);await page.locator('#site-menu, [role=dialog], nav').getByRole('link',{name,exact:true}).first().click()};
  await go(destination==='about'?'About Me':'Expertise');await page.waitForURL('**/'+destination);await page.waitForFunction(d=>['webgl','fallback'].includes(document.querySelector(`.${d}-page`)?.dataset[d+'Engine']),destination,{timeout:30000});await idle();await page.waitForTimeout(1500);
  for(const y of [600,1800,600]){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(450)}if(i===1)rows.push(await measure('on page'));await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(400);await go('Home');
 }
 await page.waitForFunction(()=>location.pathname==='/',null,{timeout:30000});await homeReady();rows.push(await measure('after '+i));
}
if(out)await writeFile(out,JSON.stringify({base,destination,errors,homeRequests:first,rows},null,1));console.log('errors',errors);await browser.close();
