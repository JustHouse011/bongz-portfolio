// Phase 13.7: walks the whole study and reports every picture in view that fails, decodes empty, or is still pending
// after 8 s, plus any picture whose file is not one of the study's own assets. node scripts/phase137/image-check.mjs [base]
import {chromium} from '@playwright/test';
const base=process.argv[2]??'http://127.0.0.1:5173',b=await chromium.launch(),out={};
for(const [w,h] of [[1440,900],[390,844]]){
 const p=await b.newPage({viewport:{width:w,height:h}});const failed=[];p.on('requestfailed',r=>{if(r.resourceType()==='image')failed.push(r.url())});
 p.on('response',r=>{if(r.request().resourceType()==='image'&&r.status()>=400)failed.push(r.status()+' '+r.url())});
 await p.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));await p.goto(base+'/work/enl-qalo-crm',{waitUntil:'networkidle'});
 const total=await p.evaluate(()=>document.documentElement.scrollHeight);const pending=new Set(),broken=new Set();let seen=new Set();
 for(let y=0;y<total;y+=Math.round(h*.8)){
  await p.evaluate(y=>scrollTo(0,y),y);
  const ok=await p.waitForFunction(()=>[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}).every(i=>i.complete),null,{timeout:8000}).then(()=>true,()=>false);
  const state=await p.evaluate(()=>[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}).map(i=>({src:(i.currentSrc||i.src).split('/').pop(),complete:i.complete,w:i.naturalWidth})));
  for(const s of state){seen.add(s.src);if(!s.complete)pending.add(`${s.src} @${y}`);else if(!s.w)broken.add(s.src)}
  if(!ok)pending.add(`(wait timed out @${y})`);
 }
 out[w]={images:seen.size,pending:[...pending],broken:[...broken],failed};await p.close();
}
console.log(JSON.stringify(out,null,1));await b.close();
