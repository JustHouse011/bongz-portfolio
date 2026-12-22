// Phase 13.6: copies the approved CRM captures and Figma exports into the study, with 720 px versions for small screens.
// node scripts/phase136/assets.mjs   (from the project folder). Sources: docs/phase133-images and docs/phase134-preview.
import sharp from 'sharp';
import {copyFileSync,mkdirSync,readdirSync,rmSync,statSync} from 'node:fs';
const out='src/case-studies/enl-qalo-crm/assets/story',brand='src/case-studies/enl-qalo-crm/assets/brand';
const used=['app-enl-signin','app-qalo-signin','shell-compare','app-platform-workspace','fig-enl-product-drawer','lib-buttons','app-enl-overview','app-role-supervisor','app-role-agent','app-role-agent-blocked',
 'fig-enl-overview','fig-qalo-overview','app-qalo-overview','app-switcher','fig-enl-conversation','fig-enl-taken-over','app-enl-transfer','fig-enl-agent-chosen','fig-enl-transferred','fig-enl-ticket-created',
 'app-enl-tickets','app-enl-visitors','fig-enl-roles-access','app-enl-reports','app-qalo-retail','app-enl-products','app-enl-team','fig-enl-edit-agent','app-platform-roles',
 'lib-application-shell','lib-fields','lib-tabs-and-paging','lib-dashboard-cards','lib-charts','lib-conversations','lib-tickets-and-cases','lib-people-and-access','lib-status-and-identity',
 'fig-screens-enl','fig-screens-qalo','fig-tab-enl-overview','fig-mob-enl-overview','fig-mob-enl-menu','fig-tab-qalo-conversation','app-qalo-overview-tablet','app-qalo-overview-phone'];
const pairs=['pair-enl-overview-app','pair-enl-overview-figma','pair-qalo-overview-app','pair-qalo-overview-figma'];
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});mkdirSync(brand,{recursive:true});
let total=0;const report=[];
for(const id of [...used,...pairs]){
 const from=pairs.includes(id)?`docs/phase134-preview/img/${id}.webp`:`docs/phase133-images/${id}.webp`,meta=await sharp(from).metadata();
 copyFileSync(from,`${out}/${id}.webp`);total+=statSync(from).size;
 // A small version for phones, only where the picture is wider than a phone needs. Quality stays high so interface text remains readable.
 if(meta.width>900){await sharp(from).resize({width:720}).webp({quality:82,effort:6}).toFile(`${out}/${id}-720.webp`);total+=statSync(`${out}/${id}-720.webp`).size}
 report.push(`${id} ${meta.width}x${meta.height}`);
}
for(const f of['enl-white.svg','qalo-white.svg'])copyFileSync(`docs/phase134-preview/brand/${f}`,`${brand}/${f}`);
console.log(report.length,'pictures,',readdirSync(out).length,'files,',Math.round(total/1024),'KB');
