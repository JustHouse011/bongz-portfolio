// Signed-out check of every prototype address the site hands out. node scripts/phase1092/check-access.mjs <out folder> [base]
import {chromium} from 'playwright';import sharp from 'sharp';import fs from 'node:fs';
const out=process.argv[2],base=process.argv[3]??'http://127.0.0.1:5199',PUBLIC='6B5ioRxWknK1oFHoFTFVqo',MASTER='IFcvihd3ca6nYVBJAwhrOG';
const b=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']}),c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),seen=[];
p.on('request',r=>{if(r.url().includes(MASTER))seen.push(r.url())});
await p.goto(base+'/work/enl-mutual-bank');await p.locator('#prototype').waitFor();await p.locator('.proto-launch button').scrollIntoViewIfNeeded();await p.locator('.proto-launch button').click();await p.locator('.proto-open iframe').waitFor();
const ids=await p.locator('.proto-open .proto-menu select option').evaluateAll(o=>o.map(x=>x.value)),links=[];let bad=0;
for(const d of ['desktop','tablet','mobile']){await p.locator(`.proto-open .proto-devices input[value=${d}]`).check({force:true});
 for(const j of ids){await p.locator('.proto-open .proto-menu select').selectOption(j);await p.waitForTimeout(250);
  const r=await p.evaluate(()=>({frame:document.querySelector('.proto-open iframe').src,tab:document.querySelector('.proto-open .proto-controls a').href})),f=new URL(r.frame),t=new URL(r.tab),n='starting-point-node-id';
  const ok=f.host==='embed.figma.com'&&t.host==='www.figma.com'&&[f,t].every(u=>u.pathname.startsWith(`/proto/${PUBLIC}/`))&&f.searchParams.get(n)===t.searchParams.get(n)&&f.searchParams.get('page-id')===t.searchParams.get('page-id');
  if(!ok)bad++;links.push({d,j,node:t.searchParams.get(n),page:t.searchParams.get('page-id'),tab:r.tab})}}
console.log('addresses',links.length,'distinct starts',new Set(links.map(l=>l.node)).size,'wrong',bad,'requests to the original file',seen.length);await c.close();
const queue=[...links],results=[];await Promise.all([0,1].map(async()=>{while(queue.length){const l=queue.shift(),x=await b.newContext({viewport:{width:1200,height:800}}),q=await x.newPage();
 await q.goto(l.tab,{waitUntil:'commit'});let drawn=0;const t0=Date.now();while(Date.now()-t0<120000){await q.waitForTimeout(1500);const shot=await q.screenshot().catch(()=>null);if(!shot)continue;const part=async(left,width)=>(await sharp(await sharp(shot).extract({left,top:100,width,height:500}).png().toBuffer()).stats()).channels[2].mean;/* a light screen in the middle of Figma's black page */if(await part(470,260)>60&&await part(10,90)<40){drawn=Date.now()-t0;await q.waitForTimeout(2500);break}}
 const login=/log in|sign up/i.test(await q.locator('body').innerText())&&!drawn;await q.screenshot({path:`${out}/${l.d}-${l.j}.png`});results.push({...l,drawn,login,url:q.url().slice(0,60)});await x.close()}}));
const o=links.map(l=>results.find(r=>r.tab===l.tab));for(const r of o)console.log(r.d,r.j,r.node,r.drawn?`opened in ${(r.drawn/1000).toFixed(0)} s`:'NOT DRAWN',r.login?'asks to sign in':'');
fs.writeFileSync('artifacts/phase1092/prototype-access.json',JSON.stringify(o.map(r=>({device:r.d,journey:r.j,node:r.node,page:r.page,openedSignedOut:!!r.drawn})),null,1));await b.close();
