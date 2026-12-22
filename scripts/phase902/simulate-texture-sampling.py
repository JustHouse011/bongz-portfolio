"""Simulate what the home shader samples on a 2880x1620 canvas (1920x1080 at 1.5x): bilinear (LINEAR, no
mipmaps) cover sampling from the OLD full-size texture vs the NEW canvas-sized texture, both compared with
an ideal Lanczos resample of the original straight to the canvas grid."""
import json, numpy as np
from PIL import Image
W, H = 2880, 1620
def bilinear(img, w, h):
    a = np.asarray(img, dtype=np.float64); ih, iw = a.shape[:2]
    scale = max(w/iw, h/ih); sw, sh = iw*scale, ih*scale; ox, oy = (w-sw)/2, (h-sh)/2
    xs = ((np.arange(w)+.5-ox)/scale-.5).clip(0, iw-1); ys = ((np.arange(h)+.5-oy)/scale-.5).clip(0, ih-1)
    x0 = np.floor(xs).astype(int); y0 = np.floor(ys).astype(int); x1 = np.minimum(x0+1, iw-1); y1 = np.minimum(y0+1, ih-1)
    fx = (xs-x0)[None, :, None]; fy = (ys-y0)[:, None, None]
    top = a[y0][:, x0]*(1-fx)+a[y0][:, x1]*fx; bot = a[y1][:, x0]*(1-fx)+a[y1][:, x1]*fx
    return top*(1-fy)+bot*fy
def ideal(img, w, h):
    iw, ih = img.size; scale = max(w/iw, h/ih); r = img.resize((round(iw*scale), round(ih*scale)), Image.LANCZOS)
    l, t = (r.width-w)//2, (r.height-h)//2; return np.asarray(r.crop((l, t, l+w, t+h)), dtype=np.float64)
def psnr(a, b): m = np.mean((a-b)**2); return round(float(10*np.log10(255**2/m)), 2)
out = []
for name, path, tw, th in [('hero', 'public/images/hero/Bongz-hero-4000.webp', 2909, 1637), ('eNL', 'public/images/hero/enl-mutual-bank-5000.webp', 3273, 1637)]:
    src = Image.open(path).convert('RGB'); ref = ideal(src, W, H)
    old = bilinear(src, W, H); new = bilinear(src.resize((tw, th), Image.LANCZOS), W, H)
    out.append({'image': name, 'canvas': [W, H], 'oldTexture': list(src.size), 'newTexture': [tw, th],
                'oldVsIdeal_psnr': psnr(old, ref), 'newVsIdeal_psnr': psnr(new, ref), 'oldVsNew_psnr': psnr(old, new),
                'oldVsNew_maxError': int(np.abs(old-new).max())})
    print(json.dumps(out[-1]), flush=True)
json.dump(out, open('artifacts/phase902/texture-sampling-simulation.json', 'w'), indent=1)
