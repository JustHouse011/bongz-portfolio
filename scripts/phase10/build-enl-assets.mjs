// Curates the eNL case study images. Source: PNG exports of the finished Figma reconstruction (plugin 9.1).
// Usage: node scripts/phase10/build-enl-assets.mjs "<folder holding desktop/, tablet/ and mobile/ exports>"
// Output lives in src/, not public/, so an unpublished case study never reaches dist/.
import {createHash} from 'node:crypto';import {mkdir,readFile,writeFile} from 'node:fs/promises';import sharp from 'sharp';
const source=process.argv[2];if(!source)throw new Error('Pass the export folder');
const out=new URL('../../src/case-studies/enl-mutual-bank/assets/',import.meta.url);
const sizes={desktop:[1440,900],tablet:[768,1024],mobile:[390,844]};
// [viewport, screen, use, crop?, name?]. A crop is [left, top, width, height] in the 1x export.
const form=[60,30,640,860];
const list=[
 ['desktop','home','Opening scene, responsive scene, shared frame'],['tablet','home','Opening scene, responsive scene'],['mobile','home','Opening scene, fallback'],
 ['mobile','shell--01-mobile-menu','Responsive scene: menu opened',,'mobile-menu'],['mobile','payments','Rebuild scene',,'mobile-payments'],
 ['desktop','payments','Rebuild scene: the row of buttons',[128,164,708,46],'payment-tabs'],
 ['desktop','personal-02-identification','Decision 1',form,'step-type'],['desktop','personal-03a-sa-id','Decision 1',form,'step-identity'],['desktop','personal-04-biometrics','Decision 1',form,'step-biometrics'],['desktop','personal-05-contact','Decision 1',form,'step-contact'],['desktop','personal-08-about-you','Decision 1',form,'step-about'],
 ['desktop','transfer--02-filled','Decision 2',[125,200,795,458],'transfer-form'],['desktop','transfer--03-otp','Decision 2',[470,238,500,304],'transfer-confirm'],['desktop','transfer--04-success','Decision 2',[502,174,442,548],'transfer-done'],
 ['desktop','accounts','Decision 3'],['desktop','payments','Decision 3'],['desktop','transfer','Decision 3'],['desktop','statements','Decision 3'],
 // One small picture for each press in scene 2. Screens that hold photograph placeholders are named on the page but not shown.
 ...['personal-01-welcome','personal-02-identification','personal-03a-sa-id','personal-04-biometrics','personal-05-contact','personal-06-otp','personal-07-login-details','personal-08-about-you','personal-09-address','personal-11-income','personal-12-terms','personal-13-success',
  'business-03b-create-private-company','business-04-identification','business-05a-sa-id','business-06-biometrics','business-07-contact','business-08-otp','business-09-login-details','business-10a-directors-personal','business-10b-directors-address','business-10c-directors-identity','business-11a-details','business-11b-address','business-11c-compliance','business-12a-compliance-docs-private-company','business-13-authorised-signatory','business-14-signatory-docs','business-16-ubo-ownership','business-17-ubo-agreement','business-18-review','business-19-terms','business-20-success',
 ].map(screen=>['desktop',screen,'Two applications',form,`press/${screen}`,.5]),
];
const assets=[];
await mkdir(new URL('press/',out),{recursive:true});
for(const [viewport,screen,use,area,name,scale=1] of list){
 const path=`${source}/${viewport}/${screen}.png`,buffer=await readFile(path),meta=await sharp(buffer).metadata();
 const [left,top,width,areaHeight]=area??[0,0,sizes[viewport][0],sizes[viewport][1]],height=Math.min(areaHeight,meta.height-top);
 const file=`${name??`${viewport}-${screen}`}.webp`,target=new URL(file,out);
 await sharp(buffer).extract({left,top,width,height}).flatten({background:'#fff'}).resize(scale===1?null:{width:Math.round(width*scale)}).webp({quality:90,effort:6}).toFile(target.pathname.replace(/^\/([A-Z]:)/i,'$1').replace(/%20/g,' '));
 const bytes=await readFile(target);
 assets.push({file,figmaPage:{desktop:'03 — Desktop Prototype',tablet:'04 — Tablet Prototype',mobile:'05 — Mobile Prototype'}[viewport],screen,width:Math.round(width*scale),height:Math.round(height*scale),crop:`${width} × ${height} at ${left}, ${top} of ${meta.width} × ${meta.height}`,bytes:bytes.length,sourceSha256:createHash('sha256').update(buffer).digest('hex'),use});
}
await writeFile(new URL('provenance.json',out),JSON.stringify({source:'Exports of the approved Figma reconstruction, 16 December 2026. The Figma file was not changed.',data:'Synthetic customer, balances and beneficiaries. No photographs or third-party logos.',publication:'Local review only, pending approval from eNL Mutual Bank.',assets},null,1)+'\n');
console.table(assets.map(({file,width,height,bytes})=>({file,width,height,bytes})));
