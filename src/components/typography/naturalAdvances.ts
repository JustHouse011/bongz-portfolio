/**
 * Character-split headings lose kerning: each glyph inside its own inline-block is
 * shaped alone, so pairs such as "r." or "Ty" drift apart. While the glyph spans are
 * plain inline elements the browser still kerns across them, so each glyph's natural
 * (kerned) advance is measured in that state and fixed as an em width. Em widths scale
 * with the font size, so responsive resizing needs no re-measurement.
 */
export function advancesFromLefts(lefts: number[], lastWidth: number, fontSize: number): number[] {
  return lefts.map((left, index) => ((index < lefts.length - 1 ? lefts[index + 1] - left : lastWidth) / fontSize));
}

export function applyNaturalAdvances(scope: ParentNode, groupSelector: string, glyphSelector: string) {
  for (const group of scope.querySelectorAll<HTMLElement>(groupSelector)) {
    const glyphs = Array.from(group.querySelectorAll<HTMLElement>(glyphSelector));
    if (!glyphs.length) continue;
    const saved = glyphs.map(glyph => [glyph.style.display, glyph.style.width, glyph.style.transform] as const);
    glyphs.forEach(glyph => { glyph.style.display = 'inline'; glyph.style.width = ''; glyph.style.transform = 'none'; });
    const boxes = glyphs.map(glyph => glyph.getBoundingClientRect());
    const fontSize = parseFloat(getComputedStyle(group).fontSize) || 1;
    const advances = advancesFromLefts(boxes.map(box => box.left), boxes.at(-1)!.width, fontSize);
    glyphs.forEach((glyph, index) => {
      glyph.style.display = saved[index][0];
      glyph.style.transform = saved[index][2];
      glyph.style.width = `${advances[index].toFixed(4)}em`;
    });
  }
}
