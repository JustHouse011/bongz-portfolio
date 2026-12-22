// Phase 13.8: verifies the two public destinations before either experience is switched on. Run it after the owner shares
// the Figma copy and after the demo is deployed, with the values the production build will use:
//   VITE_CRM_FIGMA_KEY=<public copy key> VITE_CRM_DEMO_URL=https://<demo>/demo FIGMA_MASTER_KEY=<master, run time only> \
//     node scripts/phase138/verify-destinations.mjs
// Either part is skipped when its value is not given. Nothing is printed that is not already public.
import {chromium} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const key=(process.env.VITE_CRM_FIGMA_KEY??'').trim(),demo=(process.env.VITE_CRM_DEMO_URL??'').trim(),master=(process.env.FIGMA_MASTER_KEY??'').trim();
const results=[];const check=(n,ok,d='')=>results.push({n,ok:!!ok,d});const b=await chromium.launch();
if(key){
 check('Figma: key has the public key format',/^[A-Za-z0-9]{22}$/.test(key));
 check('Figma: key is not the private master',master?key!==master:false,master?'':'FIGMA_MASTER_KEY not given: cannot prove it');
 // Every journey's starting node, read from the portfolio's own configuration.
 const src=readFileSync('src/case-studies/enl-qalo-crm/prototype.ts','utf8');const starts=[...src.matchAll(/(desktop|tablet|mobile):\['(\d+:\d+)'/g)].map(m=>[m[1],m[2]]);
 const page={desktop:'1:3',tablet:'1:4',mobile:'1:5'};check('Figma: starting points read',starts.length>=30,`${starts.length}`);
 const c=await b.newContext();const p=await c.newPage();let bad=[];
 for(const [kind,node] of starts){// The same address the viewer's "Open in Figma" link uses (src/components/case-study/prototype/links.ts, tabUrl).
  const url=`https://www.figma.com/proto/${key}/prototype?`+new URLSearchParams({'node-id':node.replace(':','-'),'page-id':page[kind],'starting-point-node-id':node,'hide-ui':'1',scaling:'scale-down'});
  const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000}).catch(()=>null);await p.waitForTimeout(2500);
  const text=(await p.locator('body').innerText().catch(()=>'')).slice(0,4000);
  if(!r||r.status()>=400||/log in to|sign in to|private|doesn.t exist|no access|request access/i.test(text))bad.push(`${kind} ${node} (${r?.status()??'no response'})`);}
 check('Figma: every starting point opens signed out, with no access wall',!bad.length,bad.join(', '));await c.close();
}else check('Figma: VITE_CRM_FIGMA_KEY not given (skipped)',true);
if(demo){
 const u=new URL(demo);check('Demo: https, public host',u.protocol==='https:'&&!/^(localhost|127\.|\[::1\]|.*\.localhost$)/.test(u.hostname));
 const c=await b.newContext();const p=await c.newPage();const r=await p.goto(demo,{waitUntil:'networkidle'});check('Demo: /demo answers 200',r?.status()===200);
 check('Demo: not indexed (noindex)',/noindex/.test(await p.locator('meta[name=robots]').getAttribute('content').catch(()=>'')??''));
 check('Demo: entry offers four roles and Enter CRM Demo',await p.locator('input[name=role]').count()===4&&await p.getByRole('button',{name:'Enter CRM Demo'}).count()===1);
 const back=await p.getByRole('link',{name:/portfolio/i}).first().getAttribute('href').catch(()=>null);check('Demo: Return to portfolio points to the live portfolio',/^https:\/\/bongz\.co\.za/.test(back??''),back??'');
 await c.close();
 try{const out=execFileSync('node',['scripts/phase138/scan-demo-build.mjs','-','--live',u.origin],{encoding:'utf8'});check('Demo: live files scan clean',true,out.split('\n')[0])}catch(e){check('Demo: live files scan clean',false,String(e.stdout??e).slice(0,600))}
}else check('Demo: VITE_CRM_DEMO_URL not given (skipped)',true);
await b.close();for(const r of results)console.log(`${r.ok?'PASS':'FAIL'}  ${r.n}${r.d?'  ('+r.d+')':''}`);process.exitCode=results.every(r=>r.ok)?0:1;
