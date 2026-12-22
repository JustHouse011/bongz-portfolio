import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const start=Date.now();while(true){const log=await readFile('artifacts/phase83/browser-tests.log','utf8');if(/\d+ failed/.test(log))throw Error('Browser failures require investigation');if(/59 passed/.test(log))break;if(Date.now()-start>20*60000)throw Error('Timed out waiting for regression results');await new Promise(r=>setTimeout(r,10000))}
for(const script of ['verify-spatial83-production','verify-spatial83','profile-spatial83','finalize-spatial83','package-spatial83','check-spatial83-review']){console.log(`Running ${script}`);execFileSync(process.execPath,[`scripts/${script}.mjs`],{stdio:'inherit'})}
console.log('Phase 8.3 validation and review packaging finished');
