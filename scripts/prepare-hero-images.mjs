import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {stat,writeFile} from 'node:fs/promises';
const directory=new URL('../public/images/hero/',import.meta.url);
const master=new URL('Bongz-hero-4000.webp',directory);
const metadata=await sharp(fileURLToPath(master)).metadata();
if(metadata.width!==4000||metadata.height!==2251)throw new Error('Unexpected hero master dimensions');
const report={master:{width:metadata.width,height:metadata.height,bytes:(await stat(master)).size},variants:[]};
for(const width of [768,1280,1920,2560]){
  const path=new URL(`Bongz-hero-${width}.webp`,directory);
  await sharp(fileURLToPath(master)).resize({width,withoutEnlargement:true,kernel:'lanczos3'}).webp({quality:88,effort:6,smartSubsample:true}).toFile(fileURLToPath(path));
  const data=await sharp(fileURLToPath(path)).metadata();report.variants.push({width,height:data.height,bytes:(await stat(path)).size});
}
await sharp(fileURLToPath(new URL('Bongz-subject-mask.svg',directory))).resize({width:1024}).png().toFile(fileURLToPath(new URL('Bongz-subject-mask.png',directory)));
await writeFile(new URL('../hero-image-report.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
