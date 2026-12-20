import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionTokens, type GridChoreographyOptions } from './tokens';

/**
 * Staggered grid entrance and exit (Phase 9.3), scrubbed to the scroll so it replays in both
 * directions. Items rise from a small offset and scale, reveal through the --motion-reveal custom
 * property (so CSS can combine it with other opacity states) and expose --motion-detail for a
 * slightly later reveal of inner details such as icons. Transforms and opacity only.
 * Call inside a gsap.context so the timeline and its ScrollTrigger are reverted with the page.
 */
export function scrubbedGridChoreography(trigger: Element, items: readonly HTMLElement[],
  options: GridChoreographyOptions = motionTokens.grid) {
  gsap.registerPlugin(ScrollTrigger);
  const timeline = gsap.timeline({ scrollTrigger: { trigger, start: options.start, end: options.end, scrub: options.scrub } });
  const count = Math.max(1, items.length);
  const inStagger = Math.min(options.entrance.stagger, options.entranceEnd / (count * 2));
  const inDuration = options.entranceEnd - inStagger * (count - 1);
  const outStagger = Math.min(options.exit.stagger, (1 - options.exitStart) / (count * 2));
  const outDuration = 1 - options.exitStart - outStagger * (count - 1);
  items.forEach((item, index) => {
    timeline.fromTo(item, { y: options.entrance.y, scale: options.entrance.scale, '--motion-reveal': 0, '--motion-detail': 0 },
      { y: 0, scale: 1, '--motion-reveal': 1, duration: inDuration, ease: options.entrance.ease }, index * inStagger)
      .to(item, { '--motion-detail': 1, duration: inDuration * (1 - options.detailDelay), ease: options.entrance.ease }, index * inStagger + inDuration * options.detailDelay)
      .to(item, { y: options.exit.y, '--motion-reveal': 0, duration: outDuration, ease: options.exit.ease }, options.exitStart + index * outStagger);
  });
  timeline.set({}, {}, 1);
  return timeline;
}
