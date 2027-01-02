import {chromium} from '@playwright/test';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const headings=JSON.parse(readFileSync('docs/phase143/proposed-headings.json','utf8'));
const browser=await chromium.launch({args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const results=[],errors=[];
try{
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
 for(const width of [360,390,768,1440]){
  await page.setViewportSize({width,height:width<500?844:1000});await page.goto('http://127.0.0.1:5214/');
  assert.equal(await page.locator('article h2').count(),15);
  assert.equal(await page.locator('article h3').filter({hasText:/^Decision \d/}).count(),6);
  assert.deepEqual(await page.locator('article h2').allTextContents(),headings.map(h=>`${h.number} — ${h.proposedHeading}`));
  const text=await page.locator('article').innerText();assert(text.includes('Senior UX/UI Designer'));
  assert(!/AI[- ]assist|ChatGPT|Claude|Codex|Copilot|reverse.engineer|reconstruct|pixel.compar|screenshot.extract|\bI\s+(built|coded|engineered|implemented|developed)\b/i.test(text));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:`docs/phase143/reader-${width}.png`});
  await page.locator('#review-controls summary').click();
  assert(await page.locator('#review-controls').evaluate(e=>e.open));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  for(const n of ['00','03','07','12','13','14']){
   await page.locator(`a[href="#chapter-${n}"]`).click();assert.equal(new URL(page.url()).hash,`#chapter-${n}`);await page.locator(`#chapter-${n}`).waitFor();
  }
  results.push({width,chapters:15,decisions:6,chapterLinks:true,reviewNavigation:true,noHorizontalOverflow:true,terminology:true});
 }
 await page.goto('http://127.0.0.1:5214/visual-references.html');await page.locator('img').last().scrollIntoViewIfNeeded();
 for(const img of await page.locator('img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(e=>e.decode())}
 assert.equal(await page.locator('img').count(),12);assert(await page.locator('img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)));
 assert.deepEqual(errors,[]);writeFileSync('docs/phase143/reader-checks.json',JSON.stringify({results,verifiedImages:12,errors},null,2));console.log('Private reader passed at four widths; 15 chapters, six decisions, chapter links and 12 images verified.');
}finally{await browser.close()}
