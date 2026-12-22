import type {LoadedCaseStudy} from './types';

export interface CaseStudyEntry{id:string;path:string;title:string;transitionTitle:string;description:string;load:(()=>Promise<LoadedCaseStudy>)|null;
 /** Optional social sharing image, a site path. */ image?:string}
/**
 * eNL × Qalo CRM publication switch (Phase 13.8): VITE_PUBLISH_ENL_QALO_CRM=true at build time. Off by default, so a
 * production build leaves the study out exactly as before. Turned on only after the owner's publication approval; the
 * same variable makes vite.config.ts add the sitemap entry and the sharing image (scripts/vite-crm-publication.mjs).
 */
// The constant is written inline in each condition below: through a variable, the bundler can no longer drop the study
// import early enough, and its pictures would be emitted even with the switch off (found and fixed in Phase 13.8).
/**
 * Publication gate. Use `load:import.meta.env.DEV?…:null` until a study is approved: production then leaves out its
 * route, text and images, and the homepage card keeps its Coming Soon state.
 * The internal review notes load in local development only, in every case.
 *
 * eNL × Qalo CRM: approved as the final baseline in Phase 13.7; publication prepared in Phase 13.8 behind publishCrm.
 * eZiTransact: the owner approved it for publication on 20 December 2026.
 * eNL: the owner approved it for publication on 17 December 2026.
 */
export const caseStudies:CaseStudyEntry[]=[{
 id:'enl-mutual-bank',path:'/work/enl-mutual-bank',title:'eNL Mutual Bank',transitionTitle:'eNL MUTUAL BANK.',description:'eNL Mutual Bank: a frontend engineering case study by Bongani Nombamba.',
 load:async()=>({study:(await import('./enl-mutual-bank/study')).study,internal:import.meta.env.DEV?(await import('./enl-mutual-bank/internal')).internal:undefined}),
},{
 id:'ezitransact',path:'/work/ezitransact',title:'eZiTransact',transitionTitle:'eZiTransact.',description:'eZiTransact: a senior UX/UI design case study by Bongani Nombamba. One account for every way a shop gets paid.',
 load:async()=>({study:(await import('./ezitransact/study')).study}),
},{
 id:'enl-qalo-crm',path:'/work/enl-qalo-crm',title:'eNL × Qalo CRM',transitionTitle:'eNL × QALO CRM.',description:'eNL × Qalo CRM: shared CRM architecture for a banking institution and a platform for shared economic growth, designed and engineered by Bongani Nombamba.',
 load:import.meta.env.DEV||__PUBLISH_ENL_QALO_CRM__?async()=>({study:(await import('./enl-qalo-crm/study')).study}):null,
 image:import.meta.env.DEV||__PUBLISH_ENL_QALO_CRM__?'/images/social/enl-qalo-crm.jpg':undefined,
}];
export const availableCaseStudies=caseStudies.filter(entry=>entry.load!==null);
export const findCaseStudy=(path:string)=>availableCaseStudies.find(entry=>entry.path===path);
export const isCaseStudyAvailable=(path:string)=>findCaseStudy(path)!==undefined;
