import {useEffect,useRef,type CSSProperties} from 'react';
import type {FeaturedProject} from '../../config/featuredProjects';
import {useReducedMotion} from '../../hooks/useReducedMotion';
export function ProjectBackground({project,active}:{project:FeaturedProject;active:boolean}){
  const videoRef=useRef<HTMLVideoElement>(null),reduced=useReducedMotion();
  useEffect(()=>{const video=videoRef.current;if(!video)return;if(active&&!reduced)void video.play().catch(()=>{});else video.pause();return()=>video.pause()},[active,reduced]);
  return <div className="project-background parallax-background-clip" aria-hidden="true" style={{'--project-image-position':project.backgroundPosition,'--project-mobile-position':project.mobileBackgroundPosition} as CSSProperties}>
    <div className="project-background-scroll parallax-background-scroll" data-parallax-background>
      <div className="parallax-background-scale" data-parallax-scale>
        <div className="project-background-pointer parallax-background-pointer" data-parallax-pointer>
          {project.backgroundVideo?<video ref={videoRef} src={project.backgroundVideo} poster={project.backgroundImage} muted playsInline loop preload="none"/>:<img src={project.backgroundImage} srcSet={project.backgroundSrcSet} sizes={project.backgroundSizes} alt="" loading="lazy" decoding="async" fetchPriority="low"/>}
        </div>
      </div>
    </div>
  </div>;
}
