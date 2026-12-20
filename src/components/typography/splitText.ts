/**
 * Shared split-text rules (Phase 9.2), matching AnimatedHeading:
 * - text is grouped into words so a word never breaks mid-reveal;
 * - each word keeps its trailing space;
 * - a space is rendered as U+00A0 because a plain space inside an
 *   inline-block animation span collapses to zero width.
 */
export const NBSP = '\u00a0';

/** "About Me" -> ["About ", "Me"]. Runs of whitespace become one space. */
export function splitWords(text: string): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.map((word, index) => (index < words.length - 1 ? `${word} ` : word));
}

/** Characters of a word with spaces made non-collapsing. */
export function splitGlyphs(word: string): string[] {
  return Array.from(word, char => (char === ' ' ? NBSP : char));
}
