import {chromium} from '@playwright/test';import AxeBuilder from '@axe-core/playwright';import {writeFileSync} from 'node:fs';import assert from 'node:assert/strict';
const browser=await chromium.launch(),context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}),page=await context.newPage(),report=[];
await page.addInitScript(()=>sessionStorage.setItem('bongani-intro-seen','1'));
for(const route of ['/','/about','/expertise','/work/enl-mutual-bank','/work/ezitransact','/work/enl-qalo-crm','/not-a-real-page']){
 await page.goto('http://127.0.0.1:5173'+route,{waitUntil:'networkidle'});await page.locator('main').waitFor();
 if(route==='/about')await page.waitForFunction(()=>document.querySelector('.about-page').dataset.aboutEngine!=='loading',null,{timeout:60000});
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa']).exclude('[data-client-artifact]').analyze();report.push({route,violations:result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,html:n.html,summary:n.failureSummary}))})),incomplete:result.incomplete.map(v=>v.id)});
 if(route==='/work/enl-qalo-crm'){await page.locator('.duality-intro h1').focus();assert.equal(await page.locator('.duality-intro h1').evaluate(e=>getComputedStyle(e).outlineStyle),'none');await page.locator('.duality-skip').focus();assert.notEqual(await page.locator('.duality-skip').evaluate(e=>getComputedStyle(e).outlineStyle),'none');await page.keyboard.press('Enter');assert.equal(await page.locator('#duality-editorial').evaluate(e=>document.activeElement===e),true)}
}
await browser.close();writeFileSync('docs/phase140/accessibility.json',JSON.stringify(report,null,2));const violations=report.filter(r=>r.violations.length);assert.equal(violations.length,0,JSON.stringify(violations));console.log('Seven routes passed targeted automated AA checks, heading-outline removal and keyboard skip focus.');
