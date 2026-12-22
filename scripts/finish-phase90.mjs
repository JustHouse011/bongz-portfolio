import {open} from 'node:fs/promises';import {execFileSync} from 'node:child_process';
async function command(args,log){const out=await open(`artifacts/phase90/${log}`,'w');try{execFileSync(process.execPath,args,{stdio:['ignore',out.fd,out.fd]})}finally{await out.close()}}
console.log('Final transition regression');await command(['node_modules/@playwright/test/cli.js','test','tests/transition.spec.ts','--timeout=90000'],'final-transition-tests.log');await command(['node_modules/eslint/bin/eslint.js','.'],'lint.log');await command(['node_modules/vitest/vitest.mjs','run','src'],'unit.log');
for(const [script,args]of [['profile-phase90',['--after']],['mobile-phase90',[]],['mobile-phase90',['--after']],['cold-phase90',[]],['quick-phase90',[]],['resources-phase90',[]],['compare-smoke90',[]]]){console.log(`Running ${script}`);execFileSync(process.execPath,[`scripts/${script}.mjs`,...args],{stdio:'inherit'})}
console.log('Performance evidence complete');
