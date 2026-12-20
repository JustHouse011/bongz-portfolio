import {useLayoutEffect,useEffect,useMemo,useRef,useState,type CSSProperties} from 'react';
import {Swiper,SwiperSlide} from 'swiper/react';
import 'swiper/css';
import gsap from 'gsap';
import {heroSlides} from '../../config/heroSlides';
import {site} from '../../config/site';
import {motion} from '../../config/motion';
import {heroTypography} from '../../config/typography';
import {fullscreenParallax} from '../../config/parallax';
import {useReducedMotion} from '../../hooks/useReducedMotion';
import {useFullscreenParallax} from '../../hooks/useFullscreenParallax';
import {AnimatedHeading} from '../typography/AnimatedHeading';
import {SliderNavigation} from './SliderNavigation';
import {ScrollIndicator} from './ScrollIndicator';
import {heroImage} from '../../config/heroImage';
import {AtmosphericSmoke} from '../effects/AtmosphericSmoke';
import {HeroAboutLink} from './HeroAboutLink';
import '../../styles/parallax.css';
import '../../styles/home-final.css';
export function FullscreenHero({ready,paused=false,returning=false}:{ready:boolean;paused?:boolean;returning?:boolean}){
  const ref=useRef<HTMLElement>(null),entrance=useRef<gsap.core.Timeline|null>(null);
  const [atmospherePaused,setAtmospherePaused]=useState(false);
  const reduced=useReducedMotion();
  const visible=useFullscreenParallax(ref,{ready,paused,initial:true,editorial:true});
  const headings=useMemo(()=>heroSlides.map(slide=>({...heroTypography,text:slide.headline,scroll:false,editorialMotion:true,revealTilt:0,stagger:returning?.01:.018,duration:returning?.55:.9,delay:returning?.1:.55,magneticTranslation:fullscreenParallax.headingPointerIntensity})),[returning]);
  useLayoutEffect(()=>{
    if(!ready||reduced)return;
    const ctx=gsap.context(()=>{
      entrance.current=gsap.timeline().from('.hero-media',{opacity:0,duration:returning?.65:motion.heroImageDuration,ease:'power2.out'})
        .from('.hero-label',{opacity:0,y:16,duration:returning?.45:.7},returning?.1:.3)
        .from('.hero-support-entrance',{y:20,opacity:0,duration:returning?.5:.8},returning?.4:motion.descriptionDelay)
        .from('.hero-interface-entrance',{opacity:0,duration:returning?.5:.8},returning?.5:motion.interfaceDelay);
      if(document.hidden)entrance.current.pause();
    },ref);
    return()=>{ctx.revert();entrance.current=null};
  },[ready,reduced,returning]);
  useEffect(()=>{
    const visibility=()=>{if(document.hidden||paused)entrance.current?.pause();else entrance.current?.resume()};
    visibility();document.addEventListener('visibilitychange',visibility);return()=>document.removeEventListener('visibilitychange',visibility);
  },[paused,ready]);
  return <section ref={ref} className="hero" id="home" aria-label="Personal introduction" inert={paused} data-entrance-mode={returning?'returning':'first'} data-atmosphere-paused={atmospherePaused}>
    <Swiper className="hero-slider" slidesPerView={1} allowTouchMove={heroSlides.length>1} loop={false}>
      {heroSlides.map((slide,index)=><SwiperSlide key={slide.id}>
        <div className="parallax-background-clip"><div className="hero-scroll-media parallax-background-scroll" data-parallax-background>
          <div className="parallax-background-scale" data-parallax-scale><div className="hero-photo-fit"><div className="hero-media"><div className="image-parallax parallax-background-pointer" data-parallax-pointer style={{'--position':slide.position,'--mobile-position':slide.mobilePosition} as CSSProperties}>
            {slide.media.type==='image'?<picture className="hero-picture">
              {slide.media.responsive&&<><source media="(max-width: 600px)" srcSet={heroImage.mobileSrcSet} sizes={heroImage.sizes}/><source media="(max-width: 1024px)" srcSet={heroImage.tabletSrcSet} sizes={heroImage.sizes}/></>}
              <img className="hero-photo" src={slide.media.src} srcSet={slide.media.responsive?heroImage.srcSet:undefined} sizes={slide.media.responsive?heroImage.sizes:undefined} alt="Bongani Nombamba in a monochrome portrait with smoke and a horizontal beam of light" fetchPriority="high"/>
            </picture>:<video src={slide.media.src} poster={slide.media.poster} muted playsInline loop autoPlay={!reduced}/>}
          </div></div></div></div>
        </div></div>
        <div className="hero-shade"/>
        <div className="hero-content" style={{color:slide.textColor}}>
          <div data-label-exit><p className="hero-label"><i/>{slide.label}</p></div>
          <div data-heading-exit><AnimatedHeading options={headings[index]} ready={ready} paused={paused||!visible} scopeRef={ref}/></div>
          <div data-support-exit><div className="hero-support-entrance"><div className="hero-title-row"><p className="hero-description">{slide.description.split(' & ')[0]}<br/><span>& {slide.description.split(' & ')[1]}</span></p><HeroAboutLink/></div></div></div>
          {slide.cta&&<a href={slide.cta.href}>{slide.cta.label}</a>}
        </div>
      </SwiperSlide>)}
    </Swiper>
    <AtmosphericSmoke heroRef={ref} ready={ready} active={ready&&visible&&!paused} suspended={atmospherePaused}/>
    <div className="hero-interface-entrance">
      <div className="hero-footer" data-controls-exit><div className="footer-right"><span className="portfolio-label">PERSONAL PORTFOLIO</span><SliderNavigation count={heroSlides.length}/></div></div>
      <ScrollIndicator active={site.hasSubsequentSection} running={ready&&visible&&!paused&&!atmospherePaused} featured label="Explore featured projects"/>
      {!reduced&&<div className="hero-motion-control" data-controls-exit><button type="button" aria-pressed={atmospherePaused} onClick={()=>setAtmospherePaused(value=>!value)}>{atmospherePaused?'Resume atmosphere':'Pause atmosphere'}</button></div>}
    </div>
    <div className="vertical-note" aria-hidden="true">CREATIVE TECHNOLOGY — HUMAN PERSPECTIVE</div>
  </section>;
}
