import json,pathlib,hashlib,zipfile,re,statistics
D=pathlib.Path('artifacts/phase90');read=lambda p:json.loads((D/p).read_text())
a,b=read('before/measurements.json'),read('after/measurements.json');quick=read('unrecorded-comparison.json');resources=read('resource-cleanup.json');geometry=read('geometry-comparison.json');smoke=read('smoke-pixel-equivalence.json');preserve=read('preservation.json')
assert not a['errors'] and not b['errors'] and not resources['errors']
assert geometry['before']==geometry['after']
assert all(p['maximumByteError']<=1 for p in smoke['profiles'])
logs={name:(D/name).read_text() for name in ['browser-tests.log','interrupt-tests.log','final-transition-tests.log','unit.log','lint.log','typecheck.log','build.log']}
assert '89 passed' in logs['browser-tests.log'] and '3 passed' in logs['interrupt-tests.log'] and '6 passed' in logs['final-transition-tests.log'] and '70 passed' in logs['unit.log']
rows=[]
for old,new in zip(a['segments'],b['segments']):
 for version,s in [('before',old),('after',new)]:rows.append(f"| {s['name']} | {version} | {s['average']:.1f} | {s['p95']:.1f} | {s['p99']:.1f} | {s['max']:.1f} | {len(s['tasks'])} | {len(s['loafs'])} | {s['estimatedMissed60HzFrames']} |")
table='| Scenario | Version | Mean ms | p95 | p99 | Max | Tasks >50ms | LoAFs | Estimated missed60Hz intervals |\n|---|---|---:|---:|---:|---:|---:|---:|---:|\n'+'\n'.join(rows)
qrows=[]
for r in quick['runs']:
 s,n=r['scroll'],r['navigation'];qrows.append(f"| {r['i']+1} | {r['variant']} | {s['response']:.1f} | {s['p95']:.1f} | {s['max']:.1f} | {n['duration']:.1f} | {n['p95']:.1f} | {n['max']:.1f} |")
qtable='| Trial | Version | Scroll response ms | Scroll p95 | Scroll max | Navigation duration ms | Nav p95 | Nav max |\n|---|---|---:|---:|---:|---:|---:|---:|\n'+'\n'.join(qrows)
layout='| Scenario | Max layout before → after,ms | Rectangle reads before → after |\n|---|---:|---:|\n'+'\n'.join(f"| {o['name']} | {o['traceSummary']['Layout']['maxMs']:.2f} → {n['traceSummary']['Layout']['maxMs']:.2f} | {o['rectReads']} → {n['rectReads']} |" for o,n in zip(a['segments'],b['segments']))
navrows=[]
for phase,data in [('before',a),('after',b)]:
 for s in data['segments'][5:]:
  starts=[e['at'] for e in s['events'] if e['kind']=='transition-start'];ends=[e['at'] for e in s['events'] if e['kind']=='transition-end'];navrows.append({'phase':phase,'scenario':s['name'],'intentToUnlocked':ends[-1]-starts[0] if starts and ends else None})
