// Opens Figma prototype starting points signed out, inside an iframe on the local site, and saves what a visitor sees.
// node scripts/phase109/probe-embed.mjs <out folder> <scaling,...> <device:node:page,...> [pad]
import {chromium} from 'playwright';import sharp from 'sharp';
const [out,scalings,items,pad='0']=process.argv.slice(2),key='6B5ioRxWknK1oFHoFTFVqo',size={desktop:[1440,900],tablet:[768,1024],mobile:[390,844]};
const b=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
for(const item of items.split(','))for(const scaling of scalings.split(',')){
 const [device,node,page]=item.split(/:(?=\d+-)/),[w,h]=size[device],c=await b.newContext({viewport:{width:w+2*+pad,height:h+2*+pad},deviceScaleFactor:device==='desktop'?1:2}),p=await c.newPage();
 await p.route('http://127.0.0.1:5199/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#000"></body>'}));await p.goto('http://127.0.0.1:5199/blank');
 const src=`https://embed.figma.com/proto/${key}/eNL?node-id=${node}&page-id=${page.replace('-','%3A')}&starting-point-node-id=${node.replace('-','%3A')}&scaling=${scaling}&content-scaling=fixed&hide-ui=1&hotspot-hints=0&embed-host=bongz-portfolio`,t=Date.now();
 const loaded=await p.evaluate(src=>new Promise(r=>{const f=document.createElement('iframe');f.src=src;f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0';const s=performance.now();f.onload=()=>r(performance.now()-s);document.body.append(f);setTimeout(()=>r(-1),60000)}),src);
 // Drawn = two identical consecutive pictures whose middle is not one flat colour (Figma shows plain white, then plain black, before it draws).
 let last='',ready=0;for(;Date.now()-t<110000;){await p.waitForTimeout(2500);const raw=await p.screenshot(),shot=raw.toString('base64'),m=await sharp(raw).metadata(),flat=(await sharp(await sharp(raw).extract({left:0,top:40,width:m.width,height:m.height-80}).toBuffer()).stats()).channels.every(c=>c.stdev<6);if(shot===last&&!flat){ready=Date.now()-t;break}last=shot}
 await p.screenshot({path:`${out}/${device}-${node}-${scaling}.png`});console.log(device,node,scaling,'load',Math.round(loaded),'drawn',ready);await c.close()}
await b.close();
