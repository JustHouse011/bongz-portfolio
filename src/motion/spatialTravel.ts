import { motionTokens, type SpanTravelOptions, type SpatialTravelOptions } from './tokens';

/**
 * Spatial entrance and exit for an object anchored to a document slot (Phase 9.3).
 *
 * The approved anchor mapping (document Y minus scroll) moves an illustration exactly with the
 * page, so it reads as fixed to its layout. This returns a screen-space offset to add to that
 * anchor so the object travels through the viewport instead: it enters from below its slot at
 * page speed, rises faster than the page through its principal composition (offset 0 when the slot
 * is centred), and eases back to page speed above its slot as it leaves. It is never above its slot
 * before the centre, nor below it after, so it does not drift over neighbouring content. The path
 * depends only on the slot's screen position, so scrolling backwards replays it exactly.
 *
 * slotCentreY: the slot centre's current screen Y (documentY - scroll), in CSS px.
 */
export function spatialTravelOffset(slotCentreY: number, slotHeight: number, viewport: number,
  options: SpatialTravelOptions = motionTokens.spatial.default) {
  const half = viewport / 2 + slotHeight / 2;
  const distance = options.distance <= 1 ? options.distance * viewport : options.distance;
  const u = Math.max(-1, Math.min(1, (viewport / 2 - slotCentreY) / half));
  return -distance * Math.sin(u * Math.PI / 2);
}

/**
 * Section-keyed spatial travel (Phase 9.3): the screen Y of an illustration that accompanies a long
 * section rather than its own slot. It enters from below the viewport as the section arrives, drifts
 * upwards through its principal composition while the section is read (slower than the page, never
 * still), and leaves above as the section ends. Fully determined by the section's screen position.
 *
 * spanCentreY: the section centre's current screen Y (documentY - scroll), in CSS px.
 */
export function spanTravelScreenY(spanCentreY: number, spanHeight: number, objectHeight: number, viewport: number,
  options: SpanTravelOptions = motionTokens.spatial.architecture) {
  const distance = options.distance <= 1 ? options.distance * viewport : options.distance;
  const u = Math.max(-1, Math.min(1, (viewport / 2 - spanCentreY) / (viewport / 2 + spanHeight / 2)));
  const shaped = options.linger * u + (1 - options.linger) * u * u * u;
  const centre = options.composition === undefined ? viewport / 2 : options.composition * viewport + objectHeight / 2;
  const below = viewport + objectHeight / 2 + distance - centre, above = centre + objectHeight / 2 + distance;
  return centre - (u < 0 ? below : above) * shaped;
}
