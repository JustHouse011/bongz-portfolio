import {findCaseStudy} from '../case-studies/registry';
import {preparedImage,preparedText} from './renderPreparation';
export const loadExpertisePage=()=>import('../pages/ExpertisePage');
const pending=new Map<string,Promise<unknown>>();
/** Explicit navigation intent only; no whole-site background preload. */
export function prepareDestination(path:string){
 let promise=pending.get(path);if(promise)return promise;
 const tasks:Promise<unknown>[]=[];
 if(path==='/about'){tasks.push(import('../components/about/createAboutScene'),import('../components/about/CreativePencil').then(m=>m.prepareWritingGlyphs()),preparedText('/images/logo/bongz-logo.svg'),preparedText('/images/about/bongz-line-portrait.svg'),preparedImage(innerWidth<=600?(innerWidth*devicePixelRatio<=768?'/images/hero/bongz-768.webp':'/images/hero/bongz-1023.webp'):'/images/hero/Bongz.png'))}
 if(path==='/expertise')tasks.push(loadExpertisePage(),import('../components/expertise/createExpertiseScene'),preparedText('/images/logo/bongz-logo.svg'));
 if(path==='/')tasks.push(import('../components/home/createHomeScene'),import('../components/effects/createAtmosphere'));
 const study=findCaseStudy(path);
 if(study)tasks.push(import('../pages/CaseStudyPage'),import('../components/case-study/createDeviceStage'),study.load!().then(({study:loaded})=>Promise.all(loaded.opening.devices.map(device=>preparedImage(device.src)))));
 promise=Promise.allSettled(tasks);pending.set(path,promise);return promise;
}
