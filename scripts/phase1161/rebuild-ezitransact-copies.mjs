// Makes every copy of the eZiTransact homepage picture with the settings of the first ones (prepare-ezitransact-images.mjs, phase902/build-texture-variants.py, build-home7-assets.mjs).
// node scripts/phase1161/rebuild-ezitransact-copies.mjs <png> <output folder> <python with Pillow>
import sharp from 'sharp';import ts from 'typescript';import {readFile} from 'node:fs/promises';import {execFileSync} from 'node:child_process';
const [png,out,python]=process.argv.slice(2);
for(const width of [768,1280,1920,2560,4000,5460])await sharp(png).resize({width,withoutEnlargement:true}).webp({quality:90,effort:5}).toFile(`${out}/ezitransact-${width}.webp`);
execFileSync(python,['-c',"import sys;from PIL import Image;im=Image.open(sys.argv[1]);im.convert('RGB').resize((3200,round(im.height*3200/im.width)),Image.LANCZOS).save(sys.argv[2],'WEBP',quality=90,method=6)",png,`${out}/ezitransact-3200.webp`]);
const js=ts.transpile(await readFile('src/config/homeEffects.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}),{homeArtworks}=await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
const art=homeArtworks.find(a=>a.id==='project-ezitransact'),bytes=await readFile(png),w=2048,h=Math.round(w/art.aspect),image=await sharp(bytes).resize(w,h).ensureAlpha().raw().toBuffer(),fills=art.regions.map(r=>{
 const xs=r.polygon.map(p=>p[0]),ys=r.polygon.map(p=>p[1]),x=Math.max(0,Math.round((Math.min(...xs)-.012)*w)),y=Math.min(h-1,Math.max(0,Math.round((Math.min(...ys)+.01)*h))),i=(y*w+x)*4;return `<polygon points="${r.polygon.map(([x,y])=>`${x*w},${y*h}`).join(' ')}" fill="rgb(${image[i]},${image[i+1]},${image[i+2]})"/>`});
await sharp(bytes).resize(w,h).composite([{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${fills.join('')}</svg>`)}]).webp({quality:98}).toFile(`${out}/project-ezitransact-patch.webp`);
