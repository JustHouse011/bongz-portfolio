/** Writes the illustrated page, the Markdown narrative and the diagram files from one set of content. */
import fs from 'node:fs/promises';import path from 'node:path';
import {assets} from './assets.mjs';import {chapters,demo,meta} from './content.mjs';import {diagrams} from './diagrams.mjs';
const root=path.resolve(import.meta.dirname,'../..'),out=path.join(root,'docs/phase108-enl-review');
const sizes=JSON.parse(await fs.readFile(path.join(out,'assets/sizes.json'),'utf8')),by=Object.fromEntries(assets.map(a=>[a.id,a]));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const img=(id,w='(max-width:760px) 92vw, 60vw',eager=false)=>{const a=by[id],s=sizes[id];if(!a||!s)throw Error('No picture '+id);return `<img src="assets/${id}.webp"${s.small?` srcset="assets/${id}-720.webp 720w, assets/${id}.webp ${s.width}w" sizes="${w}"`:''} width="${s.width}" height="${s.height}" alt="${esc(a.alt)}"${eager?' fetchpriority="high"':' loading="lazy"'} decoding="async">`};
const W={full:'(max-width:760px) 92vw, 1240px',wide:'(max-width:760px) 92vw, 1120px',trio:'(max-width:760px) 92vw, 400px',strip:'(max-width:760px) 74vw, 330px'};
const shot=(i,layout,eager)=>{const a=by[i.id],s=sizes[i.id],r=s.height/s.width,dialog=a.trim==='#000000'||i.id==='progress-saved',dev=a.device==='desktop'||!/mobile|tablet/.test(a.device)?'desktop':a.device;
 const limit=i.id==='apply-errors'?9:layout==='devices'?{desktop:.64,tablet:1.36,mobile:2.1}[dev]:dev==='mobile'&&!dialog?2.1:layout==='trio'||layout==='duo'?1.36:layout==='split'?1.6:9,cut=r>limit+.04&&layout!=='strip';
 return `<div class="shot ${dialog?'dialog':dev}${cut?' cut':''}"${cut?` style="--cut:1/${limit}"`:''}><button type="button" data-full="assets/${i.id}.webp" aria-label="Enlarge: ${esc(i.label??a.alt)}">${img(i.id,W[layout],eager)}</button>${i.label?`<small>${esc(i.label)}</small>`:''}</div>`};
const figure=(f,eager)=>{const cls={full:'g',wide:'g wide1',narrow:'g narrow',stack:'g',grid:'g grid',tiles:'tiles',strip:'strip',devices:'devices',split:'g split'+(f.wide?' wide':''),duo:'g duo',trio:'g trio',sequence:'g sequence'}[f.layout];if(!cls)throw Error('No layout '+f.layout);
 return `<figure><div class="${cls}"${f.layout==='strip'?' tabindex="0" role="group" aria-label="Scroll sideways to see every step"':''}>${f.items.map(i=>shot(i,f.layout,eager)).join('')}</div><figcaption>${rich(f.caption)}</figcaption></figure>`};
