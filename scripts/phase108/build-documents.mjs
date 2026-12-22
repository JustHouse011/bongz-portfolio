/** Writes the storyboard page and the picture inventory from the same content as the review. */
import fs from 'node:fs/promises';import path from 'node:path';
import {assets} from './assets.mjs';import {chapters,demo} from './content.mjs';import {diagrams} from './diagrams.mjs';
const root=path.resolve(import.meta.dirname,'../..'),out=path.join(root,'docs/phase108-enl-review'),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const sizes=JSON.parse(await fs.readFile(path.join(out,'assets/sizes.json'),'utf8')),index=JSON.parse(await fs.readFile(path.join(root,'artifacts/phase108/figma-exports/index.json'),'utf8')),by=Object.fromEntries(assets.map(a=>[a.id,a]));
const use={},add=(id,c,cap)=>((use[id]??={ch:new Set(),cap:[]}).ch.add(c),cap&&use[id].cap.push(cap)),pics={},dias={};
add('home-desktop','Opening');add('home-tablet','Opening');add('home-mobile','Opening');
for(const c of chapters){pics[c.id]=[];dias[c.id]=[];const fig=f=>f.items.forEach(i=>{add(i.id,c.n,f.caption);pics[c.id].push(i.id)});for(const b of c.blocks){if(b.k==='fig')fig(b);if(b.k==='decision')fig(b.visual);if(b.k==='ann'){add(b.id,c.n,b.caption);pics[c.id].push(b.id)}if(b.k==='dia')dias[c.id].push(b.name);if(b.k==='demo')demo.forEach(d=>d.steps.forEach(([id,t])=>{add(id,c.n,t);pics[c.id].push(id)}))}pics[c.id]=[...new Set(pics[c.id])]}

