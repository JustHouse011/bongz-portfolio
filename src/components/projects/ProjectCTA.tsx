import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {usePageTransition} from '../../hooks/usePageTransition';
import type {FeaturedProject} from '../../config/featuredProjects';
export function ProjectCTA({project}:{project:FeaturedProject}){
  const {navigate}=usePageTransition();
  const label=<><i className="project-cta-line" aria-hidden="true"/><span>{project.ctaLabel}</span><ArrowUpRight size={17} aria-hidden="true"/></>;
  return <div className="project-cta-group">
    {project.caseStudyAvailable?<Link className="project-cta" to={project.caseStudyPath} onClick={event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;event.preventDefault();navigate(project.caseStudyPath)}}>{label}</Link>:
      <button className="project-cta unavailable-cta" type="button" aria-disabled="true" aria-describedby={`${project.id}-availability`}>{label}</button>}
    {!project.caseStudyAvailable&&<span className="project-coming-soon" id={`${project.id}-availability`}>Coming soon</span>}
  </div>;
}
