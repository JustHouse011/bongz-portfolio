"""Phase 9.3.2: assemble the before/after loading recordings and review stills from the screencast frames.
Each recording plays BEFORE (left) and AFTER (right) side by side, on the frames' own timestamps.
Usage (project root): python3 scripts/phase932/build-recordings.py"""
import json, os, subprocess
import cv2
ROOT = 'artifacts/phase932/loading'
OUT = 'artifacts/phase932/review'
SCENARIOS = ['about-refresh', 'about-direct-load', 'navigate-to-about', 'about-mobile', 'about-reduced-motion',
             'about-webgl-fallback', 'about-slow-network', 'first-visit-empty-cache', 'normal-refresh', 'return-to-home']
os.makedirs(f'{OUT}/recordings', exist_ok=True); os.makedirs(f'{OUT}/stills', exist_ok=True)
reports = {lab: json.load(open(f'{ROOT}/{lab}/report.json'))['scenarios'] for lab in ('before-final', 'after')}
def concat(lab, sc):
    frames = sorted(reports[lab][sc]['frames'], key=lambda f: f['ms'])
    path = f'/tmp/{lab}-{sc}.txt'
    with open(path, 'w') as f:
        for a, b in zip(frames, frames[1:] + [None]):
            d = max(1 / 60, ((b['ms'] if b else a['ms'] + 500) - a['ms']) / 1000)
            img = os.path.abspath('%s/%s/%s/f%04d.jpg' % (ROOT, lab, sc, a['n']))
            f.write("file '%s'\nduration %.4f\n" % (img, d))
        f.write("file '%s'\n" % os.path.abspath('%s/%s/%s/f%04d.jpg' % (ROOT, lab, sc, frames[-1]['n'])))
    return path
import sys
for sc in ([] if '--stills' in sys.argv else SCENARIOS):
    h = 640 if 'mobile' in sc else 450
    b, a = concat('before-final', sc), concat('after', sc)
    label = lambda t: f"drawtext=text='{t}':x=12:y=10:fontsize=18:fontcolor=red:box=1:boxcolor=white@0.7"
    graph = (f"[0]fps=30,scale=-2:{h},{label('BEFORE')}[l];[1]fps=30,scale=-2:{h},{label('AFTER')}[r];"
             f"[l][r]hstack=inputs=2,pad=ceil(iw/2)*2:ceil(ih/2)*2")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', b, '-f', 'concat', '-safe', '0', '-i', a,
                    '-filter_complex', graph, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
                    '-movflags', '+faststart', f'{OUT}/recordings/{sc}.mp4'], check=True)
    print('recording', sc)
# Reveal stills: AFTER about-direct-load, from WebGL readiness through the 1.2 s reveal.
for sc in ('about-direct-load', 'about-mobile', 'about-webgl-fallback', 'about-reduced-motion'):
    v = reports['after'][sc]
    frames = sorted(v['frames'], key=lambda f: f['ms'])
    corner = [f for f in frames if f.get('corner') is not None]
    # First frame in which the portrait area changes from open page colour (the reveal begins), then samples across it.
    base, baseline = None, None
    for f in frames:
        im = cv2.imread('%s/after/%s/f%04d.jpg' % (ROOT, sc, f['n']), cv2.IMREAD_GRAYSCALE)
        if im is None: continue
        H, W = im.shape; box = v['portraitBox']
        crop = im[int(box['y'] * H):int((box['y'] + box['h']) * H), int(box['x'] * W):int((box['x'] + box['w']) * W)]
        # Baseline: the first frame with the page fully uncovered (route curtain gone). The reveal starts when the
        # portrait area darkens clearly beyond that baseline (headline or caption pixels may share the box on phones).
        dark = (crop < 60).mean() if crop.size else 0
        if baseline is None:
            if 225 < f['mean'] < 250:
                baseline = dark
            continue
        if dark > baseline + .01:
            base = f['ms']
            break
    if base is None: continue
    for t in (0, 150, 300, 600, 900, 1300, 2500):
        f = min(frames, key=lambda x: abs(x['ms'] - base - t))
        img = cv2.imread('%s/after/%s/f%04d.jpg' % (ROOT, sc, f['n']))
        cv2.imwrite('%s/stills/%s-reveal-%04dms.jpg' % (OUT, sc, t), img)
    print('stills', sc, 'reveal starts at', base)
