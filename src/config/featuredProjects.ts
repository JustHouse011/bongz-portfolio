import {isCaseStudyAvailable} from '../case-studies/registry';
export interface FeaturedProject {
  id: string;
  index: string;
  title: string;
  headingLines: string[];
  category: string;
  backgroundImage: string;
  backgroundSrcSet?: string;
  backgroundSizes?: string;
  backgroundVideo?: string;
  backgroundAlt: string;
  backgroundPosition: string;
  mobileBackgroundPosition: string;
  caseStudyPath: string;
  caseStudyAvailable: boolean;
  ctaLabel: string;
  textColour: string;
  overlayOpacity: number;
  mobileOverlayOpacity?: number;
  parallaxIntensity: number;
}
export const featuredProjects: FeaturedProject[] = [{
  id: 'enl-mutual-bank', index: '01', title: 'eNL Mutual Bank',
  headingLines: ['eNL MUTUAL', 'BANK.'],
  category: 'Digital Banking / UX/UI / Frontend Engineering',
  backgroundImage: '/images/hero/eNL Mutual Bank.png',
  // Phase 9.0.2: WebP variants of the original PNG (kept as src fallback). Sizes follow the shared
  // rail formula: (136svh + 76px pointer inset) x 2:1 aspect x 1.06 approved zoom.
  backgroundSrcSet: [768,1280,1920,2560,3200,4000,5000].map(width=>`/images/hero/enl-mutual-bank-${width}.webp ${width}w`).join(', '),
  backgroundSizes: 'max(calc(106vw + 81px), calc(288.3svh + 161px))',
  backgroundAlt: 'eNL Mutual Bank digital banking presentation with desktop interfaces and mobile application mockups on a purple background',
  backgroundPosition: 'center center', mobileBackgroundPosition: '60% center',
  caseStudyPath: '/work/enl-mutual-bank', caseStudyAvailable: isCaseStudyAvailable('/work/enl-mutual-bank'),
  ctaLabel: 'VIEW CASE STUDY', textColour: '#ffffff', overlayOpacity: 0.62,
  parallaxIntensity: 1,
}, {
  id: 'ezitransact', index: '02', title: 'eZiTransact',
  headingLines: ['eZiTransact.'], category: 'Merchant Payments / POS Solutions / UX/UI Design',
  backgroundImage: '/images/hero/eZitransact.png',
  backgroundSrcSet: [768,1280,1920,2560,3200,4000,5460].map(width=>`/images/hero/ezitransact-${width}.webp ${width}w`).join(', '),
  backgroundSizes: 'max(calc(106vw + 81px), calc(216.2svh + 121px))',
  backgroundAlt: 'eZiTransact merchant dashboard displayed on a laptop against the original dark background',
  backgroundPosition: 'center center', mobileBackgroundPosition: '69% center',
  caseStudyPath: '/work/ezitransact', caseStudyAvailable: isCaseStudyAvailable('/work/ezitransact'),
  ctaLabel: 'VIEW CASE STUDY', textColour: '#ffffff', overlayOpacity: .35,
  mobileOverlayOpacity: .45, parallaxIntensity: 1,
}, {
  // Phase 13.6: the approved identity. The id stays, so the card's place, effects and styles are unchanged.
  // Development builds open the study; a production build keeps Coming Soon until publication is approved (Phase 13.8).
  id: 'qalo-enl-crm', index: '03', title: 'eNL × Qalo CRM',
  headingLines: ['eNL × Qalo CRM.'], category: 'Enterprise CRM / UX/UI / Frontend Engineering',
  backgroundImage: '/images/hero/crm.png',
  backgroundSrcSet: [768,1280,1920,2560,3200,3800].map(width=>`/images/hero/crm-${width}.webp ${width}w`).join(', '),
  backgroundSizes: 'max(calc(106vw + 81px), calc(216.2svh + 121px))',
  backgroundAlt: 'eNL × Qalo CRM dashboard presentation against the original dark cinematic background',
  backgroundPosition: '64% center', mobileBackgroundPosition: '72% center',
  caseStudyPath: '/work/enl-qalo-crm', caseStudyAvailable: isCaseStudyAvailable('/work/enl-qalo-crm'),
  ctaLabel: 'VIEW CASE STUDY', textColour: '#ffffff', overlayOpacity: .38,
  mobileOverlayOpacity: .48, parallaxIntensity: 1,
}, {
  id: 'apricity-hr', index: '04', title: 'Apricity HR',
  headingLines: ['Apricity HR.'], category: 'Enterprise HR Management / UX/UI / Frontend Engineering',
  backgroundImage: '/images/hero/Apricity.png',
  backgroundSrcSet: [768,1280,1920,2560,3200,4000,5460].map(width=>`/images/hero/apricity-${width}.webp ${width}w`).join(', '),
  backgroundSizes: 'max(calc(106vw + 81px), calc(216.2svh + 121px))',
  backgroundAlt: 'Apricity HR enterprise management platform presentation against the original cinematic background',
  backgroundPosition: '58% center', mobileBackgroundPosition: '68% center',
  caseStudyPath: '/work/apricity-hr', caseStudyAvailable: false,
  ctaLabel: 'VIEW CASE STUDY', textColour: '#ffffff', overlayOpacity: .38,
  mobileOverlayOpacity: .48, parallaxIntensity: 1,
}];
export const projectSectionId = (id: string) => `project-${id}`;


