import {useMemo,useRef,type CSSProperties} from 'react';
import {AnimatedHeading} from '../typography/AnimatedHeading';
import {heroTypography} from '../../config/typography';
import {fullscreenParallax} from '../../config/parallax';
import {projectSectionId,type FeaturedProject} from '../../config/featuredProjects';
import {useFullscreenParallax} from '../../hooks/useFullscreenParallax';
import {ProjectBackground} from './ProjectBackground';
import {ProjectCTA} from './ProjectCTA';
import {ScrollIndicator} from '../hero/ScrollIndicator';
import '../../styles/projects.css';
import '../../styles/parallax.css';
export function FullscreenProject({project,nextProject,ready,paused}:{project:FeaturedProject;nextProject?:FeaturedProject;ready:boolean;paused:boolean}){
  const ref=useRef<HTMLElement>(null);
  const visible=useFullscreenParallax(ref,{ready,paused,intensity:project.parallaxIntensity,editorial:true});
  // Character layout and proximity are reused; scroll now owns the reversible reveal.
  const typography=useMemo(()=>({...heroTypography,as:'h2' as const,text:project.headingLines,variant:'static' as const,revealOnScroll:false,scroll:false,magneticTranslation:fullscreenParallax.headingPointerIntensity}),[project]);
  return <section ref={ref} id={projectSectionId(project.id)} className="fullscreen-project" aria-labelledby={`${project.id}-title`} style={{'--project-text':project.textColour,'--project-overlay':project.overlayOpacity,'--project-mobile-overlay':project.mobileOverlayOpacity??.77} as CSSProperties} data-in-view={visible} inert={paused}>
    <ProjectBackground project={project} active={visible&&!paused}/><div className="project-shade" aria-hidden="true"/>
    <div className="project-content">
      <div data-label-exit><div data-label-enter><p className="project-label">{project.index} <span aria-hidden="true">—</span> FEATURED PROJECT</p></div></div>
      <div data-heading-exit><div data-heading-enter>
        <AnimatedHeading id={`${project.id}-title`} focusable className="project-heading" options={typography} scopeRef={ref} ready={ready} paused={paused||!visible}/>
      </div></div>
      <div data-support-exit><div className="project-metadata" data-support-enter>
        <p className="project-category">{project.category}</p><ProjectCTA project={project}/>
      </div></div>
    </div>
    {nextProject&&<ScrollIndicator active running={ready&&visible&&!paused} targetId={projectSectionId(nextProject.id)} label={`Scroll to ${nextProject.title}`}/>}
  </section>;
}
