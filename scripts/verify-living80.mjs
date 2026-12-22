import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex'),dir='artifacts/phase80',baseline=JSON.parse(await readFile(`${dir}/protected-sources.json`,'utf8')),changed=[];
for(const [p,h]of Object.entries(baseline))if(hash(await readFile(p))!==h)changed.push(p);
const unexpected=changed.filter(p=>p!=='src/pages/AboutPage.tsx'&&!p.startsWith('src/components/about/'));if(unexpected.length)throw Error(`Unexpected frozen source changes: ${unexpected}`);
const owner=JSON.parse(await readFile(`${dir}/approval.json`,'utf8')),svg=await readFile(owner.asset);if(hash(svg)!==owner.sha256)throw Error('Approved SVG was modified');
const homepage=JSON.parse(await readFile('artifacts/phase78/checkpoint.json','utf8'));if(hash(await readFile(homepage.path))!==homepage.sha256)throw Error('Approved homepage checkpoint changed');
const productionMatches=[];for(const f of await readdir('dist/assets'))if(f.endsWith('.js')&&/cinematic-lab|cinematic-studio|CinematicLab|CinematicStudio/.test(await readFile(`dist/assets/${f}`,'utf8')))productionMatches.push(f);if(productionMatches.length)throw Error('Experimental route found in production');
const report={ownerApproval:owner.status,approvedSvgUnchanged:true,approvedSvgSha256:owner.sha256,changedExistingSource:changed,unexpectedChanges:unexpected,homepageAndExpertiseSourceUnchanged:true,homepageCheckpointUnchanged:true,originalPublicAssetsUnchanged:!changed.some(p=>p.startsWith('public/')),productionExperimentMatches:productionMatches};await writeFile(`${dir}/continuation/source-verification.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report));
