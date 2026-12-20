import {prepareDestination} from '../../lib/routePreparation';
import { useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { navigation } from '../../config/navigation';
import { splitGlyphs, splitWords } from '../typography/splitText';
import { site } from '../../config/site';
import { motion } from '../../config/motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { usePageTransition } from '../../hooks/usePageTransition';

export function FullscreenMenu({ close }: { close: () => void }) {
  const {pathname}=useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const closing = useRef(false);
  const reduced = useReducedMotion();
  const { navigate } = usePageTransition();
  const requestClose = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (ref.current) ref.current.dataset.motion = 'closing';
    if (reduced || !timeline.current) { close(); return; }
    timeline.current.eventCallback('onReverseComplete', close).timeScale(1.55).reverse();
  }, [close, reduced]);

  useLayoutEffect(() => {
    const element = ref.current!;
    element.dataset.motion = reduced ? 'open' : 'opening';
    // The underlying header is inert while open; focus is restored after React removes it.
    const trigger = document.querySelector<HTMLButtonElement>('.header .menu-trigger');
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element.querySelector<HTMLButtonElement>('button')?.focus();
    const ctx = gsap.context(() => {
      if (reduced) return;
      timeline.current = gsap.timeline({ onComplete: () => { element.dataset.motion = 'open'; } })
        .from(element, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'power4.inOut' })
        .from('.menu-number', { opacity: 0, x: -10, duration: 0.4, stagger: motion.menuStagger }, 0.28)
        .from('.menu-text', { yPercent: 115, rotateX: -12, duration: 0.7, stagger: motion.menuStagger, ease: 'power4.out' }, 0.35)
        .from('.menu-support', { opacity: 0, duration: 0.4, stagger: 0.045 }, 0.95)
        .from('.menu-footer', { opacity: 0, duration: 0.35 }, 1.1);
    }, element);
    return () => {
      ctx.revert(); timeline.current = null;
      document.body.style.overflow = old;
      // A microtask runs after the header's inert attribute is removed on close.
      queueMicrotask(() => { if (trigger?.isConnected && !trigger.closest('[inert]')) trigger.focus(); });
    };
  }, [reduced]);

  useEffect(() => {
    const element = ref.current!;
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestClose();
      if (event.key !== 'Tab') return;
      const items = Array.from(element.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]'));
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [requestClose]);

  const prepareLink=(link:HTMLAnchorElement)=>{void prepareDestination(new URL(link.href).pathname)};
  const hover = (link: HTMLAnchorElement, active: boolean) => {
    if(active)prepareLink(link);
    if (reduced || closing.current || !matchMedia('(pointer: fine)').matches) return;
    const row = link.closest('.menu-row')!;
    gsap.to(link.querySelectorAll('.menu-character'), { y: active ? -2 : 0, rotation: active ? -1 : 0,
      stagger: 0.018, duration: 0.35, overwrite: true, ease: 'power3.out' });
    gsap.to(row.querySelector('.menu-number'), { x: active ? 5 : 0, opacity: active ? 1 : 0.8, duration: 0.35, overwrite: true });
  };

  return <div ref={ref} className="menu-overlay" role="dialog" aria-modal="true" aria-label="Main navigation">
    <div className="menu-top"><img src={site.logo} alt={site.name} />
      <button className="menu-trigger opened" onClick={requestClose}>Close <span className="hamburger" aria-hidden="true"><i /><i /></span></button>
    </div>
    <img className="menu-watermark" src={site.logo} alt="" />
    <nav>{navigation.map((item, i) => <div className={`menu-row ${item.available ? 'menu-row-available' : ''}`} key={item.label}>
      <span className="menu-number">0{i + 1}</span>
      <div className="menu-destination">
        <div className="menu-mask"><div className="menu-text">
          {item.available ? <Link to={item.href} onClick={event => { event.preventDefault(); requestClose(); window.setTimeout(() => navigate(item.href), reduced ? 0 : 350); }} aria-current={item.href === pathname ? 'page' : undefined} aria-label={item.label}
            onPointerEnter={event => hover(event.currentTarget, true)} onPointerLeave={event => hover(event.currentTarget, false)}
            onFocus={event => hover(event.currentTarget, true)} onBlur={event => hover(event.currentTarget, false)}>
            <span aria-hidden="true">{splitWords(item.label).map((word, wordIndex) => <span className="menu-word" key={wordIndex}>{splitGlyphs(word).map((char, index) => <span className="menu-character" key={index}>{char}</span>)}</span>)}</span>
          </Link> : <span className="unavailable" aria-disabled="true">{item.label}</span>}
        </div></div>
        {!item.available && <small className="menu-support">Coming soon</small>}
      </div>
    </div>)}</nav>
    <div className="menu-footer">DESIGN. CODE. CREATE.<span>Bongani Nombamba</span></div>
  </div>;
}
