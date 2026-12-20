import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { useFinePointer } from './useFinePointer';
import { motion } from '../config/motion';
import { proximityInfluence, type TypographyOptions } from '../config/typography';

/** One coalesced pointer listener; geometry is cached after font/layout changes. */
export function useCharacterProximity(
  anchorRef: RefObject<HTMLDivElement | null>,
  magneticRef: RefObject<HTMLDivElement | null>,
  scopeRef: RefObject<HTMLElement | null>,
  options: TypographyOptions,
  enabled: boolean,
) {
  const finePointer = useFinePointer();
  useLayoutEffect(() => {
    const anchor = anchorRef.current, magnetic = magneticRef.current, scope = scopeRef.current;
    if (!enabled || !finePointer || !anchor || !magnetic || !scope || (!options.pointer && !options.magnetic)) return;
    const media = matchMedia('(pointer: fine) and (min-width: 601px)');
    if (!media.matches) return;
    const chars = Array.from(anchor.querySelectorAll<HTMLElement>('.interactive-character'));
    const slots = Array.from(anchor.querySelectorAll<HTMLElement>('.character-slot'));
    const intensity = innerWidth <= 1024 ? 0.6 : 1;
    const duration = motion.returnDuration;
    const make = (el: HTMLElement, property: string) => gsap.quickTo(el, property, { duration, ease: 'power3.out' });
    const controllers = chars.map(el => ({
      x: make(el, 'x'), y: make(el, 'y'), rotation: make(el, 'rotation'), scaleX: make(el, 'scaleX'), scaleY: make(el, 'scaleY'),
      weight: make(el, '--character-weight'),
    }));
    const mx = make(magnetic, 'x'), my = make(magnetic, 'y');
    let centres: { x: number; y: number }[] = [];
    let anchorBox = anchor.getBoundingClientRect(), scopeBox = scope.getBoundingClientRect();
    let frame = 0;
    let lastPointer: { x: number; y: number } | null = null;
    let disposed = false;
    const measure = () => {
      anchorBox = anchor.getBoundingClientRect();
      scopeBox = scope.getBoundingClientRect();
      // Offset positions use the stable slots, never the moving inner glyphs.
      centres = slots.map(slot => {
        const box = slot.getBoundingClientRect();
        return { x: box.left + box.width / 2 - anchorBox.left - Number(gsap.getProperty(magnetic,'x')), y: box.top + box.height / 2 - anchorBox.top - Number(gsap.getProperty(magnetic,'y')) - Number(slot.dataset.editorialParentY??0) };
      });
    };
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; lastPointer = null;
      mx(0); my(0);
      controllers.forEach((control, i) => {
        control.x(0); control.y(0); control.rotation(0); control.scaleX(1); control.scaleY(1); control.weight(options.weight);
        chars[i].classList.remove('character-gold', 'character-outline');
      });
    };
    const render = () => {
      frame = 0;
      if (!lastPointer || document.hidden || !media.matches) { reset(); return; }
      // Scrub can continue after the last scroll event. Refresh only two parent boxes,
      // preserving cached glyph geometry while following the live scroll wrappers.
      anchorBox=anchor.getBoundingClientRect();scopeBox=scope.getBoundingClientRect();
      const { x, y } = lastPointer;
      if (options.magnetic) {
        mx((x - scopeBox.left - scopeBox.width / 2) / scopeBox.width * 2 * options.magneticTranslation * intensity);
        my((y - scopeBox.top - scopeBox.height / 2) / scopeBox.height * 2 * options.magneticTranslation * intensity);
      }
      if (!options.pointer) return;
      const magneticX=Number(gsap.getProperty(magnetic,'x')),magneticY=Number(gsap.getProperty(magnetic,'y'));
      const distances = centres.map((c,i) => Math.hypot(x - anchorBox.left - c.x - magneticX, y - anchorBox.top - c.y - magneticY-Number(slots[i].dataset.editorialY??0)));
      const closest = distances.indexOf(Math.min(...distances));
      controllers.forEach((control, i) => {
        const influence = proximityInfluence(distances[i], options.radius) * intensity;
        const dx = anchorBox.left + centres[i].x + magneticX - x;
        const dy = anchorBox.top + centres[i].y + magneticY + Number(slots[i].dataset.editorialY??0) - y;
        const directionX = dx / Math.max(distances[i], 1);
        const directionY = dy / Math.max(distances[i], 1);
        control.x(directionX * options.maxTranslation.x * influence);
        control.y(directionY * options.maxTranslation.y * influence);
        control.rotation(directionX * options.maxRotation * influence);
        const scale = 1 + (options.maxScale - 1) * influence;
        control.scaleX(scale); control.scaleY(scale);
        if (options.variableWeight) control.weight(options.weight - (options.weight - options.interactionWeight) * influence);
        chars[i].classList.toggle('character-gold', options.colorInteraction && i === closest && influence > 0.65);
        chars[i].classList.toggle('character-outline', options.outline && i === closest && influence > 0.65);
      });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || document.hidden) return;
      lastPointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(render);
    };
    const visibility = () => { if (document.hidden) reset(); else measure(); };
    const scrollMeasure=()=>{if(!scope.closest('.home-exhibition'))measure();else if(lastPointer&&!frame)frame=requestAnimationFrame(render)};
    const observer = new ResizeObserver(measure);
    observer.observe(anchor); observer.observe(scope);
    measure();
    void document.fonts.ready.then(() => { if (!disposed) measure(); });
    scope.addEventListener('pointermove', move);
    scope.addEventListener('pointerleave', reset);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', scrollMeasure, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    media.addEventListener('change', reset);
    return () => {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      scope.removeEventListener('pointermove', move); scope.removeEventListener('pointerleave', reset);
      window.removeEventListener('resize', measure); window.removeEventListener('scroll', scrollMeasure);
      document.removeEventListener('visibilitychange', visibility); media.removeEventListener('change', reset);
      controllers.forEach(control => Object.values(control).forEach(tween => tween.tween.kill()));
      mx.tween.kill(); my.tween.kill();
      gsap.set(chars, { clearProps: 'transform,--character-weight' });
      chars.forEach(char => char.classList.remove('character-gold', 'character-outline'));
      gsap.set(magnetic, { clearProps: 'transform' });
    };
  }, [anchorRef, magneticRef, scopeRef, options, enabled, finePointer]);
}

