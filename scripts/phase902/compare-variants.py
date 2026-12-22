"""Perceptual comparison of new WebP variants against their originals, at the variant's own size
and at the actual rendered home-canvas width (2880 device px at 1920x1080, 1.5x DPR).
Metrics: PSNR (dB) on RGB, global SSIM (luma, 8x8 window mean), max alpha error."""
import json, numpy as np
from PIL import Image
def ssim(a, b):
    a = a.astype(np.float64); b = b.astype(np.float64); k = 8
    h, w = a.shape[0]//k*k, a.shape[1]//k*k
    A = a[:h,:w].reshape(h//k,k,w//k,k); B = b[:h,:w].reshape(h//k,k,w//k,k)
    ma, mb = A.mean((1,3)), B.mean((1,3)); va, vb = A.var((1,3)), B.var((1,3))
    cov = ((A-ma[:,None,:,None])*(B-mb[:,None,:,None])).mean((1,3))
    c1, c2 = (0.01*255)**2, (0.03*255)**2
    return float((((2*ma*mb+c1)*(2*cov+c2))/((ma**2+mb**2+c1)*(va+vb+c2))).mean())
def luma(x): return x[...,0]*.299+x[...,1]*.587+x[...,2]*.114
def psnr(a, b):
    m = np.mean((a.astype(np.float64)-b.astype(np.float64))**2); return 99.0 if m == 0 else float(10*np.log10(255**2/m))
rows = []
for v in json.load(open('artifacts/phase902/texture-variants.json')):
    src = Image.open('public/images/hero/'+v['source']); src.load()
    rgba = v['mode'] == 'RGBA'
    ref_mode = 'RGBa' if rgba else 'RGB'
    var = Image.open(v['output']); var.load()
    out = {'variant': v['output'].split('/')[-1], 'size': [v['width'], v['height']], 'kB': round(v['bytes']/1024)}
    for label, width in [('own', v['width']), ('rendered2880', min(2880, v['width']))]:
        h = round(src.height*width/src.width)
        ref = np.asarray(src.convert(ref_mode).resize((width, h), Image.LANCZOS).convert('RGBA' if rgba else 'RGB'))
        got = np.asarray(var.convert('RGBa' if rgba else 'RGB').resize((width, h), Image.LANCZOS).convert('RGBA' if rgba else 'RGB')) if width != v['width'] else np.asarray(var.convert('RGBA' if rgba else 'RGB'))
        out[label] = {'psnr': round(psnr(ref[...,:3], got[...,:3]), 2), 'ssim': round(ssim(luma(ref), luma(got)), 5)}
        if rgba: out[label]['maxAlphaError'] = int(np.abs(ref[...,3].astype(int)-got[...,3].astype(int)).max())
    rows.append(out); print(json.dumps(out), flush=True)
json.dump(rows, open('artifacts/phase902/variant-quality.json', 'w'), indent=1)
