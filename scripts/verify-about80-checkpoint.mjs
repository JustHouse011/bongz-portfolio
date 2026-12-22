import {readFile,writeFile,stat} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const path='checkpoints/about-me-phase80ab-review.zip',hash=b=>createHash('sha256').update(b).digest('hex'),entries=execFileSync('tar',['-tf',path],{encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
const required=['src/pages/AboutPage.tsx','src/styles/about-content.css','public/images/about/bongz-line-portrait.svg','public/images/hero/Bongz.jpg','package-lock.json','vite.config.ts','docs/phase80-about-me-living-line-architecture.md','home7-asset-audit.json','artifacts/phase77/before.json'];
for(const name of required)if(!entries.includes(name))throw Error(`Missing ${name}`);for(const name of ['src/pages/AboutPage.tsx','public/images/about/bongz-line-portrait.svg','public/images/hero/Bongz.jpg','package-lock.json'])if(hash(execFileSync('tar',['-xOf',path,name],{maxBuffer:50000000}))!==hash(await readFile(name)))throw Error(`Archive mismatch ${name}`);
if(entries.some(e=>/^(node_modules|dist|checkpoints|test-results)\//.test(e)||/(^|\/)\.env(?:\.|$)/.test(e)))throw Error('Unwanted dependency/cache/credential entry');
const result={path,scope:'8.0A/B only',approval:'pending owner likeness approval',bytes:(await stat(path)).size,sha256:hash(await readFile(path)),entries:entries.length,required,readable:true,sourceReferenceVectorAndLockfileVerified:true};await writeFile('artifacts/phase80/review-checkpoint.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
