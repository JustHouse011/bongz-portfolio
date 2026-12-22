"""Compare Phase 9.0.2 before/after captures: PSNR, SSIM (8x8 luma blocks), mean abs error and share of pixels
differing by > 2 and > 8 levels; writes side-by-side sheets (before | after | 8x amplified difference)."""
import json, os, numpy as np
from PIL import Image
B, A, O = 'artifacts/phase902/visual/before', 'artifacts/phase902/visual/after', 'artifacts/phase902/visual/compare'
os.makedirs(O, exist_ok=True)
def ssim(a, b, k=8):
    h, w = a.shape[0]//k*k, a.shape[1]//k*k; A_ = a[:h,:w].reshape(h//k,k,w//k,k); B_ = b[:h,:w].reshape(h//k,k,w//k,k)
    ma, mb = A_.mean((1,3)), B_.mean((1,3)); va, vb = A_.var((1,3)), B_.var((1,3)); cov = ((A_-ma[:,None,:,None])*(B_-mb[:,None,:,None])).mean((1,3))
    c1, c2 = 6.5025, 58.5225; return float((((2*ma*mb+c1)*(2*cov+c2))/((ma**2+mb**2+c1)*(va+vb+c2))).mean())
rows = []
for f in sorted(os.listdir(A)):
    if not f.endswith('.png') or not os.path.exists(os.path.join(B, f)): continue
    a = np.asarray(Image.open(os.path.join(B, f)).convert('RGB'), dtype=np.float64); b = np.asarray(Image.open(os.path.join(A, f)).convert('RGB'), dtype=np.float64)
    if a.shape != b.shape: rows.append({'shot': f, 'error': 'size mismatch'}); continue
    d = np.abs(a-b); mse = (d**2).mean(); la, lb = a@[.299,.587,.114], b@[.299,.587,.114]
    rows.append({'shot': f[:-4], 'psnr': round(99.0 if mse == 0 else float(10*np.log10(255**2/mse)), 2), 'ssim': round(ssim(la, lb), 5), 'meanAbs': round(float(d.mean()), 3),
                 'pctOver2': round(float((d.max(2) > 2).mean()*100), 3), 'pctOver8': round(float((d.max(2) > 8).mean()*100), 3)})
    w = 640; h = round(a.shape[0]*w/a.shape[1]); sheet = Image.new('RGB', (w*3+20, h), 'black')
    for i, img in enumerate([a, b, np.clip(d*8, 0, 255)]): sheet.paste(Image.fromarray(img.astype(np.uint8)).resize((w, h), Image.LANCZOS), (i*(w+10), 0))
    sheet.save(os.path.join(O, f), optimize=False)
json.dump(rows, open('artifacts/phase902/visual/comparison.json', 'w'), indent=1)
for r in rows: print(json.dumps(r))
