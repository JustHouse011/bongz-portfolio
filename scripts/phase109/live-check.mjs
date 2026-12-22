// Uses the real Figma prototype, signed out: launches it, clicks inside it and saves pictures. node scripts/phase109/live-check.mjs <out folder>
import {chromium} from 'playwright';
const out=process.argv[2],b=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const run=async(name,viewport,more)=>{const c=await b.newContext({viewport,hasTouch:name==='mobile',isMobile:name==='mobile',deviceScaleFactor:name==='desktop'?1:2}),p=await c.newPage(),errors=[],shot=x=>p.screenshot({path:`${out}/${name}-${x}.png`});p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:5199/work/enl-mutual-bank');await p.waitForSelector('#prototype');await p.waitForFunction(()=>!document.querySelector('.story img:not([src])'));
 const to=async s=>{for(let i=0;i<3;i++){await p.locator(s).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await p.waitForTimeout(900)}};
 await to('#prototype');await shot('1-section');await p.locator('.proto-stage').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(1200);await shot('2-stage');
 await p.locator('.proto-launch button').click();await p.waitForTimeout(1500);await shot('3-loading');
 await p.locator('.proto-device[data-phase=ready]').waitFor({timeout:90000});await p.waitForTimeout(4000);await shot('4-live');
 if(more)await more(p,shot);console.log(name,'page errors',errors.length?errors:'none');await c.close()};
const ready=async p=>{await p.waitForTimeout(500);await p.locator('.proto-device[data-phase=ready]').waitFor({timeout:90000});await p.waitForTimeout(4000)};
const inside=async(p,x,y)=>{const r=await p.locator('.proto-open .proto-screen').boundingBox();await p.mouse.click(r.x+r.width*x,r.y+r.height*y);await p.waitForTimeout(3500)};
await run('desktop',{width:1440,height:900},async(p,shot)=>{
 await p.locator('.proto-menu select').selectOption('dashboard');await ready(p);await shot('5-login');await inside(p,.22,.704);await shot('6-after-next');
 await p.getByRole('button',{name:'Full screen',exact:true}).click();await p.waitForTimeout(2500);await shot('7-full-screen');await p.getByRole('button',{name:'Exit full screen'}).click()});
await run('tablet',{width:768,height:1024});await run('mobile',{width:390,height:844},async(p,shot)=>{await p.getByRole('button',{name:'Full screen',exact:true}).click();await p.waitForTimeout(2000);await shot('5-full-screen')});
await b.close();
