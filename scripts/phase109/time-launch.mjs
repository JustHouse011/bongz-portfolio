// Times the live frame inside the real section: first launch, then a journey switch, restart and device switch in the same visit.
import {chromium} from 'playwright';import sharp from 'sharp';
const b=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']}),p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:5199/work/enl-mutual-bank');await p.waitForSelector('#prototype');await p.locator('.proto-launch button').scrollIntoViewIfNeeded();await p.waitForTimeout(1500);
await p.addStyleTag({content:'.proto-dialog .proto-poster,.proto-loading{display:none!important}'});
const drawn=async name=>{const t=Date.now();let load=0;for(;Date.now()-t<70000;){await p.waitForTimeout(400);const box=await p.locator('.proto-open .proto-screen').boundingBox();if(!load&&await p.locator('.proto-device[data-phase=drawing],.proto-device[data-phase=ready]').count())load=Date.now()-t;
 const s=await sharp(await p.screenshot({clip:{x:box.x+10,y:box.y+30,width:box.width-20,height:box.height-60}})).stats();if(load&&s.channels.some(c=>c.stdev>=8))break}console.log(name,'answered',load,'drawn',Date.now()-t)};
await p.locator('.proto-launch button').click();await drawn('first launch');
await p.locator('.proto-menu select').selectOption('payments');await drawn('journey switch');
await p.getByRole('button',{name:'Restart'}).click();await drawn('restart');
await p.locator('.proto-bar input[value=mobile]').check({force:true});await drawn('device switch');
console.log('frames from Figma',await p.locator('iframe').count(),'errors',errors);await b.close();
