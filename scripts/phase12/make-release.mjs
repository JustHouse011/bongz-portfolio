// Copies only what the website needs to a new folder, ready for GitHub. The project itself is never changed.
// node scripts/phase12/make-release.mjs <new folder>
import fs from 'node:fs';import path from 'node:path';
const to=process.argv[2];if(!to)throw Error('Give the new folder');if(fs.existsSync(to)&&fs.readdirSync(to).length)throw Error(`${to} is not empty`);
const take=['src','public','tests','index.html','package.json','package-lock.json','tsconfig.json','vite.config.ts','playwright.config.ts','eslint.config.js','scripts/phase10/check-public-build.mjs','scripts/phase10/check-routes.mjs','scripts/phase10/serve-htaccess.mjs','artifacts/phase77/before.json'];
// Working notes that the site does not use, and superseded drafts. Some name findings about the bank's portal.
const leave=['src/case-studies/enl-mutual-bank/evaluation.json','src/case-studies/enl-mutual-bank/assets/provenance.json','src/components/cinematic-studio/assets/provenance.json'];
for(const f of take)fs.cpSync(f,path.join(to,f),{recursive:true,filter:s=>!leave.includes(path.relative('.',s).replaceAll('\\','/'))});
const edit=(f,...pairs)=>{const p=path.join(to,f);let s=fs.readFileSync(p,'utf8');for(const [a,b] of pairs){if(!s.includes(a))throw Error(`${f}: not found: ${a}`);s=s.replaceAll(a,b)}fs.writeFileSync(p,s)};
fs.writeFileSync(path.join(to,'src/case-studies/enl-mutual-bank/internal.ts'),"import type {InternalReview} from '../types';\n/** Local review only. This module is never imported by a production build. */\nexport const internal:InternalReview={confirm:{},approval:[],notes:{}};\n");
// The narrative keeps only the part the opening reads.
const n=path.join(to,'src/case-studies/enl-mutual-bank/narrative.json');fs.writeFileSync(n,JSON.stringify({disciplines:JSON.parse(fs.readFileSync(n,'utf8')).disciplines},null,1)+'\n');
// The private Figma file is not named, not even in a test.
edit('src/case-studies/ezitransact/ezitransact.test.ts',["expect(text).not.toMatch(/AqJKCGOzWxctk0Qmbb147c/);expect(prototype.fileKey).toMatch(/^\\w{22}$/)","expect(prototype.fileKey).toBe('PqI7jDbFVO7fw6tRQDDr8c');expect(text.match(/figma\\.com\\/[^\"']*/g)??[]).toEqual([])"]);
edit('scripts/phase10/check-routes.mjs',['Bongani_Nombamba_CIO_CV_Revised','private-document']);
fs.mkdirSync(path.join(to,'docs'),{recursive:true});fs.copyFileSync('docs/deployment-cpanel.md',path.join(to,'docs/deployment-cpanel.md'));
edit('docs/deployment-cpanel.md',['Bongani_Nombamba_CIO_CV_Revised','private-document'],[' Then `node scripts/phase117/check-release.mjs dist`: every line must say pass.','']);
fs.copyFileSync('scripts/phase12/release/README.md',path.join(to,'README.md'));
fs.writeFileSync(path.join(to,'.gitignore'),'node_modules/\ndist/\ntest-results/\nplaywright-report/\n*.tsbuildinfo\n.env*\n\n# Pictures, recordings and reports written by the tests\n/*.png\n/*.webm\n/artifacts/*\n!/artifacts/phase77/\n\n# Private documents never belong here\n*.docx\n*.pdf\n*.zip\n');
fs.writeFileSync(path.join(to,'.gitattributes'),'# Keep every file exactly as it was tested.\n* -text\n');
console.log('Copied to',to);
