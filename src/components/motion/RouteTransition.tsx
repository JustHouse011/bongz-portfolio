import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';

export function RouteTransition() {
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const ctx = gsap.context(() => {
      gsap.timeline()
        .set(element, { yPercent: 100, clipPath: 'inset(0 0 0 0)', opacity: 1 })
        .to(element, { yPercent: 0, duration: .65, ease: 'power4.inOut' })
        .set(element, { background: '#e9ab00' })
        .to(element, { yPercent: -100, duration: .75, ease: 'power4.inOut' }, .55)
        .set(element, { opacity: 0 });
    }, element);
    return () => ctx.revert();
  }, [location.key]);

  return <div ref={ref} className="route-transition" aria-hidden="true"><span>BONGANI NOMBAMBA</span></div>;
}
