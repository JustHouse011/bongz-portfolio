// Phase 13.7: performance and memory observations for the CRM study, measured with nothing else running.
// Headless Chromium renders WebGL in software, so frame rates are a lower bound, not what a visitor with a GPU sees.
// node scripts/phase137/perf.mjs [base]
import {chromium} from '@playwright/test';
const base=process.argv[2]??'http://127.0.0.1:5173',b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage();
const cdp=await ctx.newCDPSession(p);await cdp.send('Performance.enable');
const heap=async()=>{await cdp.send('HeapProfiler.collectGarbage').catch(()=>{});const m=(await cdp.send('Performance.getMetrics')).metrics;return Math.round(m.find(x=>x.name==='JSHeapUsedSize').value/1048576*10)/10};
let bytes=0,requests=0;p.on('response',async r=>{requests++;const l=+(r.headers()['content-length']??0);bytes+=l});
await p.addInitScript(()=>{sessionStorage.setItem('bongani-intro-seen','1');window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(e.duration))).observe({type:'longtask',buffered:true});
 window.__lcp=0;new PerformanceObserver(l=>{const e=l.getEntries().at(-1);window.__lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})});
const t0=Date.now();await p.goto(base+'/work/enl-qalo-crm',{waitUntil:'load'});const loadMs=Date.now()-t0;await p.waitForLoadState('networkidle');
const nav=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),lcp:Math.round(window.__lcp)}});
const heapLoaded=await heap();
// Frame timing while scrolling through the opening, then the whole study.
const frames=async(from,to,ms)=>p.evaluate(async([from,to,ms])=>{const d=[];let last=performance.now();const t0=last;await new Promise(r=>{const step=now=>{d.push(now-last);last=now;const k=Math.min(1,(now-t0)/ms);scrollTo(0,from+(to-from)*k);if(k<1)requestAnimationFrame(step);else r()};requestAnimationFrame(step)});d.shift();d.sort((a,b)=>a-b);const avg=d.reduce((a,b)=>a+b,0)/d.length;return {fps:Math.round(1000/avg),p95ms:Math.round(d[Math.floor(d.length*.95)]),frames:d.length}},[from,to,ms]);
const o=await p.evaluate(()=>{const e=document.querySelector('.case-opening');return {top:e.offsetTop,h:e.offsetHeight}});
const opening=await frames(0,o.top+o.h,4000);
const total=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
const study=await frames(o.top+o.h,total,12000);
const heapScrolled=await heap();
const longTasks=await p.evaluate(()=>({count:window.__lt.length,over100:window.__lt.filter(d=>d>100).length,max:Math.round(Math.max(0,...window.__lt))}));
// Repeated navigation: away to the homepage and back, five times; heap after each return.
const returns=[];for(let i=0;i<5;i++){await p.goto(base+'/',{waitUntil:'networkidle'});await p.goto(base+'/work/enl-qalo-crm',{waitUntil:'networkidle'});returns.push(await heap())}
const dom=await p.evaluate(()=>({nodes:document.getElementsByTagName('*').length,images:document.images.length,canvases:document.querySelectorAll('canvas').length}));
console.log(JSON.stringify({loadMs,nav,requests,transferMB:+(bytes/1048576).toFixed(1),heapMB:{loaded:heapLoaded,afterFullScroll:heapScrolled,afterEachReturn:returns},opening,study,longTasks,dom},null,1));
await b.close();
