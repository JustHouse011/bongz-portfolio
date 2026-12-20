// Fails when a folder meant for the public holds a document, private detail or review note.
// node scripts/phase10/check-public-build.mjs [dist]
import fs from 'node:fs';import path from 'node:path';
const root=process.argv[2]??'dist';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk(root),allowed=/\.(html|css|js|json|txt|xml|svg|png|jpe?g|webp|woff2)$/i,problems=[];
const text=[['email address',/[\w.+-]+@[\w-]+\.(com|co\.za|org|net|africa)\b/i],['phone number',/(?<![\d.])(\+27[ -]?\d{2}|0[6-8]\d)[ -]?\d{3}[ -]?\d{4}(?![\d.])/],['ID-like number',/(?<![\d.])\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{4}[01]\d{2}(?![\d.])/],['local path',/[A-Z]:\\+Users/],['key or secret',/(api[_-]?key|secret|service_role)["']?\s*[:=]\s*["'][^"']{12,}/i],['internal review note',/Kept out of public wording|controls that do nothing/]];
for(const file of files){const name=path.relative(root,file).replaceAll('\\','/');
 if(name!=='.htaccess'&&!allowed.test(name))problems.push(`unexpected file: ${name}`);
 if(/\bcv\b|_cv_|resume|curriculum/i.test(name))problems.push(`looks like a CV: ${name}`);
 if(/\.(html|css|js|json|txt|xml|svg)$/i.test(name)){const body=fs.readFileSync(file,'utf8');for(const [label,pattern] of text){const hit=body.match(pattern);if(hit)problems.push(`${label}: ${name} near character ${hit.index}`)}}}
console.log(`${files.length} files checked in ${root}`);
if(problems.length){console.error(problems.join('\n'));process.exit(1)}console.log('No documents, private details or review notes found.');
