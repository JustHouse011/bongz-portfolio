import sharp from 'sharp';import fs from 'node:fs/promises';import path from 'node:path';import {assets} from './assets.mjs';
const root=path.resolve(import.meta.dirname,'../..'),from=path.join(root,'artifacts/phase108/figma-exports'),to=path.join(root,'docs/phase108-enl-review/assets');
const index=JSON.parse(await fs.readFile(path.join(from,'index.json'),'utf8')),out={};
for(const a of assets){
 const f=path.join(from,a.src+'.png'),m=await sharp(f).metadata(),e=index.find(x=>x.file===a.src+'.png'),k=e.scale;
 let img=sharp(f).flatten({background:a.trim?a.trim:'#ffffff'});
 if(a.crop){const [x,y,w,h]=a.crop.map(v=>Math.round(v*k));img=sharp(await img.extract({left:x,top:y,width:Math.min(w,m.width-x),height:Math.min(h,m.height-y)}).png().toBuffer())}
 if(a.trim){let b=await img.png().toBuffer();if(a.trim==='#000000'){const raw=await sharp(b).removeAlpha().raw().toBuffer({resolveWithObject:true});const{width:W,height:H}=raw.info;let x0=W,y0=H,x1=0,y1=0;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=(y*W+x)*3;if(raw.data[i]>200&&raw.data[i+1]>200&&raw.data[i+2]>200){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}b=await sharp(b).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).png().toBuffer()}
  else{const {data:d,info:{width:W,height:H}}=await sharp(b).removeAlpha().raw().toBuffer({resolveWithObject:true});const g=[248,250,252];let x0=W,y0=H,x1=0,y1=0;for(let y=20;y<H-20;y++)for(let x=20;x<W-20;x++){const i=(y*W+x)*3;if(Math.abs(d[i]-g[0])+Math.abs(d[i+1]-g[1])+Math.abs(d[i+2]-g[2])>4){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
   b=await sharp(b).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).extend({top:44,bottom:44,left:44,right:44,background:a.trim}).png().toBuffer()}img=sharp(b)}
 const buf=await img.png().toBuffer(),n=await sharp(buf).metadata(),W=Math.min(a.w??1600,n.width);
 const big=await sharp(buf).resize(W).webp({quality:88,smartSubsample:true}).toFile(path.join(to,a.id+'.webp'));
 const sm=Math.min(720,W);if(W>900)await sharp(buf).resize(sm).webp({quality:84,smartSubsample:true}).toFile(path.join(to,a.id+'-720.webp'));
 out[a.id]={width:big.width,height:big.height,bytes:big.size,small:W>900};
}
await fs.writeFile(path.join(to,'sizes.json'),JSON.stringify(out,null,1));
console.log(Object.keys(out).length,'pictures',Math.round(Object.values(out).reduce((t,x)=>t+x.bytes,0)/1024)+' KB');
