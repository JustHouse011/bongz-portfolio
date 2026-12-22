"""Synthetic (non-biometric) ridge field and open-licensed code glyph artwork."""
import json, math, os, tarfile
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

root=Path(__file__).resolve().parent.parent
font_dir=root/'public/fonts';font_dir.mkdir(exist_ok=True)
archive=Path(os.environ['TEMP'])/'fontsource-ibm-plex-mono-5.3.2.tgz'
with tarfile.open(archive) as package:
    (font_dir/'ibm-plex-mono-latin-400.woff2').write_bytes(package.extractfile('package/files/ibm-plex-mono-latin-400-normal.woff2').read())
    (font_dir/'IBM-Plex-Mono-LICENSE.txt').write_bytes(package.extractfile('package/LICENSE').read())
font=TTFont(font_dir/'ibm-plex-mono-latin-400.woff2');glyphs=font.getGlyphSet();cmap=font.getBestCmap();units=font['head'].unitsPerEm
letters=''.join(chr(i) for i in range(32,127));result={}
for char in letters:
    glyph=glyphs[cmap[ord(char)]];pen=SVGPathPen(glyphs);glyph.draw(TransformPen(pen,(1/units,0,0,-1/units,0,0)))
    result[char]={'d':pen.getCommands(),'advance':glyph.width/units}
(root/'src/components/about/code-glyphs.json').write_text(json.dumps(result,separators=(',',':')))

# An unoriented core/delta line field, integrated in both directions. Ridge separation is
# enforced spatially; these are not scaled copies of circles or ellipses.
def inside(x,y):
    centre=300+19*math.sin((y-60)/500*math.pi)-.035*(y-300)
    width=209*(max(0,1-((y-304)/270)**2)**.38)
    return 42<y<566 and abs(x-centre)<width*(1+.025*math.sin(y*.025))
def direction(x,y):
    angle=math.pi/2+.5*math.atan2(y-236,x-312)-.5*math.atan2(y-443,x-220)+.065*math.sin(y*.017+x*.006)
    return math.cos(angle),math.sin(angle)
grid={};spacing=8.7;cell=12
def neighbours(x,y):
    ix,iy=int(x//cell),int(y//cell)
    for a in range(ix-1,ix+2):
        for b in range(iy-1,iy+2):
            yield from grid.get((a,b),[])
def near(x,y):return any((x-a)**2+(y-b)**2<spacing**2 for a,b in neighbours(x,y))
def trace(x,y,sign):
    points=[(x,y)];dx,dy=direction(x,y);dx*=sign;dy*=sign
    for _ in range(1100):
        vx,vy=direction(x+dx,y+dy)
        if vx*dx+vy*dy<0:vx=-vx;vy=-vy
        nx,ny=x+vx*2.2,y+vy*2.2
        if not inside(nx,ny) or near(nx,ny):break
        if len(points)>26 and any((nx-a)**2+(ny-b)**2<6 for a,b in points[:-24:6]):break
        points.append((nx,ny));x,y,dx,dy=nx,ny,vx,vy
    return points
seeds=[(x,y) for y in range(70,550,11) for x in range(110,510,11)]
seeds.sort(key=lambda p:((p[0]-310)**2+(p[1]-245)**2))
ridges=[]
for x,y in seeds:
    if not inside(x,y) or near(x,y):continue
    points=trace(x,y,-1)[:0:-1]+trace(x,y,1)
    if len(points)<15:continue
    # Deterministic natural endings/interruptions, never unrelated vertices joined.
    segments=[points]
    if len(ridges)%9==4 and len(points)>95:
        split=len(points)//2;segments=[points[:split-4],points[split+4:]]
    for segment in segments:
        if len(segment)<12:continue
        ridges.append(segment[::2]+[segment[-1]])
    for a,b in points:grid.setdefault((int(a//cell),int(b//cell)),[]).append((a,b))

def svg_path(points):
    d=f'M{points[0][0]:.2f} {points[0][1]:.2f}'
    for i in range(len(points)-1):
        a=points[max(0,i-1)];b=points[i];c=points[i+1];e=points[min(len(points)-1,i+2)]
        d+=f'C{b[0]+(c[0]-a[0])/6:.2f} {b[1]+(c[1]-a[1])/6:.2f} {c[0]-(e[0]-b[0])/6:.2f} {c[1]-(e[1]-b[1])/6:.2f} {c[0]:.2f} {c[1]:.2f}'
    return d
paths=[{'id':f'ridge-{i}','d':svg_path(p)} for i,p in enumerate(ridges)]
# Authored branches join an existing ridge tangent and peel into the neighbouring field.
for i in [7,18,31,45]:
    if i>=len(ridges):continue
    p=ridges[i];j=len(p)//2;a=p[j];b=p[min(j+3,len(p)-1)]
    if inside(a[0]+16,a[1]+32):paths.append({'id':f'bifurcation-{i}','d':f'M{a[0]:.2f} {a[1]:.2f}C{b[0]:.2f} {b[1]:.2f} {a[0]+20:.2f} {a[1]+12:.2f} {a[0]+16:.2f} {a[1]+32:.2f}'})
(root/'src/components/about/fingerprint-paths.json').write_text(json.dumps(paths,separators=(',',':')))
asset_dir=root/'public/images/about';asset_dir.mkdir(exist_ok=True)
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><title>Synthetic creative fingerprint</title><g fill="none" stroke="#FFB912" stroke-width="2.1" stroke-linecap="round">'+''.join(f'<path id="{p["id"]}" d="{p["d"]}"/>' for p in paths)+'</g></svg>'
(asset_dir/'creative-fingerprint.svg').write_text(svg)
print(f'{len(paths)} independent synthetic ridges; {len(result)} monospaced glyphs')
