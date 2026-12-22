import {chromium} from '@playwright/test';
const b=await chromium.launch();
for(const rate of [1,4,6]){const c=await b.newContext({viewport:{width:1280,height:720}});const p=await c.newPage();const s=await c.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate});
 await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await p.goto('http://127.0.0.1:5173/');
 await p.waitForFunction(()=>document.querySelector('.home-exhibition')?.getAttribute('data-home-engine')==='webgl',null,{timeout:90000});
 await p.waitForFunction(()=>document.querySelector('.atmospheric-smoke')?.getAttribute('data-smoke-state')==='running',null,{timeout:90000});
 const seq=[];for(let i=0;i<8;i++){seq.push(await p.evaluate(()=>window.__homeScheduler.clients));await p.waitForTimeout(250)}
 console.log(`cpu x${rate}: clients over 2 s after smoke runs: ${seq.join(' ')}`);await c.close()}
await b.close();
