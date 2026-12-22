"""Extrudable Inter Black outlines from the portfolio's original font."""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
root=Path(__file__).resolve().parent.parent
font=instantiateVariableFont(TTFont(root/'public/fonts/inter-variable-latin.woff2'),{'wght':900})
glyphs,cmap=font.getGlyphSet(),font.getBestCmap();units=font['head'].unitsPerEm
result={}
for word in ['Bongani','Nombamba.','eNL','MUTUAL BANK']:
    x=0;paths=[]
    for char in word:
        glyph=glyphs[cmap[ord(char)]];pen=SVGPathPen(glyphs)
        glyph.draw(TransformPen(pen,(1/units,0,0,-1/units,x,0)))
        if pen.getCommands():paths.append(pen.getCommands())
        x+=glyph.width/units
    result[word]={'paths':paths,'width':x}
(root/'src/components/cinematic-lab/inter-type.json').write_text(json.dumps(result,separators=(',',':')))
