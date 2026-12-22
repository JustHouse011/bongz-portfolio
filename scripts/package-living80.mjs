import {readFile,writeFile,readdir,stat} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const path='checkpoints/about-me-phase80-review.zip',hash=b=>createHash('sha256').update(b).digest('hex');
const files=['src','public','scripts','tests','docs','index.html','package.json','package-lock.json','tsconfig.json','vite.config.ts','eslint.config.js','playwright.config.ts','README.md','.gitignore','home7-asset-audit.json','artifacts/phase77/before.json'];
for(const name of await readdir('artifacts/phase80'))if(/\.(json|html|png)$/.test(name))files.push(`artifacts/phase80/${name}`);
for(const name of await readdir('artifacts/phase80/continuation'))if(/\.(json|html|png|log)$/.test(name)&&name!=='checkpoint.json')files.push(`artifacts/phase80/continuation/${name}`);
try{await stat(path);throw Error('Final review archive already exists; preserve it')}catch(e){if(e.code!=='ENOENT')throw e}
execFileSync('tar',['-a','-cf',path,...files],{maxBuffer:5e6});
const entries=execFileSync('tar',['-tf',path],{encoding:'utf8',maxBuffer:5e6}).split(/\r?\n/).filter(Boolean);
// Read every compressed member without extracting any filesystem paths.
execFileSync('tar',['-xOf',path],{stdio:'ignore'});
const required=['src/pages/AboutPage.tsx','src/components/about/NerdPortrait.ts','src/components/about/ThoughtArchitecture.ts','src/components/about/MobileThought.tsx','src/styles/living-line.css','public/images/about/bongz-line-portrait.svg','public/images/about/thought-architecture.svg','public/images/hero/Bongz.jpg','package-lock.json','vite.config.ts','docs/phase80-about-me-living-line-architecture.md','home7-asset-audit.json','artifacts/phase77/before.json'];
for(const name of required)if(!entries.includes(name))throw Error(`Missing ${name}`);
for(const name of required)if(hash(execFileSync('tar',['-xOf',path,name],{maxBuffer:5e7}))!==hash(await readFile(name)))throw Error(`Archive mismatch ${name}`);
if(entries.some(e=>/^(node_modules|dist|checkpoints|test-results)\//.test(e)||/(^|\/)\.env(?:\.|$)/.test(e)))throw Error('Unwanted dependency/cache/credential entry');
const report={path,scope:'Phase 8.0 A–G',creativeStatus:'Static portrait owner-approved; integrated motion presented for final creative review',bytes:(await stat(path)).size,sha256:hash(await readFile(path)),entries:entries.length,required,readable:true,requiredFilesByteVerified:true,exclusions:['dependencies','build/cache output','credentials','recorded video'],video:'artifacts/phase80/continuation/about-living-line-walkthrough.webm'};
await writeFile('artifacts/phase80/continuation/checkpoint.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
