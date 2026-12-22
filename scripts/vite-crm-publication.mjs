// Phase 13.8: the eNL × Qalo CRM publication switch, build side. With VITE_PUBLISH_ENL_QALO_CRM=true at build time it adds
// the study's address to dist/sitemap.xml and copies its social sharing image into dist. Without it, a build is exactly
// as before: the image stays outside `public`, so it cannot ship until publication is approved.
// The browser side of the same switch is in src/case-studies/registry.ts.
import {copyFileSync,mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
export const crmSocialPath='/images/social/enl-qalo-crm.jpg';
const studyUrl='https://bongz.co.za/work/enl-qalo-crm';
export function crmPublication(publish){
 const image=resolve('publication/enl-qalo-crm/social.jpg');let outDir=resolve('dist');
 return {
  name:'crm-publication',
  configResolved(config){outDir=resolve(config.root,config.build.outDir)},
  // Local development shows the study, so it may show its sharing image too.
  configureServer(server){server.middlewares.use(crmSocialPath,(_req,res)=>{res.setHeader('content-type','image/jpeg');res.end(readFileSync(image))})},
  writeBundle(){
   if(!publish)return;
   if(!existsSync(image))throw new Error('crm-publication: publication/enl-qalo-crm/social.jpg is missing');
   const target=resolve(outDir,'.'+crmSocialPath);mkdirSync(dirname(target),{recursive:true});copyFileSync(image,target);
   const sitemap=resolve(outDir,'sitemap.xml');const xml=readFileSync(sitemap,'utf8');
   if(!xml.includes(studyUrl))writeFileSync(sitemap,xml.replace('</urlset>',` <url><loc>${studyUrl}</loc></url>\n</urlset>`));
  },
 };
}
