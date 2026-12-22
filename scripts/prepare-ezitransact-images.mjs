import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';
const source='public/images/hero/eZitransact.png',report=[];
for(const width of [768,1280,1920,2560,4000,5460]){
 const path=`public/images/hero/ezitransact-${width}.webp`;
 const info=await sharp(source).resize({width,withoutEnlargement:true}).webp({quality:90,effort:5}).toFile(path);
 report.push({path,width:info.width,height:info.height,bytes:info.size});
}
await writeFile('ezitransact-image-report.json',JSON.stringify({source,sourceWidth:5460,sourceHeight:3642,variants:report},null,2));
console.log(report);