const S={
introduction:['Say what the portal is, who it serves and what I did, before any detail.','Opening composition at full width, then a narrow reading column and a three-column project profile.','Name, then product, then one sentence, then the product itself. The profile comes last because it is reference material.','Keep the approved cinematic opening unchanged. The new text follows it.','Three devices overlap, with the desktop picture rising into the first screen.','The composition stays together at phone width; the profile becomes one column.','The opening is still. The chapter begins on plain black.'],
context:['Turn seven needs into problems a reader can see.','Large figures, an annotated dashboard, a paired comparison, a sequence diagram and a device composition, separated by short text.','Scale first (26, 69, 5), then the seven problems in the order a customer meets them.','Scene 2, Two applications, one scale, belongs directly after the figures. Scene 3, Two kinds of complexity, closes the chapter.','Annotation list sits beside the dashboard.','Annotation list moves below the picture; the numbers on it match. The sequence runs down the page.','Background changes from black to warm black.'],
objectives:['Connect each problem to an aim and to something that was built.','Two sets of short cards and one table.','Product aims before engineering aims, because the second serves the first. The table is the summary.','None needed. A quiet chapter between two visual ones.','Three columns of cards.','Cards and table rows stack, and each table value keeps its label.','Plain cut.'],
discovery:['Show the thinking that gives each service its requirements.','Two large diagrams with explanation around them.','Customer intention on the left, answer on the right. Accounts at the centre of the service model.','None needed.','Diagrams use the full page width.','Both diagrams are redrawn as vertical versions with the same wording.','Lines draw once when the diagram arrives.'],
approach:['Explain how I move between design and code.','One wide diagram between two short passages.','The order of work, then the return line from validation to requirements.','Scene 4, What I did, keeps its place at the start of the story. Its wording stays as approved.','Six columns.','Six stacked stages with the return line on the right edge.','Lines draw once.'],
architecture:['Make the structure of the portal and its main flows readable.','Structure diagram, two navigation pictures, then five flows with a short introduction each.','Whole product first, then navigation, then one flow at a time.','Gold line language continues from About Me and Expertise. The approved effort routes graph can sit beside Registration.','Flows run left to right with decisions as six-sided shapes.','Flows run top to bottom. Each option becomes a labelled group.','Ground changes to eNL purple, then returns to black. Lines draw once.'],
contribution:['State what I did, clearly and without claiming the work of others.','Contribution diagram, then four short passages, with one desktop and phone comparison.','Skill, then the decision it led to, then where it can be seen.','None needed.','Comparison uses a wide and a narrow column.','Pictures stack, desktop first.','Return to black.'],
decisions:['Show judgement: what was chosen, against what, and at what cost.','Six repeated sections. Each has a title, seven short answers and its own picture arrangement.','Problem, importance and constraints on the first row; approach beside its alternative; contribution beside its outcome.','Decision 3 can use scene 6, Repeat the facts. Decision 4 can use scene 8, Follow the menu. Decision 2 can use scene 7, One frame.','Three answers, then pairs.','One column; the labels carry the structure.','A thin rule separates decisions.'],
experience:['The main showcase: seven experiences from application to records.','Large numbered openings. Each experience has an introduction in five parts, then full-width, split, sequence and grid arrangements.','Customer’s own question is the largest text in each introduction. Pictures outweigh words.','Experience 1 can open with scene 5, Small steps.','Application steps scroll sideways as a strip; transactions read as numbered sequences.','The strip is moved with a thumb; sequences stack in order. Every picture opens larger.','Pictures rise slightly as they arrive. Nothing loops.'],
system:['Present the visual language and the retrospective component library.','Large figures, colour, type, spacing, icons, then a two-column component wall.','Foundations before components, components before responsive forms.','None needed.','The only light chapter, so the pale interface parts are seen on their own ground.','Component wall becomes one column.','The change from black to pale lilac marks the halfway point of the page.'],
engineering:['Explain how the frontend is built and what I would change.','One table, four diagrams, two picture groups, with substantial text.','Architecture, interaction, state, then responsive behaviour, then honest assessment.','Scene 8, Follow the menu, is an alternative to the still responsive diagram.','Architecture narrows as it descends from address to tokens.','Layers stack at equal width.','Return to black. Lines draw once.'],
validation:['Give the evidence and its limits.','Seven figures, a dot for every journey check, a list and one bar chart.','Coverage, then what was checked, then how closely it matches.','Scene 9, The check that missed it, can follow the bar chart.','Thirty-two dots on a row.','Sixteen dots on a row; bars keep their values beside the label.','Plain cut.'],
outcomes:['Separate what exists from what is hoped for.','Four columns: implemented, validated, intended, proposed.','Solid lines for what is done, broken lines for what is not.','Scene 10, What exists and what comes next, can replace the four columns if you prefer motion here.','Four columns.','One column, in the same order.','Plain cut.'],
evaluation:['Show mature criticism with a next step for each point.','Four findings, title on the left and argument on the right, then two reflections.','Finding, consequence, next step.','None needed. The approved evaluation stays as text.','Two columns.','One column; the next step keeps its gold line.','Ground changes to eNL purple.'],
conclusion:['Close with confidence and let the reader use the product for themselves.','Short summary, a walkthrough with five journeys, a phone gallery, three design details and a closing composition.','Words first, then the walkthrough as the largest element.','The approved cinematic closing can follow the last composition unchanged.','Walkthrough picture beside its explanation.','Picture above its explanation; tabs scroll sideways.','Ends on black with the next project, eZiTransact.'],
};
const L=['Purpose','Layout','Visual order','Approved scenes and adjustments','Desktop','Phone','Transition'];
const page=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Visual storyboard | eNL case study</title><link rel="icon" href="assets/bongz-logo.svg"><link rel="stylesheet" href="review.css"><style>
main .in>h1{font-size:clamp(44px,7vw,104px)}.sb{border-top:1px solid var(--line);padding:clamp(48px,6vw,88px) 0}.sb h2{font-size:clamp(30px,4vw,56px);max-width:none;margin-bottom:32px}.sb .num{margin-bottom:14px}.sb dl{display:grid;grid-template-columns:repeat(3,1fr);gap:24px var(--gap);margin:0 0 36px}.sb dt{color:var(--gold);font-size:15px}.sb dd{margin:4px 0 0;font-size:16px;line-height:1.55}.th{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end}.th figure{margin:0}.th img{height:150px;width:auto;max-width:280px;object-fit:cover;object-position:top;border-radius:8px;background:#fff}.th img[src*="/c-"],.th img[src*="/ds-"]{object-fit:contain}.th .d img{background:#0b0a08;object-fit:contain;border:1px solid var(--line)}.th small{display:block;font:13px/1.5 'Inter Variable',sans-serif;color:var(--dim);max-width:280px;overflow-wrap:anywhere}.top{padding:72px 0 64px}.top p{max-width:720px}@media(max-width:760px){.sb dl{grid-template-columns:1fr}.th img{height:110px;max-width:40vw}.th small{max-width:40vw}}</style></head><body><main><div class="in"><div class="top"><img src="assets/bongz-logo.svg" alt="Bongz" width="72" height="72"><h1>Visual storyboard</h1><p>How each of the fifteen chapters is composed, which real pictures and diagrams it uses, and where the approved cinematic scenes fit. The scenes are proposals for the later integration: nothing in the portfolio has changed.</p><p><a href="index.html">Open the illustrated case study</a></p></div>
${chapters.map(c=>`<section class="sb"><span class="num">${c.n}</span><h2><a href="index.html#${c.id}" style="text-decoration:none">${esc(c.title)}</a></h2><dl>${L.map((l,i)=>`<div><dt>${l}</dt><dd>${esc(S[c.id][i])}</dd></div>`).join('')}</dl><div class="th">${(c.id==='introduction'?['home-desktop','home-tablet','home-mobile']:pics[c.id]).map(id=>`<figure><img loading="lazy" src="assets/${id}${sizes[id].small?'-720':''}.webp" alt="${esc(by[id].alt)}"><small>${id}</small></figure>`).join('')}${dias[c.id].map(n=>`<figure class="d"><img loading="lazy" src="diagrams/${n}-wide.svg" alt="${esc(diagrams[n].title)}"><small>Diagram: ${n}</small></figure>`).join('')}</div></section>`).join('')}</div></main></body></html>`;
await fs.writeFile(path.join(out,'storyboard.html'),page);

const conf=a=>/transactions/.test(a.id)&&!/mobile/.test(a.id)?'Invented customers. Shop and service names appear as plain text (no logos)':/payments|beneficiary|pay-|bill/.test(a.id)?'Invented customers. Bank or biller names may appear as plain text (no logos)':/transfer-check|electricity-code/.test(a.id)?'Invented data. Shows the portal’s own test hint under the code':/^ds-|^c-/.test(a.id)?'Design reference, no customer data':'Invented customers, masked or zero numbers';
const row=r=>`| ${r.map(x=>String(x).replace(/\|/g,'/')).join(' | ')} |`,lines=[];let bytes=0;
for(const a of assets){const s=sizes[a.id],e=index.find(x=>x.file===a.src+'.png'),u=use[a.id];bytes+=s.bytes;lines.push(row([`${a.id}.webp`,`${a.src}.png`,e?.title??'',a.device,u?[...u.ch].join(', '):'Not used',a.purpose,u?.cap[0]??'',`WebP, ${s.width} × ${s.height}`,`${Math.round(s.bytes/1024)} KB${s.small?', plus 720 px version':''}`,conf(a)]))}
const raw=index.length,usedSrc=new Set(assets.filter(a=>use[a.id]).map(a=>a.src));
const inv=`# Phase 10.8: picture inventory, eNL case study

Every interface picture in the review is a real export of the approved Figma file, made on 17 December 2026 without changing it. Nothing was redrawn, generated or taken from stock.

- Exported from Figma: ${raw} pictures at twice their size (PNG), kept in \`artifacts/phase108/figma-exports/\`.
- Prepared for the review: ${assets.length} WebP pictures, ${Math.round(bytes/1024).toLocaleString('en-GB')} KB in all, in \`docs/phase108-enl-review/assets/\`.
- Used in the review: ${Object.keys(use).length} pictures from ${usedSrc.size} exports, and ${Object.keys(diagrams).length} diagrams.
- Pictures below the first screen load only when they are needed. Phones get the 720 px version where one exists.

## Interface pictures

${row(['File','Figma export','Figma frame or component','Device','Chapters','Purpose','First caption','Format and size','Optimised','Confidentiality'])}
${row(Array(10).fill('---'))}
${lines.join('\n')}

## Diagrams

Drawn for this case study from the finished portal. Each has a wide and a tall SVG version in \`docs/phase108-enl-review/diagrams/\`.

${row(['Diagram','Shows','Chapter'])}
${row(Array(3).fill('---'))}
${Object.entries(diagrams).map(([k,d])=>row([k,d.title,chapters.find(c=>dias[c.id].includes(k))?.n??''])).join('\n')}

## Brand files

| File | Source | Note |
| --- | --- | --- |
| bongz-logo.svg | Bongz portfolio | Unchanged |
| enl-logo-white.webp | Figma component "Brand / eNL logo" | White version for dark grounds, made from the exported logo. The portal uses the logo in white on its own purple opening page |

## Left out, and why

| Item | Reason |
| --- | --- |
| Account menu opened on desktop (accounts--menu-pay) | Not found as a separate screen in Figma. The four menus are shown from the component library instead, and the caption says so |
| Full landing page photographs, and partner, network and voucher logos | They are grey placeholders in the Figma file, so those parts are not shown |
| Variable architecture board (00) and inferred colours board (02) | They contain working notes that are not part of the story |
| Headings of the foundation boards | Cropped, because they contain working notes |
| Transactions filter and date panels | Exported, then left out: the panels are so narrow in the portal that their labels are cut |
| The existing homepage picture of the eNL project | Not used. It shows a person’s name and a full account number that you have not yet confirmed as invented |
| transfer-done-mobile, security, c-toggle | Prepared, not needed |
`;
await fs.writeFile(path.join(root,'docs/phase108-enl-asset-inventory.md'),inv);
console.log('storyboard',Math.round(page.length/1024)+'KB','inventory rows',lines.length);
