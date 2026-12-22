import sharp from 'sharp';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
// Import configuration through a temporary TypeScript build, with no added dependency.
import ts from 'typescript';
const source=await readFile('src/config/homeEffects.ts','utf8'),js=ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022});
const {homeArtworks}=await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
const dir='public/images/home-effects';await mkdir(dir,{recursive:true});const report=[];
for(const art of homeArtworks){
 const path='public'+art.source,bytes=await readFile(path),meta=await sharp(bytes).metadata(),w=2048,h=Math.round(w/art.aspect),poly=p=>p.map(([x,y])=>`${x*w},${y*h}`).join(' ');
 const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
 const outlines=art.regions.map(r=>`<polygon points="${poly(r.polygon)}"/>`).join('');
 let detail=art.body?`<polygon points="${poly(art.body)}"/><polygon points="${poly(art.screen)}"/>`:'';if(art.screen.length){const s=art.screen;for(const t of [.2,.4,.6,.8]){const p=(u,v)=>[(1-v)*((1-u)*s[0][0]+u*s[1][0])+v*((1-u)*s[3][0]+u*s[2][0]),(1-v)*((1-u)*s[0][1]+u*s[1][1])+v*((1-u)*s[3][1]+u*s[2][1])];const a=p(t,0),b=p(t,1),c=p(0,t),d=p(1,t);detail+=`<path d="M${a[0]*w} ${a[1]*h}L${b[0]*w} ${b[1]*h}M${c[0]*w} ${c[1]*h}L${d[0]*w} ${d[1]*h}"/>`;}}
 if(art.id==='home')detail='<path d="M890 1060L903 820 913 620 914 440 949 343 970 258 987 170 1024 133 1070 142 1096 185 1092 242 1100 291 1150 343 1217 392 1252 475 1260 638 1240 810 1201 1019M934 470L990 355 1050 505 1078 393M1018 508L969 889"/>';
 const blueprint=svg(`<title>Illustrative construction study aligned to original artwork, not source design files</title><g fill="none" stroke="#FFB912" stroke-width="2.1" stroke-linejoin="round">${outlines}<g opacity=".42" stroke-width="1">${detail}</g></g>`);
 await writeFile(`${dir}/${art.id}-blueprint.svg`,blueprint);await sharp(Buffer.from(blueprint)).png().toFile(`${dir}/${art.id}-blueprint.png`);
 await sharp(Buffer.from(svg(`<g fill="white">${outlines}</g>`))).png().toFile(`${dir}/${art.id}-regions.png`);
 await sharp(Buffer.from(svg(`<g fill="white">${outlines}${art.screen.length?`<polygon points="${poly(art.screen)}"/>`:''}${art.body?`<polygon points="${poly(art.body)}"/>`:''}</g>`))).png().toFile(`${dir}/${art.id}-depth.png`);
 // Region map and a conservative local background patch. It is only exposed in
 // narrow vacated strips during movement; original pixels own every settled frame.
 const image=await sharp(bytes).resize(w,h).ensureAlpha().raw().toBuffer(),fills=[];
 for(const r of art.regions){const xs=r.polygon.map(p=>p[0]),ys=r.polygon.map(p=>p[1]),x=Math.max(0,Math.round((Math.min(...xs)-.012)*w)),y=Math.min(h-1,Math.max(0,Math.round((Math.min(...ys)+.01)*h))),i=(y*w+x)*4;fills.push(`<polygon points="${poly(r.polygon)}" fill="rgb(${image[i]},${image[i+1]},${image[i+2]})"/>`)}
 await sharp(bytes).resize(w,h).composite([{input:Buffer.from(svg(fills.join('')))}]).webp({quality:98}).toFile(`${dir}/${art.id}-patch.webp`);
 report.push({id:art.id,source:art.source,width:meta.width,height:meta.height,sha256:createHash('sha256').update(bytes).digest('hex'),regions:art.regions.map(r=>r.name),method:art.id==='home'?'protected photographic shader':'source-pixel polygon layers; local sampled-colour concealed-background approximation',blueprint:'illustrative image-aligned construction'});
}
await writeFile('home7-asset-audit.json',JSON.stringify(report,null,2));console.log('Original images untouched; auxiliary blueprints and local background patches generated.');
