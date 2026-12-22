"""Derive decorative paths from the supplied Inter font, never substitute a font."""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

root = Path(__file__).resolve().parent.parent
font = instantiateVariableFont(TTFont(root / 'public/fonts/inter-variable-latin.woff2'), {'wght': 900})
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
result = {}
for word in ['DESIGN', 'CODE', 'CREATE', 'ENGINEER', 'INNOVATE']:
    width = sum(glyphs[cmap[ord(c)]].width for c in word)
    scale, x, paths = 540 / width, 30, []
    for c in word:
        glyph = glyphs[cmap[ord(c)]]
        pen = SVGPathPen(glyphs)
        glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, x, 340)))
        paths.append(pen.getCommands())
        x += glyph.width * scale
    result[word] = paths
(root / 'src/components/about/inter-outlines.json').write_text(json.dumps(result, separators=(',', ':')))
