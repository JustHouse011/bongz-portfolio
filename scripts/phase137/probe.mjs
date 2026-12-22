import {chromium} from '@playwright/test';
const b=await chromium.launch();
for(const [w,h,n] of [[1440,900,'desktop'],[390,844,'phone']]){
 const p=await b.newPage({viewport:{width:w,height:h}});
 await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await p.goto('http://127.0.0.1:5173/work/enl-qalo-crm',{waitUntil:'networkidle'});
 const tones=[];
 for(const id of ['pitch','product','decisions','experience','reflection']){await p.evaluate(id=>{const e=document.getElementById(id);scrollTo(0,e.getBoundingClientRect().top+scrollY+40)},id);await p.waitForTimeout(700);tones.push(id+':'+(await p.evaluate(()=>document.documentElement.dataset.crmTone??'dark')));if(id==='pitch'||id==='product')await p.screenshot({path:`docs/phase137-review/header-${n}-${id}.png`,clip:{x:0,y:0,width:w,height:Math.round(h*.22)}})}
 await p.goto('http://127.0.0.1:5173/');await p.waitForTimeout(800);tones.push('home:'+(await p.evaluate(()=>document.documentElement.dataset.crmTone??'none')));
 console.log(n,tones.join(' '));await p.close();
}
await b.close();
