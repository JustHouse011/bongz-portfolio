import {readFile,writeFile} from 'node:fs/promises';
const dir='artifacts/phase83',t=JSON.parse(await readFile(`${dir}/coordinate-tables.json`));
for(const r of t.after.rows){if(Math.abs(r.error)>r.framebufferPixel||!r.visible)throw Error('Position/visibility acceptance failed');}
for(const name of ['reference','portrait','cube']){const rows=t.after.rows.filter(r=>r.name===name);for(let i=1;i<rows.length;i++){const expected=rows[i].expectedY-rows[i-1].expectedY;if(Math.abs(rows[i].displacement-expected)>2*rows[i].framebufferPixel)throw Error('Step mapping failed');if(i<7&&rows[i].displacement>=0||i>=7&&rows[i].displacement<=0)throw Error('Direction failed')}}
await writeFile(`${dir}/quantitative-acceptance.json`,JSON.stringify({passed:true,samples:39,model:'screenY=documentAnchorY-scroll, measured from original programming composition',tolerance:'one vertical framebuffer pixel for absolute position; two for a difference of two samples',forwardDisplacement:-810,reverseDisplacement:810,allSamplesVisible:true,allStepDisplacementsMatch:true,summary:t.after.summary},null,2));
const table=(phase)=>`| Geometry | Direction | Scroll | Section progress | Expected Y | Projected Y | Visible | Delta Y |\n|---|---|---:|---:|---:|---:|---|---:|\n`+t[phase].rows.map(r=>`| ${r.name} | ${r.direction} | ${r.scroll.toFixed(2)} | ${r.sectionProgress.toFixed(4)} | ${r.expectedY.toFixed(2)} | ${r.actualY.toFixed(2)} | ${r.visible} | ${r.displacement?.toFixed(2)??'—'} |`).join('\n');
const report=`# Phase 8.3 — Scroll transform correction

Presented for owner visual review. Phase 8.2 was rejected; its evidence and recovery archive remain intact. Review http://127.0.0.1:5173/artifacts/phase83/index.html and http://127.0.0.1:5173/about?scrollDebug=1.

## Confirmed cause

The original programming/pencil composition moves exactly one CSS pixel upwards for every pixel of downward scroll. Runtime measurements before correction confirmed this slope of −1. The cube did not follow that model: createAboutScene.ts previously clamped its artTop between a sticky viewport top (17vh desktop, 70px mobile) and its section bottom. Its uCentre was recomputed from that clamp every tick. The Phase 8.2 parent offsets and extra damping were applied on top of the same sticky base, so they could not remove its plateau. At scroll 4463 → 4598 → 4733, successive 135px scroll steps moved the cube only 39.23px and 27.89px upwards. Maximum deviation from the original mapping was 168.03px.

The golden face was already travelling; it was not literally stationary. Phase 8.2 added independent lag and lifecycle offsets to its document mapping. Measured travel was −864.87px over 810px scroll, with up to 34.25px mapping error. The correction removes these extra modifiers. No camera, Lenis failure, duplicate ticker or late transform overwrite was found.

## Original positioning mechanism and complete pipeline

1. src/providers/SmoothScrollProvider.tsx: Lenis runs from the existing GSAP ticker, updates native scroll, and invokes ScrollTrigger.update on scroll. Reduced motion uses native instant scrolling.
2. src/components/about/AboutScrollController.ts, createAboutScroll: measure caches getBoundingClientRect().top + scrollY document anchors. ScrollTrigger onUpdate assigns state.scroll=scrollY; resize/font refresh remeasure the anchors.
3. src/components/about/createAboutScene.ts, tick: original pencil.update receives documentScreenY(state.pencil.y,state.scroll), exactly the original state.pencil.y-state.scroll expression. Its composition origin is the canonical (300,300) point in a 600-unit frame.
4. src/components/about/CreativePencil.ts, update/project: uFrame stores left/top/width÷600. Shader computes screen=uFrame.xy+p*uFrame.z, then world=(screen.x−W/2,H/2−screen.y,0), then projectionMatrix*modelViewMatrix. Thus projectedY=anchorY−scroll. Pointer bend is local geometry deformation and does not define composition translation.
5. The opening photo uses the same document conversion through photo.position. The legacy 17+ years/morph lines interpolate measured section anchors before subtracting raw scroll. Their rate-22 damping controls interpolation of shape/stage, not a second spatial-scroll signal. Closing signature and authentic monogram retain their existing closing-anchor conversion. Their source paths, visibility and geometry are unchanged.

The corrected face and cube reuse this mapping through src/components/about/spatialMotion.ts: documentScreenY and placeDocumentAnchor. Their outer spatial group owns (anchorX−W/2,H/2−(anchorY−scroll),0). The shader uCentre is local zero, assigned once. Transition children remain identity. Existing geometry construction, cube stage/yaw/pitch/idle, pointer effects, dissolution and opacity keep their original uniforms. There is one renderer and the original ticker. Transform writes finish before renderer.render; diagnostics capture after it, so matrixWorld values are the ones actually rendered.

The cube's figure is released from sticky positioning into its existing flow slot at initialization, before measuring. The column, height, typography, ordering and artwork dimensions remain intact. Its caption and compact SVG now move with that slot. Disposal/context loss restores inline position/top/transform. No section spacing or creative redesign was introduced. Golden Thread geometry/choreography is preserved; its attachment coordinates follow the actual corrected parent centres.

## Measurement method

1440×900 CSS viewport; 960×600 video encoding for both runs. Thirteen controlled samples per composition: 90%,75%,60%,45%,30%,15%,0% viewport Y, then reverse to90%. This samples equivalent viewport travel, while recording actual section progress separately. Each controlled seek settles650ms. Each focused continuous forward/reverse traversal takes4.5seconds per direction; complete page tours take22seconds forward and18seconds reverse. Recording chapters have measured timestamps in each measurements.json.

Metrics project stable composition origins with mesh.matrixWorld and Vector3.project(camera), including all parents. They are not just animation target variables. The primary metric isolates translation from internal rotation/dissolution; it is not a changing visible-pixel centroid. A geometry-buffer centreline point is also replayed through current morph/rotation/size and projected independently; normal stroke thickness is omitted. Before recordings call that extra field vertex; after calls it centrelinePoint. World/local positions, parent matrices, camera matrices, section rectangles, visibility and alpha remain in raw JSON. Absolute tolerance is one vertical framebuffer pixel expressed in CSS units, and delta tolerance is two such pixels; these derive from rendering resolution. Expected slope derives from the measured original, not an arbitrary movement threshold.

After correction each composition moves exactly −810px for810px forward scroll and +810px in reverse, in continuous135px sample steps. Maximum numerical error is less than0.000001px. All39 sampled composition origins had visible geometry and nonzero opacity, including the top-edge sample. Paired intermediate images show entry, centre travel and partial spatial exit with ink still present. Internal rotation is deliberately excluded from the primary translation metric.

## Before measurements

${table('before')}

## After measurements

${table('after')}

Raw records: artifacts/phase83/{before,after}/measurements.json. Tables: coordinate-tables.json and each coordinates.csv. Acceptance: quantitative-acceptance.json. Same-frame anchors are used to avoid font-refresh/DOM-cache timing differences.

## Diagnostic mode

Development-only /about?scrollDebug=1 shows native controller scroll, active section, projected original/face/cube Y, anchor Y and parent translation. Centre markers are enabled by default; append &markers=0 to hide. The mobile diagnostic identifies the WebGL projection as inactive and additionally reports actual SVG getScreenCTM projection. Production excludes diagnostic code and UI, even with the query parameter. Normal development visits perform no diagnostic projection capture.

## Preserved scope and practical limitations

All public assets, approved facial paths/likeness, cube geometry, four principles, typography/styles, content, closing monogram, shaders, homepage, Expertise and transition implementation are byte-preserved against the saved baseline. Runtime edits are the scene positioning, shared mapping helper and new development diagnostics; tests and evidence tooling changed separately. source-verification.json records archive hashes and checks.

At narrow widths the existing compact SVG remains the active illustration. It now travels naturally in its document slot; because that slot follows the long single-column principles, all four internal stages need not be onscreen while their respective text is being read. This correction intentionally removes pinning; it does not redesign that mobile ordering. Reduced-motion/static and context-loss fallbacks retain their existing behavior. Software-rendered Chromium is the available profiling environment; physical GPU FPS, real-device thermal behavior and owner visual approval remain unverified.

## Validation and recovery

See validation.json and linked logs for exact final results; performance.json contains six unrecorded five-second scenarios and raw frame/long-task intervals. No physical-device 60FPS claim is made. Before and after videos decoded successfully (118.96s and120.64s); both include original, face, cube, forward/reverse and complete tours. Marker images were visually inspected at entry, middle and top-edge exit.

Pre-correction checkpoint: checkpoints/about-me-pre-phase83.zip (pre-checkpoint.json checksum). Final source/asset/configuration/test/report archive: checkpoints/about-me-phase83-review.zip (checkpoint.json checksum). Large videos stay beside this report in artifacts/phase83/before and after. Previous recovery archives are preserved. No commit, push or deployment performed.
`;
await writeFile('docs/phase83-scroll-transform-correction.md',report);
let html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phase 8.3 — Scroll Transform Correction</title><style>body{background:#080808;color:#eee;max-width:1500px;margin:auto;padding:30px;font:16px/1.6 Arial}a{color:#ffb912}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:24px}video,img{width:100%;background:#000}figure{margin:0}button{padding:8px;margin:4px;background:#181818;color:#ffb912;border:1px solid #555}section{margin:40px 0}table{border-collapse:collapse}td,th{padding:7px;border:1px solid #444}h1{font-size:clamp(2rem,5vw,4rem);line-height:1.1}</style><h1>Scroll transform correction</h1><p>Phase 8.2 rejected. Corrected compositions now travel −810px for810px scroll, matching the original programming animation. Presented for owner visual review.</p><p><a href="/about">About Me</a> · <a href="/about?scrollDebug=1">Diagnostic mode</a> · <a href="/docs/phase83-scroll-transform-correction.md">Technical report and full coordinate tables</a> · <a href="coordinate-tables.json">Raw table JSON</a> · <a href="validation.json">Validation</a> · <a href="performance.json">Performance</a> · <a href="source-verification.json">Preservation audit</a> · <a href="checkpoint.json">Archive checksum</a></p><div class="pair">`;
for(const phase of ['before','after']){const m=JSON.parse(await readFile(`${dir}/${phase}/measurements.json`));html+=`<figure><h2>${phase==='before'?'Before — rejected Phase 8.2':'After — corrected Phase 8.3'}</h2><video id="${phase}" controls preload="metadata" src="${phase}/scroll-review.webm"></video>${m.chapters.map(c=>`<button onclick="document.getElementById('${phase}').currentTime=${c.start}">${c.name}</button>`).join('')}<p><a href="${phase}/coordinates.csv">Coordinates CSV</a> · <a href="${phase}/measurements.json">Matrices and chapter timestamps</a></p></figure>`}html+='</div><p>Same1440×900 browser viewport; videos encoded960×600. Each focused traversal4.5s per direction. Original geometry artwork preserved. Review top-edge frames to distinguish spatial exit from internal dissolution.</p>';
for(const [name,files]of Object.entries({reference:['reference-0.9-1.png','reference-0.45-4.png','reference-0-7.png'],portrait:['portrait-0.9-14.png','portrait-0.45-17.png','portrait-0-20.png'],cube:['cube-0.9-27.png','cube-0.45-30.png','cube-0-33.png']})){html+=`<section><h2>${name} — entry, middle, top-edge exit</h2>`;for(const file of files)html+=`<div class="pair">${['before','after'].map(p=>`<figure><a href="${p}/${file}"><img loading="lazy" src="${p}/${file}" alt="${p} ${name} projected marker"></a><figcaption>${p}</figcaption></figure>`).join('')}</div>`;html+='</section>'}html+='</html>';await writeFile(`${dir}/index.html`,html);
console.log('Quantitative acceptance passed; report and review page written');
