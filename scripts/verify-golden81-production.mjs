import {chromium} from '@playwright/test';
import {readFile,readdir,writeFile} from 'node:fs/promises';
const b=await chromium.launch(),p=await b.newPage({reducedMotion:'reduce'}),report={errors:[],routes:[],experimentalBundleMatches:[]};p.on('pageerror',e=>report.errors.push(e.message));
try{for(const path of ['/about','/','/expertise','/cinematic-lab','/cinematic-studio']){await p.goto(`http://127.0.0.1:4173${path}`);await p.waitForTimeout(800);const missing=!!await p.getByText('Page not found',{exact:true}).count();if(missing!==path.startsWith('/cinematic-'))throw Error('Incorrect production route');report.routes.push({path,missing});if(path==='/about'){await p.getByText('Curiosity is my operating system.',{exact:true}).waitFor();if(await p.locator('.about-principle').count()!==4)throw Error('Missing approved principles');}}
 for(const name of await readdir('dist/assets'))if(name.endsWith('.js')&&/CinematicLab|CinematicStudio|cinematic-lab|cinematic-studio/.test(await readFile(`dist/assets/${name}`,'utf8')))report.experimentalBundleMatches.push(name);
 if(report.errors.length||report.experimentalBundleMatches.length)throw Error(JSON.stringify(report));await writeFile('artifacts/phase81/production-review.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await b.close()}
