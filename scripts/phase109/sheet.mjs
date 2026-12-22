// Joins pictures into one contact sheet. node scripts/phase109/sheet.mjs <out.png> <cell width> <columns> <files...>
import sharp from 'sharp';
const [out,w,cols,...files]=process.argv.slice(2),W=+w,C=+cols;
const t=await Promise.all(files.map(async f=>{const b=await sharp(f).resize(W-12,W-12,{fit:'inside'}).png().toBuffer({resolveWithObject:true});return b}));
await sharp({create:{width:W*Math.min(C,t.length),height:W*Math.ceil(t.length/C),channels:3,background:'#c33'}}).composite(t.map((b,i)=>({input:b.data,left:(i%C)*W+6,top:Math.floor(i/C)*W+6}))).png().toFile(out);
