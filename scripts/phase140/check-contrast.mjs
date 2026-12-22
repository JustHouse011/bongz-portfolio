import {chromium} from '@playwright/test';import sharp from 'sharp';import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),report=[];
await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
const luminance=rgb=>rgb.map(n=>{const c=n/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((a,n,i)=>a+n*[.2126,.7152,.0722][i],0);
for(const route of ['/','/about','/expertise','/work/enl-mutual-bank','/work/ezitransact','/work/enl-qalo-crm']){
 await page.goto('http://127.0.0.1:5173'+route,{waitUntil:'networkidle'});
 for(const fraction of [0,.2,.5,.9]){await page.evaluate(f=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*f),fraction);await page.waitForTimeout(120);const menu=page.locator('.header .menu-trigger'),box=await menu.boundingBox(),fg=(await menu.evaluate(e=>getComputedStyle(e).color)).match(/[\d.]+/g).slice(0,3).map(Number),{data,info}=await sharp(await page.screenshot()).ensureAlpha().raw().toBuffer({resolveWithObject:true});const x=Math.round(box.x+3),y=Math.round(box.y+10),i=(y*info.width+x)*info.channels,bg=[...data.slice(i,i+3)],a=luminance(fg),b=luminance(bg),contrast=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);report.push({route,fraction,foreground:fg,background:bg,contrast:+contrast.toFixed(2)});assert.ok(contrast>=4.5,JSON.stringify(report.at(-1)))}
}
await browser.close();writeFileSync('docs/phase140/header-contrast.json',JSON.stringify(report,null,2));console.log('24 pixel-sampled header states passed 4.5:1 text contrast.');
