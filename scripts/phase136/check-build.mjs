// Phase 13.6: proves a production build leaves the CRM study out and exposes nothing private, and that this phase's
// sources and documents name no private value. node scripts/phase136/check-build.mjs   (after npm run build)
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
const walk=dir=>readdirSync(dir).flatMap(f=>{const p=join(dir,f);return statSync(p).isDirectory()?walk(p):[p]});
const text=/\.(js|css|html|json|txt|svg|map|xml|webmanifest)$/;
const dist=walk('dist'),distText=dist.filter(f=>text.test(f)).map(f=>[f,readFileSync(f,'utf8')]);
const phase=[...walk('src/case-studies/enl-qalo-crm'),...walk('scripts/phase136'),...walk('scripts/phase137'),...walk('docs').filter(f=>/phase13[67]|bongz-case-study/.test(f)),'tests/enl-qalo-crm.spec.ts','tests/prototype-focus.spec.ts',
 'src/components/case-study/prototype/PrototypeExperience.tsx','src/config/featuredProjects.ts','src/case-studies/registry.ts'].filter(f=>text.test(f)||/\.(ts|tsx|md|py|mjs)$/.test(f)).map(f=>[f,readFileSync(f,'utf8')]);
const results=[];const check=(name,ok,detail='')=>{results.push({name,ok,detail});};
const find=(files,re)=>files.filter(([,t])=>re.test(t)).map(([f])=>f);
// Private values are never written here. The Figma master key is given at run time: FIGMA_MASTER_KEY=… node …
const key=process.env.FIGMA_MASTER_KEY??'',master=key?new RegExp(key.replace(/[^A-Za-z0-9]/g,'')):null;const work=/@enlbank\.co\.za/i;
check('production build: no CRM study text',find(distText,/One platform\. Two organisations|Two organisations\. One shared workspace|Discover the experience|From design decisions to working software|Designed\. Engineered\. Experienced|crm-xp|createDualityStage|Glass with an operational purpose/).length===0);
check('production build: no CRM study pictures',!dist.some(f=>/(fig-enl-taken-over|demo-qalo-viewer|pair-enl-overview|lib-people-and-access|desktop-enl-Overview|app-enl-overview|shell-compare|enl-qalo-crm\.jpg)/.test(f)));
check('production build: no route to /work/enl-qalo-crm in the router',find(distText,/enl-qalo-crm\/study|enl-qalo-crm\/scenes/).length===0);
check('production build: no local demo address',find(distText,/127\.0\.0\.1:5322|localhost:5322/).length===0,find(distText,/127\.0\.0\.1:5322|localhost:5322/).join(', '));
if(master)check('production build: no Figma master key',find(distText,master).length===0);else console.log('SKIP  Figma master key checks: FIGMA_MASTER_KEY not given');
check('production build: no work email domain address',find(distText,work).length===0);
check('production build: homepage card has the approved name',find(distText,/eNL × Qalo CRM/).length>0);
check('production build: Coming soon still offered',find(distText,/Coming soon/i).length>0);
if(master)check('phase files: no Figma master key',find(phase,master).length===0,find(phase,master).join(', '));
check('phase files: no work email address',find(phase,work).length===0,find(phase,work).join(', '));
check('phase files: no Supabase project address',find(phase,/[a-z0-9]{20}\.supabase\.co/).length===0);
check('phase files: no assigned password literal',find(phase,/password\s*[:=]\s*['"][^'"\s]{4,}['"]/i).length===0,find(phase,/password\s*[:=]\s*['"][^'"\s]{4,}['"]/i).join(', '));
check('production build: no raw captures, sources or evidence documents (approved homepage card images excepted)',!dist.some(f=>/\.(png|md|py|fig)$/i.test(f)&&/(phase13|crm|qalo|evidence)/i.test(f)&&!/[\\/]images[\\/](hero|home-effects)[\\/]/.test(f)),'the homepage card images in images/hero and images/home-effects are the approved, existing ones');
const size=dist.reduce((s,f)=>s+statSync(f).size,0);
for(const r of results)console.log(`${r.ok?'PASS':'FAIL'}  ${r.name}${r.detail?`  (${r.detail})`:''}`);
console.log(`dist: ${dist.length} files, ${(size/1048576).toFixed(1)} MB`);
process.exit(results.every(r=>r.ok)?0:1);
