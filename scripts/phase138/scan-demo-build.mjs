// Phase 13.8: scans a production build of the isolated CRM demonstration before it is deployed, and again against the
// deployed site's files afterwards. Prints counts and file names only: no sensitive value is ever printed or stored.
// The hosted CRM's known credential values are read at run time from the original source, read-only, purely to prove
// they are absent; they are not copied anywhere.
//   node scripts/phase138/scan-demo-build.mjs <dist folder> [--live <https://demo-address>]
import {readFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {join,relative} from 'node:path';
const [dir,flag,live]=process.argv.slice(2);if(!dir)throw new Error('usage: scan-demo-build.mjs <dist> [--live <url>]');
const original='C:/Users/Bongani Nombamba/OneDrive - eNL Mutual Bank/New folder/Qalo Web Portal/src/lib/demoAuth.ts';
const secrets=[];if(existsSync(original)){const t=readFileSync(original,'utf8');
 for(const m of t.matchAll(/['"`]([^'"`\s]+@[^'"`\s]+)['"`]/g))secrets.push(['hosted CRM sign-in email',m[1]]);
 for(const m of t.matchAll(/(password[A-Za-z_]*)\s*[:=]\s*['"`]([^'"`]{6,})['"`]/gi))if(!/key$/i.test(m[1]))secrets.push(['hosted CRM sign-in password',m[2]])}
const walk=d=>readdirSync(d).flatMap(f=>{const p=join(d,f);return statSync(p).isDirectory()?walk(p):[p]});
let files=(flag==='--live'?[]:walk(dir)).filter(f=>/\.(js|css|html|json|txt|svg|map|webmanifest|xml)$/.test(f)).map(f=>[relative(dir,f),readFileSync(f,'utf8')]);
if(flag==='--live'&&live){ // the deployed site: fetch its HTML and every script and stylesheet it references
 const base=live.replace(/\/$/,'');const html=await (await fetch(base+'/demo')).text();files=[['(live) /demo',html]];
 for(const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g))files.push([`(live) ${m[1]}`,await (await fetch(base+m[1])).text()]);}
const forbidden=(flag==='--live'?[]:walk(dir)).filter(f=>/\.(zip|md|fig)$/i.test(f)||/(?:^|[\\/])(?:docs|checkpoints)(?:[\\/])/.test(f));
if(forbidden.length)throw new Error('Internal documents or archives in output: '+forbidden.length);
const checks=[
 // A credential counts only as a quoted literal: an 8-character run inside a library's ID alphabet is not a credential.
 ...secrets.map(([n,v])=>[n,s=>['\'','"','`'].reduce((a,q)=>a+s.split(q+v+q).length-1,0)]),
 ['work email address (@enlbank.co.za)',s=>(s.match(/[A-Za-z0-9._%+-]+@enlbank\.co\.za/gi)||[]).length],
 ['Supabase project address',s=>(s.match(/[a-z0-9]{20}\.supabase\.co/gi)||[]).length],
 ['JWT-shaped token',s=>(s.match(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}/g)||[]).length],
 ['API key patterns (sk_, pk_live, AKIA, ghp_, xox)',s=>(s.match(/\b(sk_(live|test)_[A-Za-z0-9]{8,}|pk_live_[A-Za-z0-9]{8,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|xox[bpa]-[A-Za-z0-9-]{10,})/g)||[]).length],
 ['private repository reference',s=>(s.match(/github\.com\/JustHouse011|bongz-portfolio|Qalo Web Portal|OneDrive/gi)||[]).length],
 // React Router parses URLs against a bare `http://localhost` base: that is library code, not a link. Ports and 127.0.0.1 are links.
 ['local address with a port, or 127.0.0.1',s=>(s.match(/\blocalhost:\d+|\b127\.0\.0\.1/g)||[]).length],
 ['IPv6 loopback and private network URL destinations',s=>(s.match(/https?:\/\/(?:\[(?:::1|f[cd][0-9a-f:]*|fe80:[0-9a-f:]*)\]|(?:10|127)\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|169\.254\.\d+\.\d+|0\.0\.0\.0|[a-z0-9-]+\.local)(?=[:/\s"'`]|$)/gi)||[]).length],
 ['email addresses outside example domains',s=>[...s.matchAll(/[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g)].filter(m=>!/(^|\.)(example\.(com|org|net|co\.za|invalid|test)|example\.invalid|invalid|test|localhost)$/i.test(m[1])&&!/\.(png|webp|svg|js|css)$/i.test(m[1])).length],
];
const info=[['public bank website (enlbank.co.za, brand link)',s=>(s.match(/(?<!@)\benlbank\.co\.za/gi)||[]).length],['bare http://localhost (router URL base)',s=>(s.match(/http:\/\/localhost(?![:\w])/g)||[]).length]];
let bad=0;console.log(`scanned ${files.length} files in ${flag==='--live'?live:dir}; ${secrets.length} known hosted-CRM values loaded (not shown)`);
for(const [name,count] of checks){const hits=files.map(([f,t])=>[f,count(t)]).filter(([,n])=>n>0);const total=hits.reduce((a,[,n])=>a+n,0);
 if(total)bad++;console.log(`${total?'FIND':'PASS'}  ${name}: ${total}${total?'  in '+hits.map(([f,n])=>`${f} (${n})`).join(', '):''}`)}
for(const [name,count] of info)console.log(`INFO  ${name}: ${files.reduce((a,[,s])=>a+count(s),0)}`);
const html=files.find(([f])=>/index\.html$|\/demo$/.test(f))?.[1]??'';console.log(`${/noindex/.test(html)?'PASS':'FIND'}  robots meta noindex on the demo page`);if(!/noindex/.test(html))bad++;
process.exitCode=bad?1:0;
