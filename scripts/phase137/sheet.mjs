// Phase 13.7: contact sheets of every story picture, labelled, so each can be checked by eye.
import sharp from 'sharp';import {readdirSync,mkdirSync} from 'node:fs';
const dir=process.argv[3]??'src/case-studies/enl-qalo-crm/assets/story',out=process.argv[2];mkdirSync(out,{recursive:true});
const files=readdirSync(dir).filter(f=>/\.(webp|png)$/.test(f)&&!f.includes('-720'));
const W=480,H=300,cols=3,rows=4;
for(let s=0;s*cols*rows<files.length;s++){
 const part=files.slice(s*cols*rows,(s+1)*cols*rows),layers=[];
 for(const [i,f] of part.entries()){const x=(i%cols)*W,y=Math.floor(i/cols)*(H+24);
  layers.push({input:await sharp(`${dir}/${f}`).resize(W,H,{fit:'contain',background:'#777'}).toBuffer(),left:x,top:y+24});
  layers.push({input:Buffer.from(`<svg width="${W}" height="24"><rect width="100%" height="100%" fill="#000"/><text x="6" y="17" font-size="15" fill="#ff0" font-family="Arial">${f}</text></svg>`),left:x,top:y});}
 await sharp({create:{width:W*cols,height:(H+24)*rows,channels:3,background:'#222'}}).composite(layers).png().toFile(`${out}/sheet-${s}.png`);}
console.log(files.length);
