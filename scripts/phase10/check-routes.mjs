// Opens every address directly, as a visitor would, and checks what must stay out of reach.
// node scripts/phase10/check-routes.mjs http://127.0.0.1:5197 dist
import {chromium} from '@playwright/test';import fs from 'node:fs';import path from 'node:path';
const base=process.argv[2]??'http://127.0.0.1:5197',root=process.argv[3]??'dist';let bad=0;const say=(ok,text)=>{if(!ok)bad++;console.log(ok?'pass':'FAIL',text)};
const get=async url=>fetch(base+url,{redirect:'manual'});
for(const [url,status] of [['/',200],['/about',200],['/expertise',200],['/work/enl-mutual-bank',200],['/work/ezitransact',200],['/work/ezitransact/',301],['/sitemap.xml',200],['/robots.txt',200],['/work/enl-mutual-bank?from=cv',200],['/no-such-page',200],['/work/enl-mutual-bank/',301],['/about/',301],
 ['/images/hero/Bongani_Nombamba_CIO_CV_Revised.docx',403],['/Bongani_Nombamba_CIO_CV_Revised.docx',403],['/images/hero/Bongani_Nombamba_CIO_CV_Revised.DOCX',403],['/.htaccess',403],['/.env',403],['/.git/config',403],['/assets/missing.js',404],['/images/missing.webp',404],['/missing.png',404],['/images/hero/',404],['/images/hero',404],['/.well-known/acme-challenge/test',404]]){
 const response=await get(url);say([status].flat().includes(response.status),`${response.status} ${url}${response.headers.get('location')?' to '+response.headers.get('location'):''}`)}
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk(root).filter(f=>!f.endsWith('.htaccess'));let wrong=0;for(const file of files){const url='/'+path.relative(root,file).replaceAll('\\','/').split('/').map(encodeURIComponent).join('/');const response=await get(url);const size=(await response.arrayBuffer()).byteLength;if(response.status!==200||size!==fs.statSync(file).size){wrong++;console.log('  ',response.status,url)}}
say(!wrong,`${files.length-wrong} of ${files.length} files served whole`);
const browser=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
for(const [w,h] of [[1440,900],[390,844]])for(const [url,title] of [['/','Digital Solutions Architect'],['/about','About Me'],['/expertise','Expertise'],['/work/enl-mutual-bank','eNL Mutual Bank case study'],['/work/ezitransact','eZiTransact case study'],['/no-such-page','Page not found']]){
 const page=await browser.newPage({viewport:{width:w,height:h}}),faults=[];page.on('pageerror',e=>faults.push(e.message));page.on('response',r=>{if(r.status()>=400)faults.push(r.status()+' '+r.url())});
 for(const step of ['open','reload']){if(step==='open')await page.goto(base+url);else await page.reload();await page.waitForFunction(t=>document.title.includes(t),title,{timeout:20000}).catch(()=>faults.push('title: '+title));await page.waitForTimeout(1500)}
 const heading=await page.locator('h1').count();say(!faults.length&&(heading>0||url==='/no-such-page'),`${w}px ${url} opens directly and reloads ${faults.join('; ')}`);await page.close()}
await browser.close();console.log(bad?`${bad} problems`:'All checks passed');process.exit(bad?1:0);
