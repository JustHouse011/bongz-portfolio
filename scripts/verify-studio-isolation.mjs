import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const baseline=JSON.parse(await readFile('artifacts/phase76/protected-sources.json','utf8')),changed=[];
for(const [file,hash]of Object.entries(baseline)){if(file==='src/App.tsx')continue;if(createHash('sha256').update(await readFile(file)).digest('hex')!==hash)changed.push(file)}
const bundles=await readdir('dist/assets'),included=[];for(const file of bundles)if(file.endsWith('.js')||file.endsWith('.css')){const s=await readFile(`dist/assets/${file}`,'utf8');if(s.includes('/cinematic-studio')||s.includes('studio-product-canvas')||s.includes('/cinematic-lab'))included.push(file)}
const original=spawnSync('tar',['-xOf','checkpoints/phase76-before-20261211.zip','src/App.tsx'],{encoding:'utf8'});if(original.status!==0)throw new Error('Could not inspect checkpoint App.tsx');
const current=(await readFile('src/App.tsx','utf8')).replace(/\r\n/g,'\n').split('\n').filter(line=>!line.includes('const CinematicStudio =')&&!line.includes('{CinematicStudio &&')).join('\n'),appOnlyExpectedRoute=current===original.stdout.replace(/\r\n/g,'\n');
const assets=bundles.filter(file=>/smoke-\d|before-hero|before-product|density-/.test(file));const result={protectedFilesChecked:Object.keys(baseline).length-1,changedProtectedFiles:changed,appOnlyExpectedRoute,experimentalBundleInclusions:included,experimentalAssetInclusions:assets,expectedSharedChange:'src/App.tsx development-only route addition'};await writeFile('artifacts/phase76/isolation.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));if(changed.length||included.length||assets.length||!appOnlyExpectedRoute)process.exitCode=1;
