import sharp from 'sharp';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const dir='public/images/cinematic-lab';await mkdir(dir,{recursive:true});
await sharp(`${dir}/portrait-matte.svg`).resize(2560,1440).png().toFile(`${dir}/portrait-matte.png`);
const type=JSON.parse(await readFile('src/components/cinematic-lab/inter-type.json','utf8'));
for(const [i,record]of Object.values(type).entries()){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="${Math.round(2000*.85/record.width)}" viewBox="0 -.8 ${record.width} .85"><path fill="white" fill-rule="nonzero" d="${record.paths.join(' ')}"/></svg>`;
 await sharp(Buffer.from(svg)).png().toFile(`${dir}/type-${i}.png`);
}
const file='public/images/hero/eNL Mutual Bank.png',bytes=await readFile(file);
const {data,info}=await sharp(bytes).removeAlpha().raw().toBuffer({resolveWithObject:true});
// Bilinear registration of the actual visible screen corners. No invented UI,
// inpainting or replacement data. Source presentation pixels remain untouched.
const screens=[
 ['desktop',[[.413,.224],[.681,.224],[.682,.531],[.412,.531]],1440,826],
 ['website',[[.12,.277],[.388,.277],[.384,.572],[.113,.572]],1024,564],
 ['transfer',[[.708,.283],[.973,.283],[.978,.571],[.703,.571]],1200,653],
 ['phone-welcome',[[.414,.625],[.488,.625],[.488,.935],[.414,.935]],444,930],
 ['phone-home',[[.517,.596],[.598,.596],[.598,.936],[.517,.936]],486,1020],
 ['phone-account',[[.631,.636],[.700,.636],[.700,.935],[.631,.935]],414,897],
];
for(const [name,q,w,h]of screens){const out=Buffer.alloc(w*h*3);for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const u=x/(w-1),v=y/(h-1),sx=((1-v)*((1-u)*q[0][0]+u*q[1][0])+v*((1-u)*q[3][0]+u*q[2][0]))*(info.width-1),sy=((1-v)*((1-u)*q[0][1]+u*q[1][1])+v*((1-u)*q[3][1]+u*q[2][1]))*(info.height-1),ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy;
 for(let c=0;c<3;c++){const at=(xx,yy)=>data[(Math.min(info.height-1,yy)*info.width+Math.min(info.width-1,xx))*3+c];out[(y*w+x)*3+c]=(1-fy)*((1-fx)*at(ix,iy)+fx*at(ix+1,iy))+fy*((1-fx)*at(ix,iy+1)+fx*at(ix+1,iy+1))}
 }await sharp(out,{raw:{width:w,height:h,channels:3}}).webp({quality:98}).toFile(`${dir}/${name}.webp`)}
await writeFile(`${dir}/provenance.json`,JSON.stringify({source:file,sha256:createHash('sha256').update(bytes).digest('hex'),method:'Bilinear registration of existing presentation screen pixels; names and account number are fictional (Phase 10.9.2)',screens:screens.map(([name,corners,width,height])=>({name,corners,width,height}))},null,2));
console.log('Six registered real eNL screen crops generated. Original image unchanged.');
