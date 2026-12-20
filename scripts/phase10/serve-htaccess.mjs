// Serves a build by following the RewriteRule lines in its own .htaccess. A rehearsal, not a replacement for Apache.
// node scripts/phase10/serve-htaccess.mjs dist 5197
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(process.argv[2]??'dist'),port=Number(process.argv[3]??5197);
const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2',json:'application/json',txt:'text/plain',xml:'application/xml'};
const rules=[];let conditions=[];
for(const line of fs.readFileSync(path.join(root,'.htaccess'),'utf8').split('\n')){const word=line.trim().split(/\s+/);
 if(word[0]==='RewriteCond'){if(word[1]!=='%{REQUEST_FILENAME}'||!/^!?-[df]$/.test(word[2]))throw Error('Unknown condition: '+line);conditions.push(word[2])}
 if(word[0]==='RewriteRule'){const flags=(word[3]??'').replace(/[[\]]/g,'').split(',');rules.push({pattern:new RegExp(word[1],flags.includes('NC')?'i':''),to:word[2],flags,conditions});conditions=[]}}
const is=(file,test)=>{const stat=fs.statSync(file,{throwIfNoEntry:false}),found=!!stat&&(test.endsWith('d')?stat.isDirectory():stat.isFile());return test.startsWith('!')?!found:found};
http.createServer((request,response)=>{
 const address=new URL(request.url,'http://localhost');let name=decodeURIComponent(address.pathname).slice(1),status=0;const file=()=>path.join(root,name);
 if(!file().startsWith(root)){response.writeHead(400).end();return}
 for(const rule of rules){const match=name.match(rule.pattern);if(!match||!rule.conditions.every(test=>is(file(),test)))continue;
  if(rule.flags.includes('F')){status=403;break}const r=rule.flags.find(flag=>flag.startsWith('R='));const to=rule.to.replace(/\$(\d)/g,(_,n)=>match[n]??'');
  if(r==='R=404'){status=404;break}if(r){response.writeHead(Number(r.slice(2)),{location:to+address.search}).end();return}if(rule.to!=='-')name=to.slice(1);break}
 if(!status&&is(file(),'-d'))name=path.posix.join(name,'index.html');if(!status&&!is(file(),'-f'))status=403;
 if(status){response.writeHead(status,{'content-type':'text/plain'}).end(String(status));return}
 response.writeHead(200,{'content-type':types[name.split('.').pop()]??'application/octet-stream','x-content-type-options':'nosniff'});fs.createReadStream(file()).pipe(response);
}).listen(port,'127.0.0.1',()=>console.log(`http://127.0.0.1:${port}`));
