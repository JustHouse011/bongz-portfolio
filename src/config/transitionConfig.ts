import {motionFoundation} from '../design-system';
import {availableCaseStudies} from '../case-studies/registry';

export interface TransitionRouteConfig {
  title: string;
}

export const transitionRoutes: Record<string, TransitionRouteConfig> = {
  '/': { title: 'HOME.' },
  '/about': { title: 'ABOUT ME.' },
  '/expertise': { title: 'EXPERTISE.' },
  ...Object.fromEntries(availableCaseStudies.map(entry => [entry.path, { title: entry.transitionTitle }])),
};

export const getTransitionRouteTitle = (pathname: string) =>
  transitionRoutes[pathname]?.title ?? pathname.replace(/^\//, '').replace(/[-_]/g, ' ').toUpperCase() + '.';

export const transitionDuration = (mobile: boolean, reduced: boolean) =>
  reduced ? motionFoundation['transition-reduced'] : mobile ? motionFoundation['transition-mobile'] : motionFoundation['transition-desktop'];
