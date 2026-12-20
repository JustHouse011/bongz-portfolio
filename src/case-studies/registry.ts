import type {LoadedCaseStudy} from './types';

export interface CaseStudyEntry{id:string;path:string;title:string;transitionTitle:string;description:string;load:(()=>Promise<LoadedCaseStudy>)|null}
/**
 * Publication gate. Use `load:import.meta.env.DEV?…:null` until a study is approved: production then leaves out its
 * route, text and images, and the homepage card keeps its Coming Soon state.
 * The internal review notes load in local development only, in every case.
 *
 * eZiTransact: the owner approved it for publication on 20 December 2026.
 * eNL: the owner approved it for publication on 17 December 2026.
 */
export const caseStudies:CaseStudyEntry[]=[{
 id:'enl-mutual-bank',path:'/work/enl-mutual-bank',title:'eNL Mutual Bank',transitionTitle:'eNL MUTUAL BANK.',description:'eNL Mutual Bank: a frontend engineering case study by Bongani Nombamba.',
 load:async()=>({study:(await import('./enl-mutual-bank/study')).study,internal:import.meta.env.DEV?(await import('./enl-mutual-bank/internal')).internal:undefined}),
},{
 id:'ezitransact',path:'/work/ezitransact',title:'eZiTransact',transitionTitle:'eZiTransact.',description:'eZiTransact: a senior UX/UI design case study by Bongani Nombamba. One account for every way a shop gets paid.',
 load:async()=>({study:(await import('./ezitransact/study')).study}),
}];
export const availableCaseStudies=caseStudies.filter(entry=>entry.load!==null);
export const findCaseStudy=(path:string)=>availableCaseStudies.find(entry=>entry.path===path);
export const isCaseStudyAvailable=(path:string)=>findCaseStudy(path)!==undefined;
