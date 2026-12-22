// Counts the homepage's animation clients while it starts, then across ten hide-and-show cycles, and checks that smoke stops while hidden.
// node scripts/phase117/trace-clients.mjs [base]
import {chromium} from '@playwright/test';
const browser=await chromium.launch(),page=await browser.newPage();await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await page.goto((process.argv[2]??'http://127.0.0.1:5173')+'/');
await page.waitForFunction(()=>document.querySelector('.home-exhibition')?.getAttribute('data-home-engine')==='webgl'&&document.querySelector('.atmospheric-smoke')?.getAttribute('data-smoke-state')==='running');
const count=()=>page.evaluate(()=>window.__homeScheduler.clients);
console.log('starting, every frame a change is seen, nothing hidden:',JSON.stringify(await page.evaluate(()=>new Promise(done=>{const t0=performance.now(),seen=[];(function look(){const n=window.__homeScheduler.clients;if(seen.at(-1)?.[1]!==n)seen.push([Math.round(performance.now()-t0),n]);if(performance.now()-t0<8000)requestAnimationFrame(look);else done(seen)})()}))));
const after=[await count()];for(let i=0;i<10;i++){for(const hidden of [true,false]){await page.evaluate(h=>{if(h)Object.defineProperty(document,'hidden',{configurable:true,value:true});else Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'))},hidden);await page.waitForTimeout(300)}after.push(await count())}
const smoke=()=>page.evaluate(()=>document.querySelector('.atmospheric-smoke canvas').__smokeMetrics.frames),moved=[];
for(let i=0;i<10;i++){const before=await smoke(),at=await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));return document.querySelector('.atmospheric-smoke canvas').__smokeMetrics.frames});await page.waitForTimeout(400);moved.push(`${at-before}/${await smoke()-at}`);await page.evaluate(()=>{Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'))});await page.waitForFunction(n=>document.querySelector('.atmospheric-smoke canvas').__smokeMetrics.frames>n,at)}
console.log('smoke frames drawn between reading and hiding / while hidden:',moved.join(' '));
console.log('settled, then after each of ten hide-and-show cycles:',after.join(' '));await browser.close();
