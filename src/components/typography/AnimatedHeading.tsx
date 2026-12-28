import {reserveHeadingWidths} from '../../lib/headingMeasurements';
import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { heroTypography, typographyReveal, type TypographyOptions } from '../../config/typography';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useCharacterProximity } from '../../hooks/useCharacterProximity';
import { ScrollTextReveal } from '../motion/ScrollTextReveal';

interface Props {
  options: TypographyOptions;
  ready?: boolean;
  fitWidth?: boolean;
  paused?: boolean;
  scopeRef: RefObject<HTMLElement | null>;
  className?: string;
  id?: string;
  focusable?: boolean;
  onRevealComplete?: () => void;
}

/** Each owner gets a transform layer: scroll > magnetic > reveal > proximity. */
export function AnimatedHeading({ options, ready = true, paused = false, scopeRef, className = '', id, focusable, onRevealComplete, fitWidth = false }: Props) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const magneticRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [entranceDone, setEntranceDone] = useState(false);
  const lines = typeof options.text === 'string' ? [options.text] : options.text;
  const Tag = options.as;

  useLayoutEffect(() => {
    if (!ready) return;
    const anchor = anchorRef.current!;
    let cancelled = false; let started = false;
    let context: gsap.Context | undefined;
    let timeline: gsap.core.Timeline | undefined;
    let animationStarted = false;
    let fallbackTimeout = 0;
    const reserveWidths=()=>{if(!cancelled)void reserveHeadingWidths(anchor,options.weight,fitWidth)};
    if(fitWidth)void reserveHeadingWidths(anchor,options.weight,true);
    const start = async () => {
     try {
      if (cancelled || started) return; started = true;
      await reserveHeadingWidths(anchor,options.weight,fitWidth);if(cancelled)return;
      const reveal = Array.from(anchor.querySelectorAll<HTMLElement>(
        options.variant === 'word-reveal' ? '.heading-word' :
        ['line-reveal', 'masked-reveal'].includes(options.variant) ? '.heading-line-content' : '.character-reveal',
      ));
      const revealTilt=reduced?0:matchMedia('(max-width: 600px)').matches?0:(options.revealTilt??typographyReveal.tilt);
      context = gsap.context(() => {
        const isStatic = ['static', 'magnetic', 'proximity', 'scroll-reveal'].includes(options.variant) || (reduced && options.reducedMotion === 'static');
        const finish = () => { if (fallbackTimeout) clearTimeout(fallbackTimeout); setEntranceDone(true); onRevealComplete?.(); };
        if (isStatic) { finish(); return; }
        gsap.registerPlugin(ScrollTrigger);
        timeline = gsap.timeline({ delay: reduced ? 0 : options.delay,
          onStart: () => { animationStarted = true; }, onComplete: finish,
          scrollTrigger: options.revealOnScroll ? { trigger: anchor, start: 'top 88%', once: true } : undefined,
        });
        fallbackTimeout = window.setTimeout(finish, reduced ? 700 : 1200);
        timeline.from(reveal, reduced ? { opacity: 0, duration: 0.2 } : {
          yPercent: typographyReveal.yPercent, opacity: 0, rotateX: revealTilt,
          duration: options.duration, stagger: options.stagger, ease: typographyReveal.ease,
          transformOrigin: typographyReveal.transformOrigin,
        });
        if (document.hidden) timeline.pause();
      }, anchor);
     } catch { if(fallbackTimeout)clearTimeout(fallbackTimeout);timeline?.kill();context?.revert();if(!cancelled)setEntranceDone(true); }
    };
    // Font failure never hides the semantic content. Loading has a bounded wait.
    const timeout = window.setTimeout(start, 1500);
    void document.fonts.ready.then(() => { if (!cancelled) { clearTimeout(timeout); void start(); } });
    const visibility = () => { if (timeline) { if (document.hidden) timeline.pause(); else if (!options.revealOnScroll || animationStarted) timeline.resume(); } };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('resize', reserveWidths);
    document.fonts.addEventListener('loadingdone', reserveWidths);
    return () => {
      if(fitWidth)anchor.querySelector<HTMLElement>('.animated-heading')?.style.removeProperty('font-size');
      cancelled = true; clearTimeout(timeout); if (fallbackTimeout) clearTimeout(fallbackTimeout); context?.revert();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('resize', reserveWidths);
      document.fonts.removeEventListener('loadingdone', reserveWidths);
    };
  }, [ready, reduced, options, onRevealComplete, fitWidth]);

  useCharacterProximity(anchorRef, magneticRef, scopeRef, options, ready && entranceDone && !paused && !reduced);
  const renderChars = (text: string, prefix: string) => Array.from(text).map((char, index) => (
    <span className="character-slot" key={`${prefix}-${index}`}>
      {options.editorialMotion?<span className="character-editorial"><span className="character-reveal"><span className="interactive-character">{char === ' ' ? '\u00a0' : char}</span></span></span>:<span className="character-reveal"><span className="interactive-character">{char === ' ' ? '\u00a0' : char}</span></span>}
    </span>
  ));
  return <ScrollTextReveal enabled={options.scroll || options.variant === 'scroll-reveal'} reduced={reduced} triggerRef={scopeRef}>
    <div ref={anchorRef} className="heading-anchor" data-entrance-complete={entranceDone || reduced}>
      <div ref={magneticRef} className="heading-magnetic">
        <Tag id={id} tabIndex={focusable ? -1 : undefined} className={`animated-heading ${className}`} aria-label={lines.join(' ')}
          style={{ '--heading-weight': options.weight } as CSSProperties}>
          <span aria-hidden="true">{lines.map((line, index) => (
            <span className="headline-line" key={`${line}-${index}`}><span className="heading-line-content">
              {line.split(' ').map((word, wordIndex, words) => <span className="heading-word" key={wordIndex}>
                {renderChars(word + (wordIndex < words.length - 1 ? ' ' : ''), `${index}-${wordIndex}`)}
              </span>)}
            </span></span>
          ))}</span>
        </Tag>
      </div>
    </div>
  </ScrollTextReveal>;
}

export { heroTypography };




