// Compares the project with the checksums recorded when the owner approved Phase 10. It never changes the list by itself.
// node scripts/phase10/check-frozen.mjs            compare
// node scripts/phase10/check-frozen.mjs --record   first use only; refuses to overwrite an existing list
// node scripts/phase10/check-frozen.mjs --refreeze <date> <checkpoint>   after the owner approves a change: keeps the old list as frozen-baseline-<its date>.json
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
const list='artifacts/phase10/frozen-baseline.json',walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=[...['src','public','tests'].flatMap(walk),'index.html','package.json','vite.config.ts'].map(f=>f.replaceAll('\\','/')).sort();
const now=Object.fromEntries(files.map(f=>[f,createHash('sha256').update(fs.readFileSync(f)).digest('hex')]));
const refreeze=process.argv.indexOf('--refreeze');
if(refreeze>0){const [date,checkpoint]=process.argv.slice(refreeze+1);if(!/^\d{4}-\d\d-\d\d$/.test(date??'')||!checkpoint)throw Error('--refreeze <yyyy-mm-dd> <checkpoint>');
 const old=JSON.parse(fs.readFileSync(list,'utf8')),base=list.replace('.json',`-${old.approved}`);let kept=`${base}.json`;for(let n=2;fs.existsSync(kept);n++)kept=`${base}-${n}.json`;fs.copyFileSync(list,kept,fs.constants.COPYFILE_EXCL);
 fs.writeFileSync(list,JSON.stringify({approved:date,checkpoint,previous:kept,files:now},null,1)+'\n');console.log(`${files.length} files recorded; the previous list is kept as ${kept}`)}
else if(process.argv.includes('--record')){fs.writeFileSync(list,JSON.stringify({approved:'2026-12-17',checkpoint:'checkpoints/phase107-final-baseline.zip',files:now},null,1)+'\n',{flag:'wx'});console.log(`${files.length} files recorded`)}
else{const was=JSON.parse(fs.readFileSync(list,'utf8')).files,changed=Object.keys(was).filter(f=>now[f]&&now[f]!==was[f]),missing=Object.keys(was).filter(f=>!now[f]),added=files.filter(f=>!was[f]);
 for(const [label,names] of [['changed',changed],['missing',missing],['added',added]])for(const name of names)console.log(label,name);
 console.log(changed.length||missing.length?'The frozen baseline has changed.':`All ${Object.keys(was).length} frozen files are unchanged.`);process.exit(changed.length||missing.length?1:0)}
