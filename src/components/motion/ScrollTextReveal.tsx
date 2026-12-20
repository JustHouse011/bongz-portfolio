import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Scroll owns a dedicated outer wrapper; entrance and pointer transforms stay nested. */
export function ScrollTextReveal({ children, enabled, reduced, triggerRef }: {
  children: React.ReactNode; enabled: boolean; reduced: boolean;
  triggerRef: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!enabled || reduced || !ref.current || !triggerRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.to(ref.current, { y: -100, scale: 0.94, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: triggerRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, [enabled, reduced, triggerRef]);
  return <div ref={ref} className="scroll-text-layer">{children}</div>;
}
import { useRef } from 'react';
