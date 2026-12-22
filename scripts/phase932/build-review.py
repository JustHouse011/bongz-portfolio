"""Phase 9.3.2 owner review page: artifacts/phase932/index.html (run from the project root after build-recordings.py)."""
import json, re, os, shutil, html
L = 'artifacts/phase932/loading'
B = json.load(open(f'{L}/before-final/report.json'))['scenarios']
A = json.load(open(f'{L}/after/report.json'))['scenarios']
style = re.search(r'<style>.*?</style>', open('artifacts/phase93/index.html').read(), re.S).group(0)
os.makedirs('artifacts/phase932/review/stills', exist_ok=True)
shutil.copyfile(f'{L}/_fallback-final-sheet.jpg', 'artifacts/phase932/review/stills/fallback-comparison.jpg')
shutil.copyfile(f'{L}/_slow-sheet.jpg', 'artifacts/phase932/review/stills/slow-network-before-after.jpg')
e2e = open('artifacts/phase932/validation/e2e.log', encoding='utf-8', errors='replace').read()
passed = re.search(r'(\d+) passed', e2e); failed = re.search(r'(\d+) failed', e2e)
corner = lambda v: len(v.get('backdropCornerFrames') or []) if v.get('portraitBox') else '—'
NAMES = {'about-refresh': 'About Me: refresh (the owner\'s recording)', 'about-direct-load': 'About Me: first load', 'navigate-to-about': 'Home → About Me',
         'about-mobile': 'About Me: mobile 390×844', 'about-reduced-motion': 'About Me: reduced motion', 'about-webgl-fallback': 'About Me: no WebGL',
         'about-slow-network': 'About Me: slow network (1.6 Mbps)', 'first-visit-empty-cache': 'Homepage: first visit, empty cache',
         'normal-refresh': 'Homepage: refresh', 'hard-refresh': 'Homepage: hard refresh', 'return-to-home': 'About Me → Home',
         'slow-network-first-visit': 'Homepage: slow network', 'mobile': 'Homepage: mobile', 'reduced-motion': 'Homepage: reduced motion', 'webgl-fallback': 'Homepage: no WebGL'}
rows = ''.join(f'<tr><td>{NAMES.get(k,k)}</td><td>{corner(B[k])}</td><td><b>{corner(A[k])}</b></td><td>{B[k]["longestFrame"]:.0f} ms</td><td>{A[k]["longestFrame"]:.0f} ms</td><td>{B[k]["framesOver100"]}</td><td>{A[k]["framesOver100"]}</td></tr>' for k in A)
vids = ''.join(f'<figure><video src="review/recordings/{k}.mp4" controls muted playsinline preload="metadata"></video><figcaption>{NAMES[k]} · before left, after right</figcaption></figure>'
               for k in ['about-refresh', 'about-direct-load', 'navigate-to-about', 'about-mobile', 'about-reduced-motion', 'about-webgl-fallback', 'about-slow-network', 'first-visit-empty-cache', 'normal-refresh', 'return-to-home'] if os.path.exists(f'artifacts/phase932/review/recordings/{k}.mp4'))
stills = ''
for sc, title in (('about-direct-load', 'Desktop, WebGL'), ('about-mobile', 'Mobile, WebGL'), ('about-webgl-fallback', 'No WebGL (matted fallback)')):
    fs = sorted(f for f in os.listdir('artifacts/phase932/review/stills') if f.startswith(sc + '-reveal-'))
    if fs:
        stills += f'<h3>{title}</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px">' + ''.join(
            f'<figure><img src="review/stills/{f}" alt="{title} {f[-10:-4]}" loading="lazy" style="width:100%;display:block"><figcaption>+{int(f[-10:-6])} ms</figcaption></figure>' for f in fs) + '</div>'
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phase 9.3.2 — Owner review</title>
{style}</head><body><main>
<h1>Phase 9.3.2 <span>Portrait loading &amp; image reveal</span></h1>
<p class="sub">15 December 2026 · nothing committed, pushed or deployed · Phase 10 not started · the public CV exposure remains a mandatory pre-deployment blocker</p>
<div class="kpis">
<div class="kpi"><b>0 frames</b><span>Grey studio backdrop on About Me after the fix, in every scenario (it showed in up to 319 frames before)</span></div>
<div class="kpi"><b>{passed.group(1) if passed else "?"} passed{(", " + failed.group(1) + " failed") if failed else ""}</b><span>Full browser suite; type check, ESLint, 90 unit tests and the build all pass</span></div>
<div class="kpi"><b>1.2 s</b><span>Bottom-up portrait reveal (power4.out), started on the first prepared frame, with no added delay</span></div>
<div class="kpi"><b>0.17 %</b><span>No-WebGL halo: open-page pixels darkened around the subject (7.6 % with the first matte)</span></div>
</div>
<h2>What caused the grey</h2>
<p>The finished About Me portrait is matted in WebGL. While WebGL prepared, the page showed the raw photograph with its grey studio backdrop, then removed it in a single frame. The raw file is now never shown while loading. The prepared portrait rises from the page with the approved bottom-up reveal, and the no-WebGL fallback uses a matte derived with the shader's own formula. The photograph is unchanged. Full report: <code>docs/phase932-portrait-loading.md</code>.</p>
<h2>Before and after recordings</h2><p class="sub">Assembled from every captured frame on its own timestamp (Chromium, 1440×900 unless stated).</p><div class="vids">{vids}</div>
<h2>The reveal, frame by frame (after)</h2>{stills}
<h2>WebGL and no-WebGL consistency</h2><figure><img src="review/stills/fallback-comparison.jpg" alt="Portrait: before without WebGL, first shape matte, final without WebGL, final with WebGL" style="width:100%;display:block"><figcaption>Left to right: before, no WebGL (backdrop rectangle) · first shape matte (halo, floor shadow) · final, no WebGL · final, WebGL (with the approved gold line art)</figcaption></figure>
<h2>Accepted limitation: slow network</h2><figure><img src="review/stills/slow-network-before-after.jpg" alt="Slow network before and after" style="width:100%;display:block"><figcaption>1.6 Mbps. Top: before, a grey rectangle loads progressively. Bottom: after, clean page colour until the matted portrait at about 15.7 s, the same moment WebGL was ready before. Accepted by the owner; a matted progressive fallback may be considered later.</figcaption></figure>
<h2>Measurements per scenario</h2><table><tr><th>Scenario</th><th>Backdrop frames before</th><th>After</th><th>Longest frame before</th><th>After</th><th>Frames &gt;100 ms before</th><th>After</th></tr>{rows}</table>
<p class="sub">Backdrop frames: the portrait's backdrop corners measure darker than the page (below 222). Home → About Me counts dark homepage frames before the click in both builds. Long frames are main-thread gaps during loading in a headless, screencast-instrumented browser. Before and after are within normal run-to-run variation, and none fall inside the reveal.</p>
</main></body></html>'''
open('artifacts/phase932/index.html', 'w', encoding='utf-8').write(page)
print('review page', len(page))