const used=new Set(),note=f=>f.items.forEach(i=>used.add(i.id));
const html={
 lead:b=>`<div class="t"><p class="lead">${rich(b.text)}</p></div>`,p:b=>`<div class="t"><p>${rich(b.text)}</p></div>`,h:b=>`<h3 class="t">${rich(b.text)}</h3>`,list:b=>`<div class="t"><ul>${b.items.map(i=>`<li>${rich(i)}</li>`).join('')}</ul></div>`,
 fig:b=>{note(b);return figure(b)},
 dia:b=>{const d=diagrams[b.name];if(!d)throw Error('No diagram '+b.name);return `<figure class="dia"><div class="wide">${d.wide}</div><div class="tall">${d.tall}</div><figcaption>${rich(b.caption)}</figcaption></figure>`},
 ann:b=>{used.add(b.id);return `<figure class="ann"><div class="g"><div class="pic">${img(b.id,'(max-width:1000px) 92vw, 880px')}${b.marks.map(([n,x,y,w,h])=>`<span style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><i aria-hidden="true">${n}</i></span>`).join('')}</div><ol>${b.marks.map(([n,,,,,t,x])=>`<li><i>${n}</i><div><b>${esc(t)}</b><span>${esc(x)}</span></div></li>`).join('')}</ol></div><figcaption>${rich(b.caption)}</figcaption></figure>`},
 profile:b=>`<dl class="profile">${b.rows.map(([t,x])=>`<div><dt>${esc(t)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>`,
 stats:b=>`<div class="stats${b.items.length>4?' many':''}">${b.items.map(i=>`<div><b>${esc(i.v)}</b><span>${esc(i.l)}</span></div>`).join('')}</div>${b.note?`<p class="note">${esc(b.note)}</p>`:''}`,
 cards:b=>`<div class="cards">${b.items.map(i=>`<div><h4>${esc(i.t)}</h4><p>${esc(i.x)}</p></div>`).join('')}</div>`,
 table:b=>`<table class="tbl"><thead><tr>${b.head.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r=>`<tr>${r.map((x,i)=>`<td data-h="${esc(b.head[i])}">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
 exp:b=>`<div class="exp" id="experience-${b.n}"><i aria-hidden="true">${+b.n}</i><h3>${esc(b.title)}</h3><p>${esc(b.line)}</p></div>`,
 story:b=>`<dl class="story">${b.rows.map(r=>`<div><dt>${esc(r.t)}</dt><dd>${rich(r.x)}</dd></div>`).join('')}</dl>`,
 decision:b=>{note(b.visual);return `<section class="dec"><h3><i>Decision ${+b.n}</i>${esc(b.title)}</h3><dl>${b.rows.map(r=>`<div><dt>${esc(r.t)}</dt><dd>${rich(r.x)}</dd></div>`).join('')}</dl>${figure(b.visual)}</section>`},
 finding:b=>`<section class="finding"><h3>${esc(b.title)}</h3><div>${b.text.map(t=>`<p>${esc(t)}</p>`).join('')}<p class="next"><b>Next step</b>${esc(b.next)}</p></div></section>`,
 ledger:b=>`<div class="ledger">${b.cols.map(c=>`<section><h3>${esc(c.t)}</h3><ul>${c.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></section>`).join('')}</div>`,
 demo:()=>{const data=demo.map(d=>({steps:d.steps.map(([id,text])=>{used.add(id);return{src:`assets/${id}.webp`,alt:by[id].alt,text}})}));const f=demo[0].steps[0];return `<section class="demo" aria-labelledby="walk"><h3 id="walk">Walk through the portal</h3><div class="tabs" role="tablist" aria-labelledby="walk">${demo.map((d,i)=>`<button type="button" role="tab" id="tab${i}" aria-controls="stage" aria-selected="${i===0}">${esc(d.t)}</button>`).join('')}</div><div class="stage" id="stage" role="tabpanel"><div class="view">${img(f[0])}</div><div><span class="step"></span><p aria-live="polite">${esc(f[1])}</p><div class="go"><button type="button">Back</button><button type="button">Next</button></div></div></div><script type="application/json">${JSON.stringify(data).replace(/</g,'\\u003c')}</script></section>`},
 close:()=>`<div class="close"><div><p>A fully connected prototype covers six starting points on desktop, tablet and phone. I share it as a guided walkthrough on request.</p></div><div><p style="margin-left:auto">Next project</p><b>eZiTransact</b></div></div>`,
};
const body=chapters.map(c=>{let o='';for(const b of c.blocks){if(!html[b.k])throw Error('No block '+b.k);o+=html[b.k](b)}return `<section class="ch" id="${c.id}" data-tone="${c.tone}" data-n="${c.n}" data-nav="${esc(c.nav)}" aria-labelledby="h-${c.id}"><div class="in"><header><span class="num">${c.n}</span><h2 id="h-${c.id}">${esc(c.title)}</h2></header>${o}</div></section>`}).join('\n');
['home-desktop','home-tablet','home-mobile'].forEach(i=>used.add(i));
const page=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#000000"><title>eNL Mutual Bank Customer Portal | Bongz</title><meta name="description" content="${esc(meta.headline)}"><link rel="icon" href="assets/bongz-logo.svg"><link rel="preload" href="fonts/inter-variable-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="review.css"></head><body>
<a class="skip" href="#introduction">Skip to the case study</a>
<div class="bar"><div class="in"><img src="assets/bongz-logo.svg" alt="Bongz" width="38" height="38"><b>eNL Mutual Bank Customer Portal</b><button type="button" aria-expanded="false" aria-controls="menu"><i></i><span>Chapters</span><svg viewBox="0 0 14 8" aria-hidden="true"><path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div><nav class="menu" id="menu" aria-label="Chapters" hidden><ol class="in">${chapters.map(c=>`<li><a href="#${c.id}"><span>${c.n}</span>${esc(c.nav)}</a></li>`).join('')}</ol></nav><div class="progress" aria-hidden="true"></div></div>
<main><header class="hero"><div class="in"><img class="brand" src="assets/enl-logo-white.webp" width="480" height="162" alt="eNL Mutual Bank"><h1>${esc(meta.title)}<span>${esc(meta.sub)}</span></h1><p>${esc(meta.headline)}</p><div class="devices">${['home-desktop','home-tablet','home-mobile'].map(id=>shot({id},'full',true)).join('')}</div></div></header>
${body}</main>
<dialog aria-label="Larger picture"><button type="button">Close</button><div class="pan" tabindex="0"><img alt=""></div></dialog>
<script type="module" src="review.js"></script></body></html>`;
await fs.writeFile(path.join(out,'index.html'),page);

/* diagrams as files, on a dark ground so they also read in Markdown viewers */
await fs.mkdir(path.join(out,'diagrams'),{recursive:true});
for(const[k,d]of Object.entries(diagrams))for(const v of['wide','tall']){const[,w,h]=d[v].match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);await fs.writeFile(path.join(out,'diagrams',`${k}-${v}.svg`),d[v].replace(/viewBox="[^"]+"/,`viewBox="-40 -40 ${w+80} ${h+80}"`).replace('<defs>',`<rect x="-40" y="-40" width="${w+80}" height="${h+80}" fill="#0b0a08"/><defs>`))}

/* Markdown */
const A='phase108-enl-review/assets/',pic=i=>`![${by[i.id].alt}](${A}${i.id}.webp)${i.label?`\n\n*${i.label}*`:''}`,mdfig=f=>f.items.map(pic).join('\n\n')+`\n\n**${f.caption}**`,row=r=>`| ${r.join(' | ')} |`;
const md={lead:b=>b.text,p:b=>b.text,h:b=>`### ${b.text}`,list:b=>b.items.map(i=>`- ${i}`).join('\n'),fig:mdfig,dia:b=>`![${diagrams[b.name].title}](phase108-enl-review/diagrams/${b.name}-wide.svg)\n\n**${b.caption}**`,
 ann:b=>`${pic({id:b.id})}\n\n${b.marks.map(([n,,,,,t,x])=>`${n}. **${t}.** ${x}`).join('\n')}\n\n**${b.caption}**`,
 profile:b=>[row(['Project profile','']),row(['---','---']),...b.rows.map(([t,x])=>row([`**${t}**`,x]))].join('\n'),
 stats:b=>[row(b.items.map(i=>`**${i.v}**`)),row(b.items.map(()=>'---')),row(b.items.map(i=>i.l))].join('\n')+(b.note?`\n\n*${b.note}*`:''),
 cards:b=>b.items.map(i=>`**${i.t}.** ${i.x}`).join('\n\n'),table:b=>[row(b.head),row(b.head.map(()=>'---')),...b.rows.map(row)].join('\n'),
 exp:b=>`### Experience ${b.n}: ${b.title}\n\n*${b.line}*`,story:b=>b.rows.map(r=>`**${r.t}.** ${r.x}`).join('\n\n'),
 decision:b=>`### Decision ${+b.n}: ${b.title}\n\n${b.rows.map(r=>`**${r.t}.** ${r.x}`).join('\n\n')}\n\n${mdfig(b.visual)}`,
 finding:b=>`### ${b.title}\n\n${b.text.join('\n\n')}\n\n**Next step.** ${b.next}`,ledger:b=>b.cols.map(c=>`### ${c.t}\n\n${c.items.map(i=>`- ${i}`).join('\n')}`).join('\n\n'),
 demo:()=>`### Walk through the portal\n\n${demo.map(d=>`**${d.t}.** ${d.steps.map(([,t])=>t).join(' ')}`).join('\n\n')}`,
 close:()=>'A fully connected prototype covers six starting points on desktop, tablet and phone. I share it as a guided walkthrough on request.\n\n**Next project: eZiTransact**'};
const doc=`# ${meta.title}: ${meta.sub}\n\n${meta.headline}\n\n${['home-desktop'].map(id=>pic({id})).join('')}\n\n${chapters.map(c=>`## ${c.n}. ${c.title}\n\n${c.blocks.map(b=>md[b.k](b)).join('\n\n')}`).join('\n\n')}\n`;
await fs.writeFile(path.join(root,'docs/phase108-enl-case-study-rewrite.md'),doc);
const unused=assets.filter(a=>!used.has(a.id)).map(a=>a.id);
await fs.writeFile(path.join(root,'artifacts/phase108/used.json'),JSON.stringify([...used]));
console.log('pictures used',used.size,'diagrams',Object.keys(diagrams).length,'not used:',unused.join(' ')||'none','page KB',Math.round(page.length/1024));
