// Phase 13.7: turns the recaptures (PNG, 2× scale) into the study's WebP pictures at their established sizes,
// with 720 px versions where the study already had one, and composes the shared-shell comparison (2 × 2).
import sharp from 'sharp';import {existsSync} from 'node:fs';
const src=process.argv[2],dir='src/case-studies/enl-qalo-crm/assets/story';
const size={'app-qalo-overview-tablet':[768,1024],'app-qalo-overview-phone':[390,844]};
for(const name of ['app-enl-overview','app-qalo-overview','app-qalo-overview-tablet','app-qalo-overview-phone','app-role-agent','app-role-supervisor','demo-qalo-viewer','app-switcher']){
 const [w,h]=size[name]??[1440,900];await sharp(`${src}/${name}.png`).resize(w,h).webp({quality:86}).toFile(`${dir}/${name}.webp`);
 if(existsSync(`${dir}/${name}-720.webp`))await sharp(`${src}/${name}.png`).resize(720).webp({quality:84}).toFile(`${dir}/${name}-720.webp`);
}
const cell=[720,450],gap=16,layers=[];
for(const [i,n] of ['shell-enl-light','shell-qalo-light','shell-enl-dark','shell-qalo-dark'].entries())
 layers.push({input:await sharp(`${src}/${n}.png`).resize(...cell).toBuffer(),left:(i%2)*(cell[0]+gap),top:Math.floor(i/2)*(cell[1]+gap)});
const W=cell[0]*2+gap,H=cell[1]*2+gap;
const grid=await sharp({create:{width:W,height:H,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(layers).png().toBuffer();
await sharp(grid).webp({quality:86}).toFile(`${dir}/shell-compare.webp`);
if(existsSync(`${dir}/shell-compare-720.webp`))await sharp(grid).resize(720).webp({quality:84}).toFile(`${dir}/shell-compare-720.webp`);
console.log('shell-compare',W,H);
