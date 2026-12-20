import {featuredProjects,projectSectionId} from './featuredProjects';
export const site={
  name:'Bongani Nombamba',logo:'/images/logo/bongz-logo.svg',
  introSessionKey:'bongani-intro-seen',
  hasSubsequentSection:featuredProjects.length>0,
  nextSectionId:projectSectionId(featuredProjects[0].id),
};
