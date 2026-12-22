/** Photographs each chapter for review. node look.mjs <folder> <width> [chapter,chapter] */
import {chromium} from 'playwright';
const[,,out,w='1440',only]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:+w,height:+w<500?844:900},reducedMotion:'reduce'});
await p.goto('http://127.0.0.1:5208/');
await p.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>{i.loading='eager'});await Promise.all([...document.images].map(i=>i.decode().catch(()=>0)));document.querySelector('.bar').style.position='static'});
for(const id of only?only.split(','):['hero',...await p.$$eval('.ch',c=>c.map(x=>x.id))]){const e=await p.$(id==='hero'?'.hero':'#'+id),x=await e.boundingBox();await e.screenshot({path:`${out}/c-${w}-${id}.jpg`,type:'jpeg',quality:72});console.log(id,Math.round(x.height))}
await b.close();
