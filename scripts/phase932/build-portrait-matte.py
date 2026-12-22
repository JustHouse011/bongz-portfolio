"""Phase 9.3.2: derive the About portrait's static-fallback matte from the photograph, with the same formula as
portraitMaterial in src/components/about/AboutShaders.ts (subject regions x luminance key, protected face).
The photograph itself is not modified; the output is an alpha mask used only when WebGL is unavailable.
Usage (project root): python3 scripts/phase932/build-portrait-matte.py"""
import numpy as np
from PIL import Image
src = Image.open('public/images/hero/Bongz.png').convert('RGB')
W, H = src.size
rgb = np.asarray(src, dtype=np.float32) / 255
lin = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)  # the texture is sampled as sRGB -> linear
grey = lin @ np.array([.2126, .7152, .0722], dtype=np.float32)
u = (np.arange(W, dtype=np.float32) + .5) / W
v = 1 - (np.arange(H, dtype=np.float32) + .5) / H
U, V = np.meshgrid(u, v)
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ellipse(c, r):
    return 1 - ss(.92, 1.08, np.hypot((U - c[0]) / r[0], (V - c[1]) / r[1]))
def capsule(a, b, r):
    ax, ay = a; dx, dy = b[0] - a[0], b[1] - a[1]
    t = np.clip(((U - ax) * dx + (V - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    return 1 - ss(r * .8, r * 1.1, np.hypot(U - ax - dx * t, V - ay - dy * t))
head = ellipse((.47, .77), (.163, .145))
suit = np.maximum.reduce([ellipse((.55, .48), (.27, .235)), capsule((.34, .63), (.315, .36), .06), capsule((.73, .58), (.67, .27), .07),
                          capsule((.48, .32), (.35, .19), .075), capsule((.61, .30), (.56, .08), .065)])
hands = np.maximum(ellipse((.345, .335), (.045, .035)), ellipse((.66, .245), (.046, .04)))
face = ellipse((.47, .755), (.142, .118))
fg = np.maximum(np.maximum(face, head * (1 - ss(.25, .48, grey))), np.maximum(hands * (1 - ss(.35, .60, grey)), suit * (1 - ss(.26, .46, grey))))
alpha = (np.clip(fg, 0, 1) * 255 + .5).astype(np.uint8)
out = Image.fromarray(np.dstack([np.full_like(alpha, 255), alpha]), 'LA')
out.save('public/images/about/bongz-portrait-matte.png', optimize=True)
print('matte', W, H, 'opaque share %.3f' % (alpha > 127).mean())
