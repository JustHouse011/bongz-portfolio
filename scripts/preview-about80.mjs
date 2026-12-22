import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
const dir='artifacts/phase80',svg=await readFile('public/images/about/bongz-line-portrait.svg'),reference=await readFile('public/images/hero/Bongz.jpg');
await sharp(svg).resize(1848,1848).flatten({background:'#050505'}).png().toFile(`${dir}/portrait-preview.png`);
const left=await sharp(reference).resize(924,924).png().toBuffer(),right=await sharp(svg).resize(924,924).flatten({background:'#050505'}).png().toBuffer();
await sharp({create:{width:1848,height:924,channels:3,background:'#050505'}}).composite([{input:left,left:0,top:0},{input:right,left:924,top:0}]).png().toFile(`${dir}/portrait-comparison.png`);
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1600,height:1050}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('http://127.0.0.1:5173/artifacts/phase80/portrait-review.html');await page.locator('img').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));await page.screenshot({path:`${dir}/portrait-review-browser.png`,fullPage:true});
 await page.goto('http://127.0.0.1:5173/images/about/bongz-line-portrait.svg');const vector=await page.evaluate(()=>({viewBox:document.querySelector('svg').getAttribute('viewBox'),groups:[...document.querySelectorAll('svg>g')].map(e=>e.id),paths:document.querySelectorAll('path').length,invalidPaths:[...document.querySelectorAll('path')].filter(e=>!Number.isFinite(e.getTotalLength())||e.getTotalLength()===0).length,rasterImages:document.querySelectorAll('image,foreignObject,filter').length,filledPaths:[...document.querySelectorAll('path')].filter(e=>getComputedStyle(e).fill!=='none').length}));
 if(errors.length||vector.invalidPaths||vector.rasterImages||vector.filledPaths)throw Error('Static portrait validation failed');await writeFile(`${dir}/portrait-validation.json`,JSON.stringify({approval:'pending owner review',reference:'public/images/hero/Bongz.jpg',referenceSha256:createHash('sha256').update(reference).digest('hex'),svgSha256:createHash('sha256').update(svg).digest('hex'),...vector,errors,integratedIntoThreeJS:false},null,2));console.log(JSON.stringify({vector,errors}));
}finally{await browser.close()}
