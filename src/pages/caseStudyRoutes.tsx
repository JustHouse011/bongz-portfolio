import {lazy,type ComponentType} from 'react';
import {availableCaseStudies} from '../case-studies/registry';
/** One lazy route per reachable study. Unpublished studies have no route in a production build. */
export const caseStudyRoutes:{path:string;Page:ComponentType}[]=availableCaseStudies.map(entry=>({path:entry.path,Page:lazy(async()=>{
 const [{CaseStudyPage},loaded]=await Promise.all([import('./CaseStudyPage'),entry.load!()]);
 return{default:()=><CaseStudyPage {...loaded}/>};
})}));
