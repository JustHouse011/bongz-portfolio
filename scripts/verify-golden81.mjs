import {readFile,writeFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const hash=b=>createHash('sha256').update(b).digest('hex'),baseline=JSON.parse(await readFile('artifacts/phase81/protected-sources.json')),changed=[];
const allowed=new Set(['src/pages/AboutPage.tsx','src/components/about/AboutScrollController.ts','src/components/about/NerdPortrait.ts','src/components/about/LivingLineBatch.ts','src/components/about/createAboutScene.ts']);
for(const [p,h]of Object.entries(baseline))if(hash(await readFile(p))!==h)changed.push(p);
if(changed.some(p=>!allowed.has(p)))throw Error(`Unexpected protected source change: ${changed}`);
const before=execFileSync('tar',['-xOf','checkpoints/about-me-pre-phase81.zip','src/pages/AboutPage.tsx'],{encoding:'utf8'}).replace(/\r\n/g,'\n'),after=(await readFile('src/pages/AboutPage.tsx','utf8')).replace(/\r\n/g,'\n');if(before.slice(before.indexOf('  return ('))!==after.slice(after.indexOf('  return (')))throw Error('Approved JSX content or composition changed');
const approved=JSON.parse(await readFile('artifacts/phase80/approval.json'));if(hash(await readFile(approved.asset))!==approved.sha256)throw Error('Approved facial SVG changed');
for(const name of ['package.json','package-lock.json','vite.config.ts','tsconfig.json'])if(hash(execFileSync('tar',['-xOf','checkpoints/about-me-pre-phase81.zip',name]))!==hash(await readFile(name)))throw Error(`Dependency or build configuration changed: ${name}`);
for(const path of ['checkpoints/about-me-pre-phase81.zip','checkpoints/about-me-phase80-review.zip','checkpoints/homepage-v1-approved.zip']){const manifest=JSON.parse(await readFile(path.includes('pre-phase81')?'artifacts/phase81/pre-checkpoint.json':path.includes('phase80')?'artifacts/phase80/continuation/checkpoint.json':'artifacts/phase78/checkpoint.json'));if(hash(await readFile(path))!==manifest.sha256)throw Error(`Checkpoint changed: ${path}`)}
execFileSync('tar',['-xOf','checkpoints/about-me-pre-phase81.zip'],{stdio:'ignore'});
const result={changedExistingRuntimeFiles:changed,approvedMarkupUnchanged:true,allOriginalPublicAssetsUnchanged:true,portraitUnchanged:true,architecturalGeometrySourceUnchanged:true,homepageAndExpertiseUnchanged:true,previousCheckpointsUnchanged:true,preCheckpointReadable:true,preCheckpointBytes:(await stat('checkpoints/about-me-pre-phase81.zip')).size};await writeFile('artifacts/phase81/source-verification.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
