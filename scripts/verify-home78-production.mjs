import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch(),page=await browser.newPage({reducedMotion:'reduce'}),report={errors:[],routes:[],controls:null};page.on('pageerror',e=>report.errors.push(e.message));
try{
 for(const route of ['/','/about','/expertise','/cinematic-lab','/cinematic-studio','/work/enl-mutual-bank','/work/ezitransact','/work/qalo-enl-crm','/work/apricity-hr','/gallery']){
  await page.goto(`http://127.0.0.1:4173${route}`);await page.waitForTimeout(1200);const missing=!!await page.getByText('Page not found',{exact:true}).count(),expected=['/','/about','/expertise'].includes(route);if(missing===expected)throw Error(`Unexpected production route ${route}`);report.routes.push({route,missing});
  if(route==='/'){report.controls={about:await page.getByRole('link',{name:'About Me',exact:true}).count(),featured:await page.getByRole('link',{name:'Explore featured projects'}).count(),rotation:await page.locator('.featured-orbit').evaluate(e=>getComputedStyle(e).animationName)};if(report.controls.about!==1||report.controls.featured!==1||report.controls.rotation!=='none')throw Error('Production hero controls failed');}
 }
 if(report.errors.length)throw Error(report.errors.join('\n'));await writeFile('artifacts/phase78/production-review.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser.close()}
