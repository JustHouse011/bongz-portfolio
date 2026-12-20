import { describe, expect, it } from 'vitest';
import { NBSP, splitGlyphs, splitWords } from './splitText';

describe('splitText', () => {
  it('keeps the space between words as a trailing non-collapsing glyph', () => {
    expect(splitWords('About Me')).toEqual(['About ', 'Me']);
    expect(splitWords('About Me').flatMap(splitGlyphs).join('')).toBe(`About${NBSP}Me`);
  });
  it('preserves every meaningful space in the slogan and normalises extra whitespace', () => {
    const line = 'Engineer   by discipline.';
    expect(splitWords(line)).toEqual(['Engineer ', 'by ', 'discipline.']);
    expect(splitWords(line).join('')).toBe('Engineer by discipline.');
  });
  it('leaves single words and punctuation untouched', () => {
    expect(splitWords('Home')).toEqual(['Home']);
    expect(splitGlyphs('nature.')).toEqual(['n', 'a', 't', 'u', 'r', 'e', '.']);
  });
});
