import {prepareDestination} from '../lib/routePreparation';
import { findCaseStudy } from '../case-studies/registry';
import { createContext, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useSmoothScroll } from './SmoothScrollProvider';
import { getTransitionRouteTitle, transitionDuration } from '../config/transitionConfig';
import { site } from '../config/site';
import { CreativeEngineTransition, type CreativeEngineTransitionHandle } from '../components/transition/CreativeEngineTransition';

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

async function waitForDestinationReady(prepareViewport: () => void) {
  await nextFrame();
  await nextFrame();
  prepareViewport();
  await nextFrame();
  const main = document.querySelector<HTMLElement>('main');
  const visibleImages = Array.from(main?.querySelectorAll('img') ?? []).filter(image => {
    const bounds = image.getBoundingClientRect();
    return image.loading !== 'lazy' && bounds.width > 0 && bounds.height > 0 && bounds.top < window.innerHeight && bounds.bottom > 0;
  });
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const assetsReady = Promise.all([
    document.fonts.ready.catch(() => undefined),
    ...visibleImages.map(image => image.decode().catch(() => undefined)),
  ]);
  const readinessLimit = matchMedia('(max-width: 700px)').matches ? 220 : 700;
  await Promise.race([assetsReady, new Promise<void>(resolve => { timeout = setTimeout(resolve, readinessLimit); })]);
  if (timeout) clearTimeout(timeout);
  await nextFrame();
  ScrollTrigger.refresh();
  await new Promise<void>(resolve=>{
    const ready=()=>{if(document.querySelector('main.not-found:not([aria-busy="true"])'))return true;
      // Phase 10: the page being left may still be mounted and prepared, so a case study waits for its own page.
      if(findCaseStudy(window.location.pathname)&&!document.querySelector('.case-study-page'))return false;
      const page=document.querySelector<HTMLElement>('.home-exhibition,.about-page,.expertise-page,.case-study-page');if(!page)return false;const state=page.dataset.homeEngine??page.dataset.aboutEngine??page.dataset.expertiseEngine??page.dataset.caseEngine;
      // Phase 9.0.2: the homepage is revealed once its first photographs are prepared on the GPU, not merely decoded.
      if(state==='webgl'&&page.classList.contains('home-exhibition')&&page.dataset.homePrepared!=='true')return false;
      return state==='webgl'||state==='fallback'||matchMedia('(prefers-reduced-motion: reduce)').matches&&page.classList.contains('home-exhibition')};
    if(ready()){resolve();return}const observer=new MutationObserver(()=>{if(ready())finish()});const finish=()=>{observer.disconnect();clearTimeout(timer);resolve()};const timer=setTimeout(()=>{const page=document.querySelector<HTMLElement>('.home-exhibition,.about-page,.expertise-page,.case-study-page');if(page){if(page.classList.contains('home-exhibition'))page.dataset.homeEngine='fallback';else if(page.classList.contains('about-page'))page.dataset.aboutEngine='fallback';else if(page.classList.contains('case-study-page'))page.dataset.caseEngine='fallback';else page.dataset.expertiseEngine='fallback'}finish()},8000);observer.observe(document.body,{attributes:true,subtree:true,attributeFilter:['data-home-engine','data-home-prepared','data-about-engine','data-expertise-engine','data-case-engine']});
  });
}

export interface PageTransitionContextValue {
  busy: boolean;
  navigate: (to: string) => boolean;
}

export const PageTransitionContext = createContext<PageTransitionContextValue | null>(null);

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = useReducedMotion();
  const { setLocked, scrollTo } = useSmoothScroll();
  const transitionRef = useRef<CreativeEngineTransitionHandle>(null);
  const busyRef = useRef(false);
  const epoch=useRef(0);
  const skipNextLocation = useRef(false);
  const initialKey = useRef(location.key);
  const scrollPositions = useRef<Record<string, number>>({ '/': 0, '/about': 0 });
  const [busy, setBusy] = useState(false);

  const finish = useCallback(() => {
    busyRef.current = false;
    setBusy(false);
    setLocked(false);
    document.documentElement.dataset.creativeEngine = 'idle';
    document.body.dataset.creativeEngine = 'idle';
    const overlay = document.querySelector<HTMLElement>('.creative-engine-transition');
    if (overlay) { overlay.dataset.active = 'false'; overlay.style.opacity = '0'; overlay.style.visibility = 'hidden'; overlay.style.pointerEvents = 'none'; overlay.style.display = 'none'; }
    document.dispatchEvent(new CustomEvent('creative-engine-ended'));
  }, [setLocked]);

  const begin = useCallback((destination: string, onNavigate?: () => void) => {
    if (busyRef.current) return;
    void prepareDestination(destination);
    busyRef.current = true;
    setBusy(true);
    setLocked(true);
    document.documentElement.dataset.creativeEngine = 'active';
    const overlay = document.querySelector<HTMLElement>('.creative-engine-transition');
    if (overlay) { overlay.style.display = 'block'; overlay.style.visibility = 'visible'; overlay.style.pointerEvents = 'auto'; overlay.style.opacity = '0'; }    document.body.dataset.creativeEngine = 'active';
    document.dispatchEvent(new CustomEvent('creative-engine-started'));

    const token=++epoch.current;
    const mobile = matchMedia('(max-width: 700px)').matches;
    transitionRef.current?.run({
      title: getTransitionRouteTitle(destination),
      duration: transitionDuration(mobile, reduced),
      onNavigate:()=>{if(token===epoch.current)return onNavigate?.()},
      onComplete:()=>{if(token===epoch.current)finish()},
    });
  }, [finish, reduced, setLocked]);

  const transitionNavigate = useCallback((to: string) => {
    if (busyRef.current) return false;
    if (to === location.pathname) {
      scrollPositions.current[location.pathname] = scrollY;
      begin(to, async () => {
        scrollTo(0, { immediate: true });
        await nextFrame();
        ScrollTrigger.refresh();
      });
      return true;
    }
    scrollPositions.current[location.pathname] = scrollY;
    begin(to, async () => {
      if (to === '/') {
        try { sessionStorage.setItem(site.introSessionKey, '1'); } catch { /* Storage is optional. */ }
      }
      scrollTo(0,{immediate:true});
      skipNextLocation.current=true;
      navigate(to);
      await waitForDestinationReady(() => scrollTo(0, { immediate: true }));
    });
    return true;
  }, [begin, location.pathname, navigate, scrollTo]);

  useLayoutEffect(() => {
    if (initialKey.current === location.key) return;
    initialKey.current = location.key;
    if (skipNextLocation.current) {
      skipNextLocation.current = false;
      scrollPositions.current[location.pathname] = 0;
      return;
    }
    if(busyRef.current){epoch.current++;transitionRef.current?.cancel();finish()}
    scrollPositions.current[location.pathname] = scrollPositions.current[location.pathname] ?? 0;
    const savedScroll = scrollPositions.current[location.pathname] ?? 0;
    scrollTo(savedScroll,{immediate:true});
    begin(location.pathname, async () => {
      await waitForDestinationReady(() => scrollTo(savedScroll, { immediate: true }));
    });
  }, [begin, finish, location.key, location.pathname, scrollTo]);

  useEffect(() => {
    return () => {
      busyRef.current = false;
      setLocked(false);
    };
  }, [setLocked]);

  return <PageTransitionContext.Provider value={{ busy, navigate: transitionNavigate }}>
    {children}
    <CreativeEngineTransition ref={transitionRef} />
  </PageTransitionContext.Provider>;
}
