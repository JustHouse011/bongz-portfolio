import {AssetBoundary} from './components/AssetBoundary';
import {loadExpertisePage} from './lib/routePreparation';
import { useCallback, useEffect, useState, useRef, lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes, Link } from 'react-router-dom';
import { FullscreenHero } from './components/hero/FullscreenHero';
import { Header } from './components/navigation/Header';
import { CustomCursor } from './components/motion/CustomCursor';
import { SmoothScrollProvider, useSmoothScroll } from './providers/SmoothScrollProvider';
import { usePageTransition } from './hooks/usePageTransition';
import { FullscreenProject } from './components/projects/FullscreenProject';
import { featuredProjects } from './config/featuredProjects';
import { useReducedMotion } from './hooks/useReducedMotion';
import { introDevelopment } from './config/introScene';
import {hasSeenIntro,rememberIntro} from './config/introSession';
import { AboutPage } from './pages/AboutPage';
import { PageMetadata } from './components/PageMetadata';
import { HomeAnimationEngine } from './components/home/HomeAnimationEngine';
import { HomeEditorialMotion } from './components/home/HomeEditorialMotion';
import { caseStudyRoutes } from './pages/caseStudyRoutes';
import { PageTransitionProvider } from './providers/PageTransitionProvider';

const ExpertisePage = lazy(loadExpertisePage);
const CrmDualityPolish = import.meta.env.DEV ? lazy(() => import('./pages/CrmDualityPolish')) : null;
const CrmDualityWorlds = import.meta.env.DEV ? lazy(() => import('./pages/CrmDualityWorlds')) : null;
const CrmDualityCinema = import.meta.env.DEV ? lazy(() => import('./pages/CrmDualityCinema')) : null;
const CrmDualityLab = import.meta.env.DEV ? lazy(() => import('./pages/CrmDualityLab')) : null;
const CinematicLab = import.meta.env.DEV ? lazy(() => import('./pages/CinematicLab')) : null;
const CinematicStudio = import.meta.env.DEV ? lazy(() => import('./pages/CinematicStudio')) : null;
const CinematicIntro = lazy(() => import('./components/intro/CinematicIntro').then(module => ({ default: module.CinematicIntro })));
function Home() {
  const homeRoot = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { setLocked } = useSmoothScroll();
  const { busy: transitionBusy } = usePageTransition();
  const [seen, setSeen] = useState(() => {
    if (introDevelopment.replay) return false;
    return hasSeenIntro();
  });
  const [returning]=useState(seen);
  const [revealing, setRevealing] = useState(false);
  const revealHero = useCallback(() => setRevealing(true), []);
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const complete = useCallback(() => {
    rememberIntro();
    setSeen(true);
  }, []);
  const show = !seen && !reduced;
  useEffect(() => {
    setLocked(show || menuOpen || transitionBusy || document.documentElement.dataset.creativeEngine === 'active');
    return () => {
      if (document.documentElement.dataset.creativeEngine !== 'active') setLocked(false);
    };
  }, [show, menuOpen, transitionBusy, setLocked]);
  useEffect(() => {
    if (!show) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = original; };
  }, [show]);
  useEffect(() => {
    if (!show || introDevelopment.inspectAt !== null) return;
    let timer: ReturnType<typeof setTimeout>;
    const arm = () => { clearTimeout(timer); if (!document.hidden) timer = setTimeout(complete, 15000); };
    arm(); document.addEventListener('visibilitychange', arm);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', arm); };
  }, [show, complete]);
  return <>
    <div inert={show} className="homepage-shell">
      <Header open={menuOpen} onOpen={openMenu} onClose={closeMenu} />
      <main ref={homeRoot} className="home-exhibition" inert={menuOpen} aria-hidden={menuOpen||undefined}>
        <HomeAnimationEngine root={homeRoot} ready={!show || revealing} paused={menuOpen||transitionBusy||show&&!revealing}/>
        <HomeEditorialMotion root={homeRoot} ready={!show || revealing} paused={menuOpen||transitionBusy||show&&!revealing}/>
        <FullscreenHero ready={!show || revealing} paused={menuOpen} returning={returning}/>
        {featuredProjects.map((project,index) => <FullscreenProject key={project.id} project={project} nextProject={featuredProjects[index+1]} ready={!show || revealing} paused={menuOpen} />)}
      </main>
    </div>
    {show && <AssetBoundary fallback={<div className="intro"><button className="skip-intro" onClick={complete}>Skip intro</button></div>}><Suspense fallback={<div className="intro"><button className="skip-intro" onClick={complete}>Skip intro</button></div>}>
      <CinematicIntro complete={complete} onReveal={revealHero} />
    </Suspense></AssetBoundary>}
    <CustomCursor />
  </>;
}
export default function App() {
  return <BrowserRouter><SmoothScrollProvider>
    <PageMetadata />
    <PageTransitionProvider>
      <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<AboutPage />} />
      {CrmDualityPolish && <Route path="/crm-duality-polish" element={<Suspense fallback={<main className="not-found">Preparing Duality…</main>}><CrmDualityPolish /></Suspense>} />}
      {CrmDualityWorlds && <Route path="/crm-duality-worlds" element={<Suspense fallback={<main className="not-found">Preparing two worlds…</main>}><CrmDualityWorlds /></Suspense>} />}
      {CrmDualityCinema && <Route path="/crm-duality-cinema" element={<Suspense fallback={<main className="not-found">Preparing Duality…</main>}><CrmDualityCinema /></Suspense>} />}
      {CrmDualityLab && <Route path="/crm-duality-lab" element={<Suspense fallback={<main className="not-found">Preparing Duality…</main>}><CrmDualityLab /></Suspense>} />}
      {CinematicLab && <Route path="/cinematic-lab" element={<Suspense fallback={<main className="not-found" aria-busy="true">Preparing the dimension…</main>}><CinematicLab /></Suspense>} />}
      {CinematicStudio && <Route path="/cinematic-studio" element={<Suspense fallback={<main className="not-found" aria-busy="true">Setting the scene…</main>}><CinematicStudio /></Suspense>} />}
      <Route path="/expertise" element={<AssetBoundary><Suspense fallback={<main className="not-found" aria-busy="true">Loading expertise…</main>}><ExpertisePage /></Suspense></AssetBoundary>} />
      {caseStudyRoutes.map(({path,Page}) => <Route key={path} path={path} element={<AssetBoundary><Suspense fallback={<main className="not-found" aria-busy="true">Loading case study…</main>}><Page /></Suspense></AssetBoundary>} />)}
      <Route path="*" element={<main className="not-found"><h1 className="type-h1">Page not found</h1><Link to="/">Return home</Link></main>} />
      </Routes>
    </PageTransitionProvider>
  </SmoothScrollProvider></BrowserRouter>;
}

