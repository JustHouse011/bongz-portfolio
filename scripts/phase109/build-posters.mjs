// Turns the captured starting screens into the still pictures shown before launch. node scripts/phase109/build-posters.mjs <captures folder>
import sharp from 'sharp';import fs from 'node:fs';
const from=process.argv[2],to='src/case-studies/enl-mutual-bank/assets/prototype',nodes={onboarding:['4-746','9-28811','9-49850'],dashboard:['4-789','9-28853','9-49904'],payments:['9-24538','9-36607','9-58218'],accounts:['4-8942','9-35456','9-56667'],services:['9-27132','9-39243','9-59663'],documents:['4-17734','9-44305','9-62678']};
for(const [name,ids] of Object.entries(nodes))for(const [i,kind] of ['desktop','tablet','mobile'].entries()){
 const file=`${to}/${name}-${kind}.webp`;await sharp(`${from}/${kind}-${ids[i]}-min-zoom.png`).resize({width:[1440,1100,700][i],withoutEnlargement:true}).webp({quality:82}).toFile(file);console.log(file,Math.round(fs.statSync(file).size/1024)+' KB')}
