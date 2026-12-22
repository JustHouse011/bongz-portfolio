"""Phase 9.0.2: generate additional responsive WebP variants from the existing originals.
Originals are opened read-only and never overwritten. Lanczos resampling in premultiplied
space for RGBA (eNL keeps its alpha). All sources are sRGB, so no ICC is embedded (matches
the existing sharp-generated variants, which are untagged sRGB)."""
import json, os, hashlib
from PIL import Image
D = 'public/images/hero'
jobs = [
  ('eNL Mutual Bank.png', 'enl-mutual-bank', [768, 1280, 1920, 2560, 3200, 4000, 5000], 90, True),
  ('Bongz-hero-4000.webp', 'Bongz-hero', [3200], 88, False),
  ('eZitransact.png', 'ezitransact', [3200], 90, False),
  ('crm.png', 'crm', [3200], 90, False),
  ('Apricity.png', 'apricity', [3200], 90, False),
]
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
report = []
for src, stem, widths, q, alpha in jobs:
    path = os.path.join(D, src); before = sha(path)
    im = Image.open(path); im.load()
    base = im.convert('RGBa') if alpha else im.convert('RGB')
    for w in widths:
        out = os.path.join(D, f'{stem}-{w}.webp')
        if os.path.exists(out): raise SystemExit(f'refusing to overwrite {out}')
        h = round(im.height * w / im.width)
        r = base.resize((w, h), Image.LANCZOS) if w != im.width else base
        if alpha: r = r.convert('RGBA')
        kw = dict(quality=q, method=6)
        if alpha: kw.update(alpha_quality=100, exact=True)
        r.save(out, 'WEBP', **kw)
        report.append({'source': src, 'output': out, 'width': w, 'height': h, 'bytes': os.path.getsize(out), 'mode': r.mode})
    assert sha(path) == before, 'original changed'
json.dump(report, open('artifacts/phase902/texture-variants.json', 'w'), indent=1)
print(json.dumps(report))
