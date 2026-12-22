import {tokens} from '../design-system';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { AnimatedHeading } from '../components/typography/AnimatedHeading';
import { brandSlogan, heroTypography, typographyReveal } from '../config/typography';
import { splitGlyphs } from '../components/typography/splitText';
import { applyNaturalAdvances } from '../components/typography/naturalAdvances';
import { scrubbedGridChoreography } from '../motion/scrollChoreography';
import { Header } from '../components/navigation/Header';
import { CustomCursor } from '../components/motion/CustomCursor';
import { ScrollIndicator } from '../components/hero/ScrollIndicator';
import { AboutAnimationEngine } from '../components/about/AboutAnimationEngine';
import { AboutMarquee } from '../components/about/AboutMarquee';
import { CreativePencilFigure } from '../components/about/CreativePencilFigure';
import {AboutApproach} from '../components/about/AboutApproach';
import {measureTextHandover} from '../components/about/GoldenThreadDirector';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { usePageTransition } from '../hooks/usePageTransition';
import '../styles/about.css';
import '../styles/about-animation.css';
import '../styles/about-content.css';
import '../styles/living-line.css';

gsap.registerPlugin(ScrollTrigger);

/** Closing statement: the brand slogan, white lead and gold final word ("Designer by" / "instinct."). */
const closingLines = brandSlogan.map(line => { const split = line.lastIndexOf(' '); return { lead: line.slice(0, split), accent: line.slice(split + 1) }; });

const tech = [
  { name: 'React', icon: '/images/tools/react-white.png' },
  { name: 'TypeScript', icon: '/images/tools/typescript.svg' },
  { name: 'NestJS', icon: '/images/tools/nestjs.svg' },
  { name: 'Supabase', icon: '/images/tools/supabase.svg' },
  { name: 'Figma', icon: '/images/tools/figma.svg' },
  { name: 'CorelDRAW', icon: '/images/technology/coreldraw.svg' },
  { name: 'Adobe Creative Cloud', icon: '/images/technology/adobe-creative-cloud-white.png' },
  { name: 'Node.js', icon: '/images/tools/nodedotjs.svg' },
  { name: 'Three.js', icon: '/images/tools/threedotjs.svg' },
  { name: 'GitHub', icon: '/images/tools/github.svg' },
];

export function AboutPage() {
  const root = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [motionPaused,setMotionPaused]=useState(false);
  const reduced = useReducedMotion();
  const { navigate, busy } = usePageTransition();
  const headingOptions = useMemo(() => ({
    ...heroTypography,
    variableWeight: false,
    as: 'h1' as const,
    text: ['I THINK.', 'I DESIGN.', 'I ENGINEER.', 'I CREATE.'],
    variant: 'character-reveal' as const,
    duration: 1,
    stagger: 0.025,
  }), []);

  // Split glyphs keep their natural, kerned advances (see naturalAdvances.ts).
  useEffect(() => {
    const scope = root.current?.querySelector<HTMLElement>('.about-closing-statement');
    if (!scope) return;
    let live = true;
    const apply = () => { if (live) applyNaturalAdvances(scope, '.about-closing-part', '.about-closing-char'); };
    void document.fonts.ready.then(apply);
    document.fonts.addEventListener('loadingdone', apply);
    return () => { live = false; document.fonts.removeEventListener('loadingdone', apply); };
  }, []);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    if (!root.current) return;
    
    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.timeline({ defaults: { ease: 'power4.out' } })
          .from('.about-hero-reveal', { clipPath: 'inset(0 0 100% 0)', duration: 1.05 })
          .from('.about-portrait-mask', { clipPath: 'inset(100% 0 0 0)', duration: 1.2 }, .15)
          .from('.about-hero-label', { y: 18, opacity: 0, duration: .6 }, .55)
          .from('.about-hero-support', { y: 24, opacity: 0, duration: .75 }, .75);

        gsap.to('.about-hero-copy', {
          y: -70,
          ease: 'none',
          scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: .8 },
        });

        const philosophyWords = gsap.utils.toArray<HTMLElement>('.about-philosophy-word');
        const philosophy = gsap.timeline({
          scrollTrigger: { trigger: '.about-philosophy', start: 'top 72%', end: 'bottom 62%', scrub: 1 },
        });
        philosophyWords.forEach((word, index) => {
          philosophy.to(word, { color: word.classList.contains('highlight') ? tokens.colors['accent-highlight'] : tokens.colors['text-primary'], duration: .25 }, index * .018);
        });

        const experience = { value: 0 };
        const counter=root.current?.querySelector<HTMLElement>('[data-experience-counter]');
        gsap.to(experience, {
          value: 17,
          roundProps: 'value',
          ease: 'none',
          onUpdate:()=>{if(counter)counter.textContent=`${Math.round(experience.value)}+`},
          scrollTrigger: { trigger: '.about-experience', start: 'top 78%', end: 'top 30%', scrub: .35 },
        });

        gsap.from('.about-divider', {
          scaleX: 0,
          transformOrigin: 'left',
          ease: 'none',
          scrollTrigger: { trigger: '.about-experience', start: 'top 72%', end: 'top 34%', scrub: 1 },
        });

        gsap.utils.toArray<HTMLElement>('.about-focus-item').forEach((item, index) => {
          gsap.from(item, { y: 42, opacity: 0, duration: .7, delay: index * .08,
            scrollTrigger: { trigger: item, start: 'top 88%', once: true } });
        });

        // Phase 9.3: reversible, scroll-scrubbed entrance and exit for Technology & Tools (src/motion).
        const techGrid = root.current!.querySelector('.about-tech-grid');
        if (techGrid) scrubbedGridChoreography(techGrid, gsap.utils.toArray<HTMLElement>('.about-tech-item'));

        gsap.timeline({
          scrollTrigger: { trigger: '.about-closing', start: ()=>measureTextHandover(root.current!,5,.35), end: ()=>measureTextHandover(root.current!,5,1), scrub: .35 },
        }).from('.about-closing-char', { yPercent: typographyReveal.yPercent, opacity: 0, rotateX: matchMedia('(max-width: 600px)').matches ? 0 : typographyReveal.tilt,
          transformOrigin: typographyReveal.transformOrigin, ease: typographyReveal.ease, duration: .5, stagger: .018 }, 0)
