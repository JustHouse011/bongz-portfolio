import {motionPresets} from '../design-system';
import { typographyReveal } from '../config/typography';
import { transitionDuration } from '../config/transitionConfig';

/**
 * Global motion tokens (Phase 9.3). One place for the parameters shared by the reusable
 * patterns in src/motion. Sections pass overrides instead of forking the choreography.
 * See docs/global-motion-system.md.
 */
export const motionTokens = {
  ui:motionPresets,
  /**
   * Responsive choreography. At or below `singleColumn` px, layouts stack: an illustration must never slide
   * over text, so long sections use a sticky band (CSS position: sticky with an opaque background) instead of
   * free spatial travel, and the scene models the band's screen position (see aboutSpatialTravel).
   */
  responsive: { singleColumn: 700 },
  /**
   * Cinematic image reveal (Phase 9.3.2). A photograph becomes visible only once it is prepared (decoded,
   * uploaded and matted), then emerges from the page background with the approved bottom-up wipe: the same
   * 1.2 s power4.out as the About portrait mask's clip-path entrance. The raw file is never shown while
   * loading. `fadePortion` is the share of the reveal over which opacity rises, so no frame changes
   * brightness abruptly. Reduced motion: opacity only. Fallback: `fallbackDuration` CSS fade of the matted image.
   */
  imageReveal: { duration: 1.2, ease: (t: number) => 1 - (1 - t) ** 4, fadePortion: .3, reducedDuration: .4, fallbackDuration: .6 },
  /** Typography reveal: the approved homepage heading values. */
  typography: typographyReveal,
  /**
   * Spatial entrance and exit for page-anchored illustrations. `distance` is how far (fraction of the
   * viewport height, or px when > 1) the object starts below and finishes above its layout slot.
   * It enters at page speed, travels faster than the page through its principal composition
   * (1 + distance x pi/2 / (half viewport + half height)) and eases back to page speed as it leaves.
   */
  spatial: {
    default: { distance: .22 },
    portrait: { distance: .24 },
    /** Single-column (<= 700px) layouts: small, so art never slides over neighbouring text. */
    compact: { distance: .08 },
    /**
     * Section-keyed travel for an illustration that accompanies a long section (spanTravelScreenY).
     * `composition` is the viewport fraction of its top edge at the section centre (the cubes' original
     * approved 17vh); `linger` shapes how gently it drifts through the centre (never 0).
     */
    architecture: { distance: .2, linger: .55, composition: .17 },
  },
  /** Staggered grid entrance and exit, scrubbed so it reverses with the scroll. */
  grid: {
    start: 'top 96%',
    end: 'bottom 4%',
    scrub: .35,
    entranceEnd: .36,
    exitStart: .68,
    entrance: { y: 28, scale: .96, stagger: .02, ease: 'power2.out' },
    exit: { y: -24, stagger: .018, ease: 'power2.in' },
    detailDelay: .35,
  },
  /** Cinematic page transition (Creative Engine) timing, seconds. */
  transition: { desktop: transitionDuration(false, false), mobile: transitionDuration(true, false), reduced: transitionDuration(false, true) },
  /** What each pattern does when the visitor prefers reduced motion. */
  reduced: { typography: 'static', spatial: 'document', grid: 'static', transition: 'fade' },
} as const;

export type SpatialTravelOptions = { distance: number };
export type SpanTravelOptions = { distance: number; linger: number; composition?: number };
export type GridChoreographyOptions = typeof motionTokens.grid;