comparison={'recorded':{'before':a['segments'],'after':b['segments']},'unrecorded':quick,'routeDurations':navrows,'environment':{'browser':quick['browser'],'gpu':b['segments'][0]['gpu'],'viewport':[1440,900],'video':[960,600],'hardware60FPS':'unverified'},'status':'Presented for owner visual review; software-rendering residuals documented'}
(D/'comparison.json').write_text(json.dumps(comparison,indent=2))
validation={'typescript':'passed','eslint':'passed','productionBuild':'passed; existing chunk-size advisory','unitTests':70,'unitFiles':20,'distinctBrowserChecks':93,'finalTransitionRerun':6,'broadChecks':89,'interruptionChecks':3,'geometryExact':geometry,'smoke':smoke,'preservation':preserve,'physicalGPU':'unverified','noCommitPushDeploy':True};(D/'validation.json').write_text(json.dumps(validation,indent=2))
mem='| Cycle | Route | Heap after GC,MiB | Canvases | Buffers | Textures | Programs |\n|---|---|---:|---:|---:|---:|---:|\n'+'\n'.join(f"| {r['cycle']+1} | {r['path']} | {next(m['value'] for m in r['metrics'] if m['name']=='JSHeapUsedSize')/1048576:.2f} | {r['resources']['canvases']} | {r['resources']['buffers']} | {r['resources']['textures']} | {r['resources']['programs']} |" for r in resources['visits'])
report=f'''# Phase9.0 — Global fluidity and transitions

Ready for owner visual review: http://127.0.0.1:5173/ and http://127.0.0.1:5173/artifacts/phase90/index.html. Creative artwork, layouts, styles, colours and motion configuration are preserved. This report distinguishes measured CPU fixes from software-rendered frame-rate limitations.

## Confirmed causes

The baseline captured eight production scenarios with Chrome tracing, long-task/long-animation-frame observers, native WebGL call timing, image decode timing and projected frame intervals. First scroll contained a62.85ms layout block; it had no first-interaction compile/link or texture-upload calls in the instrumented API set. Source inspection found repeated full ScrollTrigger refreshes from independent section/font/image observers, a per-frame hero rectangle read after transforms were written, and duplicate character-width reservation at font readiness. Later slow intervals often had little JavaScript activity, consistent with rendering/compositing or scheduling limits rather than a scroll-handler computation. This is SwiftShader, so physical GPU saturation is not established.

Home→About included a1407ms synchronous createAboutScene task and a1549.9ms frame gap. A named development factory probe isolated295.9ms of logo triangulation and531.8ms rebuilding programming glyphs. Those timings are in scene-factory-baseline.json. Repeated SVG parsing/resampling and correspondence descriptors added work. Context creation in the three route traces was approximately11–19ms; it did not explain the largest freeze. A global renderer-pool rewrite was therefore not justified.

CreativeEngineTransition also explicitly paused its entire approved GSAP timeline at handoff while awaiting destination images/layout. That froze title/logo tweens by design. Destination readiness previously bounded only fonts/visible-image decoding; it did not await a scene's prepared first frame. Expertise's lazy route could expose Suspense before its scene initialized. Home simultaneously started all image/texture jobs, and a late smoke initialization could start despite an already-active route transition.

## Implementation

- scrollRefresh.ts coalesces owner-scoped font/image/resize notifications into one refresh per frame and cancels orphaned work. The hero uses a cached document top instead of reading its transformed rectangle on every scrub update. Expertise uses the same refresh queue.
- headingMeasurements.ts batches width reservation across headings as write/read/write. The duplicated reservation is removed. Font weight, measured slot widths, typography options and entrance/hover choreography remain unchanged.
- Lenis remains the sole smooth-scroll implementation, with unchanged durations and damping. Its GSAP callback is prioritized before render callbacks, including after visibility restoration. HomeFrameScheduler retains priorities10/20/30 and caches its ordered subscribers instead of allocating/sorting every frame. Existing hidden/paused guards and delta resets remain in place.
- Path sampling yields between small CPU batches, with identical points and group pivots. Immutable sampled stages and correspondence descriptors are cached. About's logo is triangulated shape-by-shape and merged into byte-identical attributes/indices. Unique programming glyphs are prepared once; per-route geometry is cloned and assembled across task boundaries. GPU resources retain their existing disposal lifecycle. Caches contain bounded CPU data for actual device/sample profiles, not a pool of live route renderers.
- Route intent selectively prepares the selected module, critical SVGs, About portrait and writing glyphs. Menu focus/hover supports this preparation. It does not indiscriminately preload every route. Home image work is serialized, with the hero prepared first. No image source/resolution was downgraded.
- Shader preparation uses the existing renderer's compileAsync and a prepared first frame. No additional application renderer/canvas/render loop was introduced. The persistent gold context remains reused. A late smoke controller respects the active transition and stays suspended while covered.
- The exit/code/wire/gold/title/logo choreography continues on its GSAP timeline. Only the entrance is gated on destination readiness through a separate GSAP timeline on the same ticker. There is no full-motion handoff pause. Normal phase labels, durations, easing, branding and gold shader are retained. History interruption invalidates stale callbacks and kills both timelines. Completion drops timeline references and restores scrolling. Reduced motion retains its short approved transition.
- Readiness observes actual WebGL/fallback scene state after warming. The covered handoff restores the destination scroll before mounting; first-frame stage and velocity are reset to that restored position. A separate deep-scroll regression verifies the prepared pose. An8-second failure ceiling selects static fallback rather than leaving scroll locked. Route-chunk and intro-chunk errors have a usable recovery boundary, using existing fallback styling. No extra waiting period was added for appearance. The gold overlay retains its shader and normalized pattern, with a stable700,000-pixel ceiling only when software rendering is positively detected. Hardware pixel ratio remains unchanged. This avoids competing with destination preparation at a needlessly large software framebuffer; it does not change the smoke.

## Smoke and visual preservation

All102 public assets, all styles and creative configuration files are byte-preserved. The lightbulb path definitions and existing About shader strings are unchanged. geometry-comparison.json confirms identical original/optimised programming strokes, travel, filled glyph geometry, logo paths, indices and vertex attributes. A browser test independently confirms identical cooperative/synchronous sampled paths and pivots.

Smoke intensity, layering, face protection, portrait framing, text safety, pointer response, resolution profiles, adaptation limits and noise octave counts are unchanged. The production smoke shader is byte-preserved. A candidate that skipped mathematically zero contributions was tested and rejected because synchronized render/readback timing showed no consistent throughput gain (about20.28ms original versus20.33ms candidate at320×200). The original shader was restored. Candidate evidence remains in smoke-candidate-evaluation.json. Fixed-uniform render-target comparisons cover normal, partial-reveal, diagnostic and invisible cases: {smoke['profiles']}. At most one8-bit quantization step is accepted by the comparison; raw results are retained. This is bounded numerical evidence, not a claim about every possible uniform value.

## Recorded production comparison

Browser:{quick['browser']}. Renderer:{b['segments'][0]['gpu']}. Viewport1440×900, encoded960×600. Both recorded runs use the same native wheel amounts, waits, menu interactions and route order. The initial-load scenario is a fresh returning-visitor load; separate cold-intro recordings/traces cover a fresh first visit. Mobile pairs use390×844 and the same native touch gestures and two route cycles. Mobile evidence uses development servers for both versions; production is the primary desktop comparison.

Tracing and video encoding add overhead. The following numbers are actual observer intervals, not physical GPU frame timings or video playback FPS. Estimated missed60Hz intervals are derived from requestAnimationFrame gaps against16.7ms and must not be interpreted as measured OS dropped-frame counts.

{table}

### Layout and measurement work

{layout}

Complete per-event traces remain in before/after/*.trace.json and can be opened in Chrome's trace viewer. Native GL API timings and async decode durations are in measurements.json. Async decode duration is not equivalent to main-thread blocking. Route start/end timestamps in comparison.json measure intent-to-unlocked handover time, including exit/preparation/entrance, rather than pretending to isolate network-only preparation.

## Unrecorded comparison

Two trials per version, interleaved before/after/after/before in fresh contexts, with no video, tracing, tests or build running alongside them. Initial settle6500ms; same native400px wheel and real Home→About menu navigation. Response is the native wheel timestamp to first scroll event. This small sample exposes variation and does not establish a universal frame-rate guarantee.

{qtable}

Earlier optimisation iterations had mixed GPU-heavy percentiles despite reduced first-scroll layout work. Their measurements are preserved in iteration1 and iteration2; the remaining logo/glyph blocks were then isolated and addressed. Final tables report the final implementation. Improvements should be assessed by scenario and by the unrecorded runs, not by selecting only a favourable average.

## Lifecycle and memory

Production was visited through Home,About,Expertise for three cycles. This separate unrecorded probe performs explicit GC before each heap sample; GC is absent from the visual recordings. Instrumentation counts live native buffers/textures/programs and accounts for explicit context loss. Counts are allocation observations, not VRAM bytes. Warm-cycle resource counts do not grow; bounded decoded-image/path/glyph caches can retain CPU memory intentionally. DOM and listener metrics are also retained in resource-cleanup.json.

{mem}

React high-frequency animation state remains in mutable scene/controller references. React Router handles the same routes. R3F remains confined to the approved introduction and development experiments; Home/About/Expertise retain their native Three.js engines. Cursor and pointer callbacks remain coalesced. No new continuous animation loop, renderer or post-processing pass was introduced. Route abort/dispose and visibility restoration are covered by the regressions.

## Validation, evidence and limitations

TypeScript,ESLint,production build,all70 unit tests across20 files,and93 distinct relevant browser checks passed. The six transition checks were repeated after the final controller refinement. Browser coverage includes first-frame readiness,repeated navigation,failed SVG and JavaScript assets,interrupted history navigation,visibility lifecycle,mobile,touch,keyboard,resizing,reduced motion,WebGL fallback,smoke/face protection,typography,homepage,About,Expertise,lightbulb and the existing cinematic transitions. The existing large-chunk build advisory remains. This is the relevant browser selection,not a claim that every repository browser test ran.

Before/after desktop, mobile and cold-intro recordings are linked in the review page. They cover initial/idle scrolling,continuous forward/reverse input,all three route directions,repeated visits and mobile gestures. Production and development are both checked. Six recordings are metadata-checked and decoded at a later frame in media-verification.json.

Hardware-accelerated60FPS remains unverified. SwiftShader rendering/compositing,texture upload and browser scheduling still produce residual frame spikes; the tables intentionally expose them. There is no claim that every frame now meets16.7ms or that all physical devices are stutter-free. Owner review on the target hardware remains necessary. No approved visual quality was removed to manufacture a frame-rate improvement.

## Recovery

Pre-optimisation checkpoint:checkpoints/phase90-pre-optimisation.zip. Its size,SHA256 and readability are in preservation.json. Final recoverable source/asset/configuration/test/report archive:checkpoints/phase90-review.zip; checksum in checkpoint.json. Historical fixture files needed by the homepage tests are included in the final archive. Large recordings and traces remain in artifacts/phase90 outside that source archive. Previous checkpoints are preserved. No commit,push or deployment was performed.
'''
pathlib.Path('docs/phase90-fluidity-performance.md').write_text(report)
links='<p><a href="/">Open homepage</a> · <a href="/docs/phase90-fluidity-performance.md">Technical report</a> · <a href="comparison.json">Full measurements</a> · <a href="validation.json">Validation</a> · <a href="geometry-comparison.json">Geometry preservation</a> · <a href="smoke-pixel-equivalence.json">Smoke pixel comparison</a> · <a href="resource-cleanup.json">Resource lifecycle</a> · <a href="checkpoint.json">Recovery checksum</a></p>'
html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phase9.0 — Fluidity Review</title><style>body{background:#080808;color:#eee;max-width:1500px;margin:auto;padding:30px;font:16px/1.6 Arial}a{color:#ffb912}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,430px),1fr));gap:25px}video,img{width:100%;background:#000}figure{margin:0}section{margin:40px 0}.mobile video{max-height:800px}h1{font-size:clamp(2rem,5vw,4rem);line-height:1.1}</style><h1>Global fluidity & transitions</h1><p>Existing creative direction preserved. Ready for owner visual review. Software-rendering residuals remain documented; hardware60FPS is unverified.</p>'+links
for name,title in [('desktop','Production: initial/idle scroll, reversals and three route directions'),('mobile','Mobile: native gestures and repeated navigation'),('cold-intro','First visit: approved introduction and first scroll')]:
 html+=f'<section><h2>{title}</h2><div class="pair {name}">'
 for phase in ['before','after']:html+=f'<figure><h3>{phase}</h3><video controls preload="metadata" src="{phase}/{name}.webm"></video><p><a href="{phase}/{"measurements" if name=="desktop" else "mobile" if name=="mobile" else "cold-intro"}.json">Raw data</a></p></figure>'
 html+='</div></section>'
html+='<h2>Homepage composition</h2><div class="pair">'+''.join(f'<figure><img loading="lazy" src="{p}/home.png" alt="{p} homepage"><figcaption>{p}</figcaption></figure>' for p in ['before','after'])+'</div><p>All102 public assets and all creative styles/configuration are preserved. Recorded performance includes tracing/encoding overhead; read the unrecorded comparison alongside it.</p></html>'
(D/'index.html').write_text(html)
print('Report and review page written')
