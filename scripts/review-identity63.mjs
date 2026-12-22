import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch(), report=[];
for(const [width,height] of [[390,844],[844,390],[768,1024],[1440,1000],[3840,2160]]){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 for(const route of ['/','/about','/expertise']){
  await page.goto(`http://127.0.0.1:5173${route}`);await page.locator(route==='/about'?'.about-bio':route==='/expertise'?'.expertise-dna-list':'.hero-description').waitFor();await page.evaluate(()=>document.fonts.ready);
  const content=await page.evaluate(()=>({title:document.title,description:document.querySelector('meta[name="description"]')?.content,og:document.querySelector('meta[property="og:description"]')?.content,person:JSON.parse(document.querySelector('#professional-identity').textContent),overflow:document.documentElement.scrollWidth>innerWidth,text:document.body.innerText,outside:[...document.querySelectorAll('h1,h2,h3,.expertise-capabilities,.project-category')].filter(el=>{const r=el.getBoundingClientRect();return r.width&& (r.left< -2||r.right>innerWidth+2)}).map(el=>el.textContent)}));
  if(/software engineer|software engineering|software development/i.test(content.text)||content.overflow||content.outside.length)throw Error(JSON.stringify({width,route,content}));
  if(route==='/about')for(const section of ['.about-focus','.about-bio']){await page.locator(section).evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-100));await page.screenshot({path:`identity63-${width}-${section.slice(1)}.png`})}
  if(route==='/expertise')for(const id of ['graphic-design','frontend-engineering','creative-dna']){await page.locator(`#${id}`).scrollIntoViewIfNeeded();await page.screenshot({path:`identity63-${width}-${id}.png`})}
  if(route==='/'){await page.locator('#project-apricity-hr').scrollIntoViewIfNeeded();await page.screenshot({path:`identity63-${width}-project.png`})}
  report.push({width,height,route,...content,text:undefined,errors:[...errors]});
 }
 await context.close();
}
await browser.close();await writeFile('identity63-review.json',JSON.stringify(report,null,2));console.log('Verified 3 routes across 5 viewport sizes; no outdated identity terms or horizontal heading overflow.');
