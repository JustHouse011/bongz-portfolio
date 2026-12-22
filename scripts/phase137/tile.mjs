// Tiles screenshots into one labelled sheet for visual review. node tile.mjs out.png cols width file...
import sharp from 'sharp';
const [out,cols,w,...files]=process.argv.slice(2),W=+w;
const metas=await Promise.all(files.map(f=>sharp(f).metadata())),H=Math.round(W*metas[0].height/metas[0].width),C=+cols,L=[];
for(const [i,f] of files.entries()){const x=(i%C)*(W+6),y=Math.floor(i/C)*(H+26);
 L.push({input:Buffer.from(`<svg width="${W}" height="22"><rect width="100%" height="100%" fill="#000"/><text x="5" y="16" font-size="14" fill="#ff0" font-family="Arial">${f.split(/[\\/]/).pop()}</text></svg>`),left:x,top:y});
 L.push({input:await sharp(f).resize(W,H,{fit:'contain',background:'#777'}).toBuffer(),left:x,top:y+22});}
await sharp({create:{width:C*(W+6),height:Math.ceil(files.length/C)*(H+26),channels:3,background:'#f00'}}).composite(L).png().toFile(out);
