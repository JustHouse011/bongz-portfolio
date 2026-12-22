import sharp from 'sharp';
import {mkdir,readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const dir='src/components/cinematic-studio/assets';await mkdir(dir,{recursive:true});await mkdir('artifacts/phase76',{recursive:true});
const source='public/images/hero/Bongz-hero-4000.webp',bytes=await readFile(source),{width,height}=await sharp(bytes).metadata();
const regions=[[.16,.16,.23,.23],[.16,.48,.23,.30],[.65,.14,.23,.24]];
for(const [i,[x,y,w,h]]of regions.entries()){
 const {data,info}=await sharp(bytes).extract({left:Math.round(x*width),top:Math.round(y*height),width:Math.round(w*width),height:Math.round(h*height)}).resize(768,768,{fit:'fill'}).removeAlpha().raw().toBuffer({resolveWithObject:true}),rgba=Buffer.alloc(info.width*info.height*4);
 for(let row=0;row<info.height;row++)for(let col=0;col<info.width;col++){
  const index=row*info.width+col,l=data[index*3]/255,u=col/(info.width-1),v=row/(info.height-1),feather=Math.pow(Math.sin(Math.PI*u)*Math.sin(Math.PI*v),1.6);
  rgba[index*4]=207;rgba[index*4+1]=208;rgba[index*4+2]=212;rgba[index*4+3]=Math.round(Math.pow(Math.max(0,l-.035),.85)*feather*185);
 }await sharp(rgba,{raw:{width:info.width,height:info.height,channels:4}}).png().toFile(`${dir}/smoke-${i}.png`);
}
const n=128,noise=Buffer.alloc(n*n*4),hash=(x,y)=>{let v=(x*374761393+y*668265263+76)|0;v=(v^(v>>>13))*1274126177;return((v^(v>>>16))>>>0)/4294967295},value=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v);return(1-t)*((1-s)*hash(a,b)+s*hash(a+1,b))+t*((1-s)*hash(a,b+1)+s*hash(a+1,b+1))};
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,v=value(x/16,y/16)*.7+value(x/8+8,y/8)*.3;noise[i]=noise[i+1]=noise[i+2]=255;noise[i+3]=Math.round(150+v*105)}
await sharp(noise,{raw:{width:n,height:n,channels:4}}).png().toFile(`${dir}/density.png`);
const density=await sharp(noise,{raw:{width:n,height:n,channels:4}}).resize(768,768).raw().toBuffer();
for(let i=0;i<3;i++){const {data,info}=await sharp(`${dir}/smoke-${i}.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(let p=0;p<info.width*info.height;p++)data[p*4+3]=Math.round(data[p*4+3]*density[p*4+3]/255);await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toFile(`${dir}/smoke-${i}.png`)}
for(const [file,name]of [['dolly-desktop-hero.png','before-hero.webp'],['enl-settled.png','before-product.webp']])await sharp(`artifacts/phase75/${file}`).resize(1440).webp({quality:90}).toFile(`${dir}/${name}`);
let hasBaseline=true;try{await readFile('artifacts/phase76/protected-sources.json')}catch{hasBaseline=false}
if(!hasBaseline){const files=[];async function walk(path){for(const entry of await readdir(path,{withFileTypes:true})){const p=`${path}/${entry.name}`;if(entry.isDirectory())await walk(p);else files.push(p)}}await walk('src');await walk('public');const protectedHashes={};for(const path of files)if(!path.startsWith('src/components/cinematic-studio/'))protectedHashes[path]=createHash('sha256').update(await readFile(path)).digest('hex');await writeFile('artifacts/phase76/protected-sources.json',JSON.stringify(protectedHashes,null,2))}
await writeFile(`${dir}/provenance.json`,JSON.stringify({source,sha256:createHash('sha256').update(bytes).digest('hex'),regions,method:'Background-only photographic smoke crops, feathered alpha; no portrait segmentation, source image unchanged',density:'Seeded low-resolution smooth noise baked into smoke alpha; no runtime density mask',comparison:'Phase 7.5 actual rendered review screenshots'},null,2));console.log('Studio atmosphere assets saved; existing baseline hashes preserved.');