;

        gsap.utils.toArray<HTMLElement>('[data-about-parallax]').forEach((element) => {
          gsap.to(element, { y: -22, ease: 'none',
            scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: 1 } });
        });
        gsap.from('.about-approach-heading h2',{y:24,opacity:.4,ease:'none',scrollTrigger:{trigger:'.about-approach-heading',start:()=>measureTextHandover(root.current!,4,.1),end:()=>measureTextHandover(root.current!,4,.65),scrub:.35}});
        gsap.utils.toArray<HTMLElement>('.about-principle>div').forEach(element=>gsap.from(element,{y:18,opacity:.65,ease:'none',scrollTrigger:{trigger:element.parentElement??element,start:'top 92%',end:'top 65%',scrub:.25}}));
      }

    }, root);
    return () => { ctx.revert(); };
  }, [reduced]);

  const philosophy = ['I','exist','at','the','intersection','of','design,','technology','and','human','experience.'];

  return (
    <>
      <Header open={menuOpen} onOpen={() => setMenuOpen(true)} onClose={() => setMenuOpen(false)} />
      <main className="about-page" ref={root} inert={menuOpen} data-reduced-motion={reduced}>
        <AboutAnimationEngine root={root} reduced={reduced} paused={menuOpen || busy} motionPaused={motionPaused}/>
        {!reduced&&<button className="about-motion-toggle" type="button" aria-pressed={motionPaused} onClick={()=>setMotionPaused(v=>!v)}>{motionPaused?'Resume line movement':'Pause line movement'}</button>}

        <section className="about-hero about-hero-reveal" id="about" aria-labelledby="about-hero-title">
          <div className="about-hero-copy">
            <p className="about-hero-label">01 — THE PERSON BEHIND THE WORK</p>
            <div className="about-hero-heading-wrap">
              <AnimatedHeading id="about-hero-title" className="about-hero-heading" options={headingOptions} ready paused={menuOpen || busy} scopeRef={root} />
            </div>
            <div className="about-hero-support" data-about-parallax>
              <strong>Bongani Nombamba</strong>
              <span>Digital Solutions Architect &amp; Creative Technologist</span>
            </div>
          </div>
          <div className="about-portrait-mask">
            <figure className="about-portrait">
              <picture>
                <source media="(max-width: 600px)" srcSet="/images/hero/bongz-768.webp 768w, /images/hero/bongz-1023.webp 1023w" />
                <source media="(max-width: 1024px)" srcSet="/images/hero/bongz-768.webp 768w, /images/hero/bongz-1023.webp 1023w" />
                <img src="/images/hero/Bongz.png" alt="Bongani Nombamba in a full-body black-and-white portrait" />
              </picture>
              <figcaption>CREATIVE TECHNOLOGY — HUMAN PERSPECTIVE</figcaption>
            </figure>
          </div>
          <ScrollIndicator active running={!reduced} targetId="philosophy" label="Scroll to my philosophy" />
        </section>

        <section className="about-philosophy about-dark-section" id="philosophy">
          <p className="about-section-label">MY PHILOSOPHY</p>
          <div className="about-philosophy-grid">
            <h2 className="about-philosophy-statement" aria-label="I exist at the intersection of design, technology and human experience.">
              {philosophy.map((word, index) => {
                const highlight = /^(design,|technology)$/i.test(word);
                return <span key={`${word}-${index}`} className={`about-philosophy-word ${highlight ? 'highlight' : ''}`}>{word}{word !== 'experience.' ? ' ' : ''}</span>;
              })}
            </h2>
            <CreativePencilFigure />
            <p className="about-philosophy-support" data-about-parallax>
              I design and build digital products that are not only functional, but meaningful, scalable and human-centred.
            </p>
          </div>
        </section>

        <section className="about-experience about-dark-section" id="experience">
          <div className="about-divider" />
          <div className="about-experience-grid">
            <div className="about-experience-counter">
              <strong data-experience-counter>17+</strong>
              <p>YEARS OF MULTIDISCIPLINARY EXPERIENCE.</p>
            </div>
            <div className="about-focus">
              <p className="about-section-label">CORE FOCUS</p>
              <div className="about-focus-item"><span>01</span><h3>GRAPHIC DESIGN.</h3></div>
              <div className="about-focus-item"><span>02</span><h3>PRODUCT DESIGN & UX/UI.</h3></div>
              <div className="about-focus-item"><span>03</span><h3>FRONTEND ENGINEERING.</h3></div>
              <div className="about-focus-item"><span>04</span><h3>DIGITAL SOLUTIONS ARCHITECTURE.</h3></div>
              <div className="about-focus-item"><span>05</span><h3>CREATIVE TECHNOLOGY.</h3></div>
            </div>
          </div>
        </section>

        <AboutMarquee />

        <section className="about-technology about-dark-section" id="technology">
          <div className="about-technology-grid">
            <div className="about-bio">
              <p className="about-section-label">ABOUT ME</p>
              <h2 aria-label="Beyond Design. Beyond Code." style={{overflowWrap:'anywhere'}}><span style={{whiteSpace:'nowrap'}}>Beyond Design.</span><br/><span style={{whiteSpace:'nowrap'}}>Beyond Code.</span></h2>
              <p>I am a Senior Product Designer and Frontend Engineer with over 17 years of experience delivering scalable, human-centred digital products across banking, fintech, enterprise platforms and e-commerce.</p>
              <p>Operating at the intersection of design and engineering, I lead end-to-end product experiences — from UX strategy, design systems and interaction architecture to production-ready frontend implementation.</p>
              <p>I specialise in transforming complex business challenges into intuitive, accessible and high-performing digital experiences that deliver meaningful business value.</p>
              <Link className="about-work-cta" to="/" onClick={event => { event.preventDefault(); navigate('/'); }}><span>VIEW MY WORK</span><ArrowUpRight size={18} aria-hidden="true" /></Link>
            </div>
            <div className="about-tooling">
              <p className="about-section-label">TECHNOLOGY &amp; TOOLS</p>
              <div className="about-tech-grid">
                {tech.map((item) => (
                  <button type="button" className="about-tech-item" key={item.name} aria-pressed="false" aria-label={`${item.name}: explore conceptual workflow relationships`}>
                    {item.icon ? <img className="technology-logo" src={item.icon} alt={`${item.name} logo`} /> : null}
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
              <figure className="about-nerd" aria-label="The Nerd Within: approved golden line portrait of Bongani Nombamba">
                <div className="about-nerd-visual"><img className="about-nerd-fallback" src="/images/about/bongz-line-portrait.svg" alt="" aria-hidden="true" /></div>
                <figcaption><strong>Curiosity is my operating system.</strong><span>Designer by instinct. Engineer by discipline. Nerd by nature.</span></figcaption>
              </figure>

            </div>
          </div>
        </section>

        <AboutApproach reduced={reduced}/>
        <section className="about-closing about-dark-section" id="closing">
          <img className="about-closing-logo" src="/images/logo/bongz-logo.svg" alt="Bongani Nombamba monogram" />
          <h2 className="about-closing-statement" aria-label={brandSlogan.join(' ')}>
            <span aria-hidden="true">{closingLines.map(({ lead, accent }) => <span className="about-closing-line" key={lead}>
              <span className="about-closing-mask"><span className="about-closing-part">{splitGlyphs(lead).map((char, index) => <span className="about-closing-char" key={index}>{char}</span>)}</span></span>{' '}
              <span className="about-closing-mask about-closing-accent"><span className="about-closing-part">{splitGlyphs(accent).map((char, index) => <span className="about-closing-char" key={index}>{char}</span>)}</span></span>
            </span>)}</span>
          </h2>
        </section>
      </main>
      <CustomCursor />
    </>
  );
}
