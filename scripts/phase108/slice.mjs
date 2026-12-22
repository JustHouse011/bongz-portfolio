/** Cuts tall chapter photographs into side-by-side columns. node slice.mjs <folder> <width> <colW> <colH> <out> ids… */
import sharp from 'sharp';
const[,,dir,w,cw,ch,out,...ids]=process.argv,cols=[];
for(const id of ids){const{data,info}=await sharp(`${dir}/c-${w}-${id}.jpg`).resize(+cw).raw().toBuffer({resolveWithObject:true});for(let y=0;y<info.height;y+=+ch){const h=Math.min(+ch,info.height-y);cols.push(await sharp(data,{raw:info}).extract({left:0,top:y,width:+cw,height:h}).png().toBuffer())}}
await sharp({create:{width:cols.length*(+cw+10),height:+ch,channels:3,background:'#f0f'}}).composite(cols.map((input,i)=>({input,left:i*(+cw+10),top:0}))).jpeg({quality:80}).toFile(`${dir}/${out}`);console.log(cols.length);
