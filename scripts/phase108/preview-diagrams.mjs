import {diagrams as D} from './diagrams.mjs';import {chromium} from 'playwright';
const b=await chromium.launch(),pg=await b.newPage({viewport:{width:1240,height:900}});
for(const[k,w]of[['wide',1200],['tall',350]]){await pg.setViewportSize({width:k==='wide'?1240:2250,height:900});
await pg.setContent(`<body style="background:#0b0a08;color:#888;font:12px Arial;margin:12px;${k==='tall'?'display:flex;flex-wrap:wrap;gap:14px;align-items:start':''}">${Object.entries(D).map(([n,d])=>`<div style="width:${w}px;margin-bottom:26px">${n}<br>${d[k]}</div>`).join('')}`);
await pg.screenshot({path:process.argv[2]+'/d-'+k+'.png',fullPage:true})}await b.close();
