/** Photographs each chapter of the portfolio case study. node look-portfolio.mjs <folder> <width> [chapter,chapter] */
import {chromium} from 'playwright';
const[,,out,w='1440',only]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:+w,height:+w<500?844:900},reducedMotion:'reduce'});
const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await p.goto('http://127.0.0.1:5199/work/enl-mutual-bank');await p.waitForSelector('.case-section');
await p.evaluate(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,30))}
 document.querySelectorAll('img').forEach(i=>{i.loading='eager'});await new Promise(r=>setTimeout(r,800));await Promise.all([...document.images].map(i=>i.decode().catch(()=>0)));scrollTo(0,0)});
for(const id of only?only.split(','):await p.$$eval('.case-section',c=>c.map(x=>x.id))){const e=await p.$('#'+id),x=await e.boundingBox();await e.screenshot({path:`${out}/p-${w}-${id}.jpg`,type:'jpeg',quality:70});console.log(id,Math.round(x.height))}
console.log('errors',errors);await b.close();
