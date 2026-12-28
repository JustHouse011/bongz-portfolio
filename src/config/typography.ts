import {motionFoundation} from '../design-system';
export type TextAnimationVariant =
  | 'character-reveal' | 'word-reveal' | 'line-reveal' | 'masked-reveal'
  | 'magnetic' | 'proximity' | 'scroll-reveal' | 'static';

export interface TypographyOptions {
  editorialMotion?: boolean;
  revealTilt?: number;
  as: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  text: string | readonly string[];
  weight: number;
  variant: TextAnimationVariant;
  stagger: number;
  duration: number;
  delay: number;
  pointer: boolean;
  magnetic: boolean;
  radius: number;
  maxTranslation: { x: number; y: number };
  maxRotation: number;
  maxScale: number;
  magneticTranslation: number;
  colorInteraction: boolean;
  variableWeight: boolean;
  interactionWeight: number;
  outline: boolean;
  scroll: boolean;
  revealOnScroll?: boolean;
  reducedMotion: 'static' | 'fade';
}

export const heroTypography: TypographyOptions = {
  as: 'h1', text: ['Bongani', 'Nombamba.'], weight: 900,
  variant: 'character-reveal', stagger: 0.035, duration: 1.15, delay: 0.5,
  pointer: true, magnetic: true, radius: 135,
  maxTranslation: { x: 6, y: 12 }, maxRotation: 2.5, maxScale: 1.025,
  magneticTranslation: 10, colorInteraction: true,
  variableWeight: true, interactionWeight: 820, outline: false,
  scroll: false, reducedMotion: 'static',
};

/** The established case-study hero: shared by device and cinematic openings. */
export function caseStudyHeroTypography(text:TypographyOptions['text']):TypographyOptions{
  return {...heroTypography,text,delay:.1,scroll:false};
}

export function proximityInfluence(distance: number, radius: number) {
  const value = Math.max(0, Math.min(1, 1 - distance / Math.max(1, radius)));
  return value * value * (3 - 2 * value);
}

/** Shared reveal language (Phase 9.2): the master homepage heading values. */
export const typographyReveal = {
  ease: motionFoundation.ease,
  yPercent: 110,
  tilt: -35,
  transformOrigin: '50% 100%',
} as const;

/** The owner's personal brand slogan. Exact wording and punctuation; do not alter. */
export const brandSlogan = ['Designer by instinct.', 'Engineer by discipline.', 'Nerd by nature.'] as const;
