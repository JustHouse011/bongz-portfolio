// Checks that a production build holds every published case study whole, and nothing private or superseded.
// node scripts/phase117/check-release.mjs [dist]
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
const root=process.argv[2]??'dist';let bad=0;const say=(ok,text)=>{if(!ok)bad++;console.log(ok?'pass':'FAIL',text)};
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]),hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const files=walk(root),held=new Set(files.map(hash)),code=files.filter(f=>/\.(html|js|css|xml|txt)$/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n');
// A picture under 4 KB is written into the code instead of being a file of its own.
for(const study of ['enl-mutual-bank/assets/story','enl-mutual-bank/assets/prototype','ezitransact/assets']){const assets=walk(`src/case-studies/${study}`),lost=assets.filter(f=>!held.has(hash(f))&&!code.includes(fs.readFileSync(f).toString('base64')));say(!lost.length,`${study}: ${assets.length-lost.length} of ${assets.length} assets in the build ${lost.join(', ')}`)}
const published=[...fs.readFileSync('src/case-studies/registry.ts','utf8').matchAll(/path:'([^']+)'/g)].map(m=>m[1]),listed=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>https:\/\/bongz\.co\.za([^<]*)<\/loc>/g)].map(m=>m[1]);
say(JSON.stringify(listed)===JSON.stringify(['/','/about','/expertise',...published]),`sitemap lists ${listed.join(' ')}`);
say(code.includes('PqI7jDbFVO7fw6tRQDDr8c')&&!code.includes('AqJKCGOzWxctk0Qmbb147c'),'the shared Figma copy is named and the private working file is not');
say(!/Oder Devices/.test(code),'no wording from the early dashboard');
// Every public picture an earlier frozen list recorded with other contents than today's.
const lists=fs.readdirSync('artifacts/phase10').filter(f=>/^frozen-baseline.*\.json$/.test(f)).map(f=>JSON.parse(fs.readFileSync(`artifacts/phase10/${f}`,'utf8')).files);
const old=new Set(lists.flatMap(list=>Object.entries(list).filter(([f,h])=>f.startsWith('public/images/')&&(!fs.existsSync(f)||hash(f)!==h)).map(([,h])=>h))),returned=[...old].filter(h=>held.has(h));
say(old.size>0&&!returned.length,`none of ${old.size} superseded pictures ${returned.join(' ')}`);
const stray=files.map(f=>path.relative(root,f).replaceAll('\\','/')).filter(f=>/(^|\/)(docs|checkpoints|artifacts|scripts|tests|src)\/|\.(zip|md|map|ts|tsx|py)$/i.test(f));say(!stray.length,`no checkpoints, documents, source or maps ${stray.join(' ')}`);
console.log(`${files.length} files, ${(files.reduce((n,f)=>n+fs.statSync(f).size,0)/1048576).toFixed(1)} MB`);process.exit(bad?1:0);
