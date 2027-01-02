# Bongani Nombamba - Personal Portfolio

A cinematic React and TypeScript portfolio for Bongani Nombamba, Digital Solutions Architect and Creative Technologist.

## Current project control

The authoritative development branch is `codex/phase142-enl-editorial`. Current decisions supersede the historical implementation notes below:

- [Project status, approvals and verified checkpoints](docs/project-status.md)
- [Roadmap and fixed launch deadline](docs/roadmap.md)
- [Launch checklist and limitations](docs/launch-checklist.md)
- [Phase 14.3 integration and closure record](docs/phase143/completion.md)

Phase 14.3 is closed following approved integration, validation and remote checkpoint verification.

The launch sprint runs **1–7 January 2027**, with a fixed deadline of **Thursday, 7 January 2027**. The Pink Plug is Phase 15 in the initial launch scope; ApricityZen HRM is deferred until after launch. Phase 15 requires a new explicit owner instruction and has not begun.

## Technology

- React 19 and TypeScript
- Vite 7
- React Router
- Three.js and React Three Fiber
- GSAP with ScrollTrigger
- Lenis smooth scrolling
- Swiper
- Lucide React
- Local Inter Variable font
- Vitest and Playwright

## Homepage

The homepage contains five fullscreen sections:

1. **Personal hero** - portrait, smoke, interactive typography and professional positioning
2. **eNL Mutual Bank** - featured digital banking project, with a case study at `/work/enl-mutual-bank`
3. **eZiTransact** - featured merchant payments/POS project, with a case study at `/work/ezitransact`
4. **Qalo & eNL CRM** - featured CRM/UX project, currently Coming Soon
5. **Apricity HR** - featured HR/UX project, currently Coming Soon

Project content is typed and configured in `src/config/featuredProjects.ts`. Reusable project rendering lives in `src/components/projects/`. The shared fullscreen parallax controller is `src/hooks/useFullscreenParallax.ts`.

The CRM case study is implemented for local review but remains disabled in the default production build. The existing Apricity placeholder is deferred from the initial launch scope. This documentation update does not change either publication gate or the approved homepage.

## Routes

- `/` — cinematic homepage and five fullscreen sections
- `/about` — cinematic About Me editorial experience
- `/expertise` — continuous Three.js Creative DNA journey

The About route uses one coordinated Three.js animation engine, reversible GSAP/ScrollTrigger motion, the shared Lenis clock, route-specific cleanup and responsive original-portrait textures.

Route changes use the application-level Creative Engine transition: code panels, SVG wireframes, gold energy and the Bongz monogram resolve into the destination page. The transition is mounted once, supports browser history, reduced motion and WebGL fallback, and pauses existing atmosphere or smoke effects while active.

## Development

```powershell
npm install
npm run dev
```

The default local URL is `http://127.0.0.1:5173/`. Vite advances to another port only if 5173 is occupied.

## Validation

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

Playwright starts or reuses Vite through `playwright.config.ts`. The base URL can be overridden with `PLAYWRIGHT_BASE_URL`.

## Testing coverage

Unit tests cover configuration, intro behavior, typography, parallax, atmosphere and featured project configuration.

Playwright suites cover:

- The Three.js intro, skip behavior and WebGL fallback
- Atmospheric smoke movement, pause/resume, mask alignment and resource disposal
- Interactive typography and mobile/reduced-motion behavior
- Fullscreen navigation and keyboard focus
- Forward/reverse section parallax
- Circular scroll indicators
- eNL Mutual Bank and eZiTransact layouts and case study links
- Desktop, tablet, mobile and no-JavaScript rendering

## Animation and performance

The intro and atmospheric smoke use independent WebGL lifecycles and resource cleanup. Shared scroll motion uses Lenis and GSAP ScrollTrigger. Pointer effects are disabled for touch/coarse pointers and reduced motion.

Responsive hero and project images are stored in `public/images/hero`. Development-only smoke diagnostics are available at `/?smokeDebug=1`; normal browsing restores cinematic behavior.

## Maintenance rules

- Reuse existing components and typed configuration.
- Preserve supplied imagery, branding, typography and cinematic motion.
- Do not create separate animation systems for future fullscreen projects.
- Do not implement case-study pages or invent project outcomes until requested.
- Keep unavailable navigation destinations in Coming Soon state.
- Do not commit, push or deploy unless explicitly requested.

## Phase 5.1 — Creative DNA reconstruction

This phase supersedes the original Phase 5 animation architecture. The approved written brief governs the reconstruction. The baseline recording showed sparse transitions, indexed path correspondence, faint uniform strokes and disconnected illustration/text timing. The central curved journey line, its geometry, decorative markers and scroll logic have been removed entirely.

The seven scenes now contain a detailed anatomical creative brain with pen/pencil, graphic typography and Bézier construction, desktop/mobile product interfaces, a working animated TypeScript editor, a dependency architecture, parametric waves and the original SVG logo. Illustrations occupy approximately half the desktop viewport. HTML content uses white Inter Black headings, supporting white/grey text, black backgrounds and the original SVG gold #FFB912. Home, About and the existing Creative Engine transitions remain integrated.

### Geometry and interaction

- ExpertisePaths defines separate, semantically named vector strokes, role/group metadata and a four-level line hierarchy. Every independent SVG subpath is arc-length resampled to an exact common sample count; closed paths include their actual closing edge.
- ExpertiseMorphEngine matches semantic identity first, then compatible role, open/closed topology, centroid, length and line tier. Open direction and closed-loop phase are aligned. Unrelated details retract/draw on independent tracks while structural correspondences continuously interpolate. Forward and reverse scrolling use the same reversible interpolation.
- One persistent Three.js mesh owns reusable buffers. Hardware uses screen-space wide strokes; software rendering uses a batched native-line tier. Stroke reveals mask fragments at their real positions, preventing stray connections from individually clipped vertices. No geometry is rebuilt in the animation loop.
- Brain folds breathe while tools move independently; construction circles rotate. Graphic Bézier curves respond through their actual control-point basis. Product cards expand and separate locally. Editor tabs/file rows select genuine React/TypeScript source with syntax, character typing and caret movement. Architecture hover highlights a node and its related dependencies. Technology waves respond to pointer proximity, velocity, scrolling and click/touch impulses.
- Pointer movement uses an exact critically damped spring. Idle movement continues without scrolling. Matte flow markers follow actual neural/API/dependency paths. No bloom, sparkle, metallic, emissive or post-processing effects are used.

### Layout and lifecycle

useExpertiseScroll measures actual section centres and figure bounds on refresh, resize and font readiness. Those anchors drive both reversible geometry progress and independent text reveals/parallax. Placement and editor DOM writes are cached; there are no per-frame layout reads or React state updates. Desktop spacing is tighter and mobile sections use natural content height.

The scene pauses beneath navigation, page transitions and hidden tabs. Reduced motion renders on state/layout changes. Touch does not capture native scrolling. WebGL/context/shader failure displays the vector fallback. Route disposal releases animation frames, listeners, materials, buffers and context. No new dependencies were needed.

### Verification and review artifacts

Unit coverage includes semantic correspondence, direction/phase alignment, exact sample counts and SVG closing edges, persistent buffers, spring frame independence, exact original gold and valid TypeScript source. Browser coverage exercises all seven states, forward/reverse intermediate frames, idle pixel motion, local interactions, responsive/touch/reduced-motion behavior, bounds regression, fallback, disposal and Home/About/Creative Engine navigation.

- Final states: expertise51-state-0.png through expertise51-state-6.png.
- Intermediate reverse morphs: expertise51-mid-0.png through expertise51-mid-5.png.
- Interactive dependency and wave captures: expertise51-dependency-hover.png and expertise51-wave-interaction.png.
- Forward/reverse recording: expertise51-forward-reverse.webm; generated by scripts/record-expertise51.mjs.
- Performance report: expertise51-performance.json; generated by scripts/measure-expertise51.mjs with desktop/mobile hero, editor and wave samples. FPS uses browser wall time; CPU submission is distinct from GPU execution. SwiftShader measurements do not establish hardware-accelerated 60 FPS or physical-phone performance.

The baseline expertise-journey.webm is a valid recording retained for comparison. Previous notes reporting a recording timeout referred to the old helper's browser-close timeout, not a missing video. The existing large JavaScript chunk warning remains.

Preview: http://127.0.0.1:5173/expertise. No commit, push or deployment was performed.

## Phase 6.1 — About Me: The Mind Behind the Machine

The existing editorial hierarchy, monochrome photograph, light-grey hero, black chapters, white application logos, supplied content and closing statement are preserved. Gold is the canonical SVG colour **#FFB912**. The old silk/particle atmosphere has been replaced with matte mathematical lines; there are no glow, bloom or metallic materials.

### Animation ownership and files

- AboutAnimationEngine.tsx lazily starts one persistent renderer, coordinates menu/Creative Engine suspension and aborts/disposes on navigation.
- createAboutScene.ts owns the orthographic scene, responsive texture selection, shared shader uniforms, cached placement, connection buffers, prewarming, adaptive resolution and the single GSAP ticker callback. It reuses the existing Lenis/ScrollTrigger clock and ExpertiseMorphEngine without changing the Expertise renderer.
- AboutScrollController.ts caches actual section centres, portrait/counter bounds and technology-tile rectangles on resize, refresh and font readiness. aboutMotion.ts contains reversible stage interpolation, aspect-preserving portrait fitting and conceptual workflow relationships.
- AboutPointerController.ts shares pointer position, velocity, direction, critically damped recovery and a bounded four-event ripple collection. Hover, focus and touch selection expose the same meaningful tool relationships.
- AboutGeometry.ts constructs segmented silhouette paths, a Bézier thought network, independent architectural ring segments, 17 experience markers, genuine Inter outlines and a symbolic fingerprint. Original SVG contours and ShapeGeometry form the faithful finale; sampled construction strokes fade as the authentic fill settles, while separate registration corners retain subtle interaction. Compatible semantic strokes interpolate with arc-length resampling and direction/phase alignment; unrelated paths overlap retraction and construction.
- AboutShaders.ts separates scroll structure, idle motion and local pointer effects. Its portrait shader protects a broad facial region on a subdivided UV plane, displacing suit/background pixels more strongly while avoiding expensive per-pixel deformation. Inactive ripples and inactive heading fields do not create unnecessary work. Dedicated line, portrait and procedural-fabric shaders share time, mouse, scroll velocity, resolution and bounded ripples. Technology links use a single batched shader with progressive strokes and matte travelling markers.
- inter-outlines.json is derived from the supplied public/fonts/inter-variable-latin.woff2 at weight 900. scripts/extract-about-inter.py regenerates it using FontTools/Brotli as optional development tooling; no runtime npm dependency was added.
- AboutPage.tsx preserves semantic content and adds the decorative fingerprint plus real accessible tool-selection buttons. AboutMarquee.tsx keeps accessible HTML; its movement now belongs to the shared engine. about-animation.css layers the art around readable content and supplies reduced-motion/fallback behavior. about.css uses the canonical gold and removes the former glowing hover effects.
- Header.tsx narrows About's light-background detection to the header region, preserving menu contrast after the hero leaves it. Home/Expertise behavior is unchanged.

### Environments and verification

The original photo reconstructs through local displacement and protected-face ripples. Silhouette paths hand over to the organic neural network, then the radial time sculpture. Genuine Inter outlines accompany the continuously flowing HTML marquee. Nested fingerprint ridges lead into the technology composition and authentic SVG finale. One evolving fabric spans the dark chapters. No central journey line or canvas per chapter is introduced.

The technology layer derives every connection from actual grid centres, including after mobile/tablet reflow. Individual connections bend locally while retaining their endpoints, and outgoing selections retract through a second bounded shader state. Dense handovers are masked behind the actual grid bounds to preserve the official logos. Links illustrate conceptual workflows, rather than claimed software dependencies. Icons retain their official white resting presentation. All content, photograph, SVG logo and a static fingerprint remain available when WebGL fails; reduced motion renders settled states without continuous GPU redraws.

Validation artifacts are about61-1440-state-0.png through state-5.png, corresponding 390px mobile captures, ecosystem interaction captures and five intermediate reverse frames per viewport. about61-performance.json records actual wall-clock FPS, CPU submission, JS heap and long tasks. about61-forward-reverse.webm records both directions with pointer movement and keyboard tool selection. Review and profiling are reproducible with node scripts/review-about61.mjs. These headless measurements must identify their renderer and do not establish hardware 60 FPS or physical-phone performance.

Unit tests cover measured progress/reversal, image fitting, conceptual relationships, exact gold and connection endpoints. Browser tests cover all stages, one canvas, menu pausing, pointer/ripple recovery, responsive connections, keyboard/touch selection, reduced motion, context loss and disposal, alongside the existing Home/About/Expertise navigation checks.

Preview: http://127.0.0.1:5173/about. The server remains running. No commit, push or deployment is part of this phase.

Final verification included the full 53-test E2E suite and 31 unit tests, then focused About reruns after visual fixes. TypeScript, lint and the production build passed. Browser inspection caught and corrected a stale counter callback (the counter now reaches 17+ while stationary), tool-grid occlusion, and sampled contours doubling the settled SVG logo. The existing large app-chunk warning remains.

### Final measured results

All samples below use headless Chromium / ANGLE SwiftShader software rendering, rather than a physical GPU or phone. Each steady window lasts approximately 2.2 seconds. CPU submission measures the About callback, not total browser/GPU/compositing time.

| Environment | Desktop 1440×1000 FPS | Mobile 390×844 DPR 3 FPS |
|---|---:|---:|
| Portrait | 19.19 | 48.19 |
| Neural network | 30.65 | 49.06 |
| Experience rings | 24.9 | 43.66 |
| Kinetic type | 27.22 | 57.16 |
| Fingerprint | 31.16 | 53.15 |
| SVG finale | 27.94 | 46.77 |
| Tool relationships | 21.7 | 50.27 |

1440px: callback CPU 0.297–1.491 ms/frame; JS heap 27.6–29.4 MB; 45 long tasks across the measured windows; up to 5 uploaded geometries, 1 texture and 3 draw calls.

390px: callback CPU 0.327–0.698 ms/frame; JS heap 33.1–33.1 MB; 1 long tasks across the measured windows; up to 5 uploaded geometries, 1 texture and 4 draw calls.

Desktop long tasks are concentrated in the photographic hero. Software-rendering performance remains below the 60 FPS target; hardware-accelerated 60 FPS and physical-phone performance are unverified. Adaptive resolution and native software lines trade some sharpness for stability. JS heap samples are observational and do not establish absence of leaks; disposal and repeated navigation are separately tested. The original SVG fill uses both faces after its coordinate flip; retracted paths are culled as whole strokes, preventing residual endpoint dashes. The final text reveal now reaches full opacity at the actual end of the page.

The final standalone recording is 960×666, captured from a 1440×1000 viewport, and contains forward/reverse native scrolling, pointer movement during scrolling and keyboard relationship selection. Final screenshots include the corrected 17+, readable tool grid, faithful original SVG and fully revealed closing statement. No runtime page errors were recorded.

Additional checks: src/components/about/aboutMotion.test.ts and tests/about-animation.spec.ts. scripts/verify-about61-finale.mjs refreshes final SVG and active tool profiles; scripts/record-about61.mjs records without repeating profiling.

## Phase 6.2 — targeted About refinements

This phase supersedes the neural-network and nested-ring fingerprint descriptions above. Only the portrait, philosophy illustration and fingerprint were reconstructed. Existing copy, Home, Expertise, transitions, experience rings, marquee, tools, fabric and canonical SVG finale remain in place.

The portrait was already rendering through WebGL: its fallback picture had zero opacity and pointer/time uniforms were advancing. The missing visible response came from viewport-normalised displacement, very small coefficients, an oversized face guard and an exit driven largely by fading. Local photograph coordinates now drive fluid velocity/proximity displacement, a tighter protected-face region, click ripples and idle motion. Eighteen independent photographic mesh strips physically separate and reconstruct in either scroll direction. Subject-aware matte support replaces the rectangular edge fade. The original photograph is unchanged.

The neural illustration is removed. CreativePencil batches a flat gold technical pencil, real IBM Plex Mono glyph contours and completed glyph fills into the existing renderer. Arc-length stroke schedules determine both ink and nib position from scroll progress. Pen lifts, curved travel and line returns are deterministic in reverse; idle inclination pivots around the nib. IBM Plex Mono is licensed locally and restricted to code; other typography remains Inter. The mobile figure occupies a local layout row, and incoming main illustration paths are temporarily masked behind the writing and its support paragraph.

The synthetic fingerprint has 73 independent cubic ridge paths, generated from an asymmetric core/delta orientation field with natural endings, interruptions and four explicit bifurcations. It uses no biometric source. Arc-length samples retain independent ridges during progressive drawing, proximity deformation and click ripples; a brief entry scan settles into the full recognisable structure below the tools. Vector fallbacks use the same authored artwork.

All additions reuse one renderer, existing GSAP/Lenis timing and pointer lifecycle, with reduced-motion/static fallbacks and explicit GPU disposal. No runtime package dependency was added.

Changed files: AboutPage.tsx, about-animation.css; components/about/{AboutGeometry,AboutShaders,AboutScrollController,createAboutScene}. New components and data: portraitGeometry.ts, CreativePencil.ts, CreativePencilFigure.tsx, creativeWriting.ts, CreativeFingerprint.ts, code-glyphs.json, fingerprint-paths.json; public/fonts/ibm-plex-mono-latin-400.woff2 and IBM-Plex-Mono-LICENSE.txt; public/images/about/creative-fingerprint.svg. Reproduction scripts: scripts/build-about62-assets.py, scripts/audit-about62.mjs, scripts/review-about62.mjs. Added checks: creativeWriting.test.ts and tests/about-refinement.spec.ts.

Validation: TypeScript, ESLint, 36 unit tests, the full 56-test Playwright suite and production build passed. After the local mobile occlusion fix, TypeScript, ESLint, all six focused About browser tests and production build passed again. The existing large-chunk build warning remains.

Actual browser captures cover portrait rest/mouse/ripple, three intermediate physical deconstructions and reverse reconstruction; intermediate glyph strokes, a lifted line return and reverse writing; fingerprint rest/progressive/mouse/ripple at desktop and mobile widths. The refreshed mobile completed-writing capture confirms the incoming bright ring arcs no longer cross the code or paragraph. No runtime page errors were recorded.

| Environment | Desktop 1440×1000 FPS | Mobile viewport 390×844 DPR 3 FPS |
|---|---:|---:|
| Portrait | 17.86 | 49.68 |
| Pencil writing | 21.41 | 33.09 |
| Fingerprint | 32.13 | 37.30 |

These are measured approximately 2.5-second headless Chromium ANGLE SwiftShader software-rendering windows, not physical GPU/phone results. Callback submission averages 0.31–0.88 ms; visible draw calls range from 2 to 6. Software rendering remains below 60 FPS, especially in the photographic hero. Hardware 60 FPS remains unverified. Adaptive resolution/native line rendering trades some sharpness for stability; heap samples alone do not prove absence of leaks.

Evidence: about62-audit.json, about62-performance.json, about62-visual-states.json, about62-recording-report.json, about62-refinements.webm, and about62-1440-* / about62-390-* screenshots. Preview remains http://127.0.0.1:5173/about with the existing server running. No commit, push or deployment was performed. Implementation awaits visual approval.

## Phase 6.3 — professional identity and content

Replaced personal Software Engineering terminology with Frontend Engineering in featured eNL Mutual Bank, Qalo & eNL CRM and Apricity HR categories, the static fallback, cinematic intro, About copy and Expertise configuration. eZiTransact retains its accurate merchant payments/POS/UX/UI category; no Graphic Design project responsibility was invented. The homepage headline and Digital Solutions Architect & Creative Technologist title are preserved. Intro supporting content now recognises Graphic Design alongside UX/UI and Frontend Engineering.

The About biography uses the supplied wording across the existing heading and paragraph. Core Focus now lists Graphic Design, Product Design & UX/UI, Frontend Engineering, Digital Solutions Architecture and Creative Technology. A local overflow-wrap rule accommodates the longer biography without changing typography size/weight. Philosophy, hero and closing statements remain unchanged.

Expertise retains the same five illustration stages and order, with the requested full discipline names, descriptions and relevant capabilities. The third section anchor is now frontend-engineering. Technical software architecture, API/services/database annotations, software-renderer detection, font licence terms and historical phase reports are intentionally preserved. No animation geometry, shader, timing, cursor, image, icon or responsive stylesheet was changed.

PageMetadata centralises route titles, descriptions, Open Graph, Twitter metadata and Person structured data with all five primary disciplines. Static index metadata and structured data provide the same identity before JavaScript executes. No production domain or social-image URL was fabricated.

Modified files: src/App.tsx; src/components/PageMetadata.tsx (new); src/components/intro/CinematicIntro.tsx; src/config/expertise.ts; src/config/featuredProjects.ts; src/pages/AboutPage.tsx; src/pages/ExpertisePage.tsx; index.html; tests/ezitransact.spec.ts (expected category wording); scripts/review-identity63.mjs (new reproducible browser audit); README.md.

Browser audit artifacts: identity63-review.json and identity63-{390,844,768,1440,3840}-*.png. The audit checks all three routes at phone, landscape, tablet, desktop and 4K sizes, metadata, professional terminology, runtime errors and horizontal heading overflow. Actual screenshots were inspected, and desktop biography word overflow was corrected. Existing port 5173 server remains running; no commit, push or deployment.

Phase 6.3 final validation: TypeScript and ESLint passed again after the word-wrap change; all 36 unit tests passed. The full browser suite passed 55/56, with one portrait asset-load timeout during concurrent capture. That test passed on its isolated rerun (6.2 seconds). Production build passed with the existing large-chunk warning. The final responsive audit passed all 15 route/viewport combinations without runtime errors or horizontal heading overflow.


## Phase 7 — Beyond the Screen

The homepage keeps its five existing fullscreen sections, project order, approved photographs, content, case-study availability, navigation, typography hierarchy and natural Lenis scrolling. About and Expertise source/animations are unchanged in this phase.

### Renderer and interaction ownership

HomeAnimationEngine lazily creates one persistent Three.js renderer after the cinematic intro begins releasing the homepage. createHomeScene owns all five surfaces, reusable foreground polygon meshes, source-aligned blueprint textures, architectural segment buffers and decorative Inter Black contours. It reads the actual image/section/character bounds produced by the existing parallax and typography systems; it does not introduce a competing scroll timeline or another Lenis instance. Only visible sections are drawn, using scissor rectangles through the single renderer.

HomePointerController tracks damped position, direction, velocity, proximity, bounded click/touch ripples and a temporary expanded reveal. Touch movement cancels a tap reveal without preventing native scrolling. The existing custom cursor gains circular architectural context states without case-study labels or new route availability.

All new animation uses the existing GSAP clock. The original atmospheric smoke renderer remains separate, but now uses that same clock rather than another RAF loop. A numeric HomeSignals bridge supplies velocity, scroll turbulence and beam proximity; menu, visibility and Creative Engine coverage pause unnecessary rendering. Disposal removes listeners/ticker callbacks, releases textures/materials/geometries and loses the owned context.

### Original imagery, masks and depth

home7-asset-audit.json records source dimensions and SHA-256 hashes for the unchanged 4000px hero, 5000px bank composition, 5460px eZiTransact/Apricity originals and 3800px CRM original. GPU textures use the same browser-selected responsive source URLs. A separate no-srcset image is decoded for GPU upload: direct use of the responsive DOM image produced density-corrected intrinsic dimensions and invalid/incorrect texture storage. This fix preserves actual selected-source pixels, including the 4000px desktop hero.

The dedicated public/images/home-effects directory contains 25 auxiliary assets: five illustrative blueprint SVGs and matching PNGs, five foreground-region masks, five screen/body depth masks and five local background-patch WebPs. Original files are never overwritten. Background patches sample nearby original colours and are only exposed in narrow vacated strips. They are approximate concealed backgrounds, not reconstructed missing interface information.

Foreground polygons sample original pixels directly from a shared texture; no generic mockup, invented dashboard data or recoloured interface is substituted. These are photographed planes with restrained perspective/depth approximations, not genuine reconstructed 3D device models. Source Y-coordinate inversion requires double-sided single-pass foreground materials. This was verified in the browser rather than inferred from passing builds.

### Hero and project behaviours

The personal hero has local photographic displacement, foreground/background depth influence, protected face/glasses proportions, click/touch ripples, subtle idle movement and image-aligned silhouette construction. The embedded photographic beam is warped in place and changes intensity subtly; there is no second independent beam. The original continuously evolving smoke receives pointer/scroll turbulence and beam influence while retaining its subject mask.

The bank composition has six independent foreground groups (website, internet banking monitor, Send Money and three mobiles) above the original purple background: seven visual layers in total. Each has its own source polygon, depth, directional separation, proximity response, inclination and idle phase. Banking connection paths are illustrative relationships, not live transactions.

eZiTransact separates genuine customer/revenue, profit/invoice, invoice-statistics, sales-analytics and recent-invoice regions. Contactless arcs and directional payment paths accompany its blueprint lens. CRM preserves the angled screen through perspective-mapped source polygons and adds structured support/agent/analytics paths. Apricity separates genuine people/payroll, workforce, distribution, recruitment and quick-action regions with an illustrative organisational structure. Laptop floor illumination remains restrained and uses the original photographic environment.

### Blueprint, typography and transition implementation

Dual-texture blueprint lenses follow the damped pointer, feather their edges, expand on press/tap and retract on exit. Construction outlines and selected layout grids are mapped to the actual source image and screen/component regions. SVG titles explicitly identify these as illustrative studies, not authentic original design files. Blueprint blending is applied to the lifted foreground planes as well as the underlying surface.

Source-derived Inter Black contour geometry supplements the accessible HTML headings with local image-tinted refraction/outline movement and bounded scroll-velocity stretch. The existing semantic headings remain the primary typography.

Project handovers use real measured scroll progress, an overlapping photographic shader mask and selected background displacement. Screen/body depth masks preserve coherent interfaces while foreground planes separate and reconstruct. Next-image projection stays registered to the incoming section's real image rectangle. Compatible screen frames use semantic correspondence and equal arc-length samples; unrelated silhouette, payment, enterprise and organisational paths retract/draw instead of being forced into an index-based morph. There is no central connecting curve, snapping or scroll hijack.

### Rendering tiers and limitations

Hardware uses the full texture surface. SwiftShader/software rendering composites local shader effects above the sharp original DOM images and below the existing shade/text layers; the original high-resolution imagery remains available in every settled frame. Resolution and anisotropy are bounded for software rendering, with adaptive quality, cached geometry and visibility-aware work. Hardware 60 FPS and physical-phone performance require measurements on those devices and are not inferred from headless Chromium.

The original images remain the fallback for reduced motion, unavailable WebGL, shader failure and context loss. Failure hides the effects canvas immediately. Responsive source changes swap GPU textures atomically, and old textures are released. Background reconstruction and depth remain conservative approximations because no separated original design/device assets were supplied.

### Files and reproducible evidence

Created: src/config/homeEffects.ts; src/components/home/{HomeAnimationEngine.tsx,createHomeScene.ts,HomePointerController.ts,HomeSignals.ts,HomeShaders.ts,HomeGeometry.ts,HomeArchitectureMaterial.ts,HomeTypography.ts,home-glyphs.json,homeGeometry.test.ts}; src/styles/home-effects.css; tests/home-effects.spec.ts; scripts/build-home7-assets.mjs; scripts/review-home7.mjs; auxiliary image assets described above. Diagnostic scripts audit-home7.mjs, debug-home7.mjs, check-home7-layers.mjs and debug-home7-layers.mjs capture the implementation audit and source-upload investigation.

Modified: src/App.tsx; src/components/motion/CustomCursor.tsx; src/components/effects/createAtmosphere.ts; src/shaders/smoke/smoke.frag.glsl; README.md. No dependency, original logo, original image, About/Expertise animation or project-availability change was required.

Verification artifacts: home7-{1440,390}-*.png, home7-original-comparison.json, home7-visual-states.json, home7-performance.json, home7-forward-reverse.webm and home7-recording-report.json. The reference captures hide only the new effects canvas so the original approved CSS image composition can be compared at identical viewport/image transforms. Measurements report the actual renderer, wall-clock FPS, callback CPU, long tasks, JS heap and GPU resource counts. Heap samples alone do not prove absence of leaks.

## Phase 7.4 — cinematic atmosphere restoration

This targeted refinement preserves Phase 7.3's minimal project chapters, original imagery, responsive content, routes and transition timeline. The pre-change implementation is recoverable from checkpoints/phase74-before-20261211.zip. Original public media was not edited.

The audit found a working smoke clock (267 frames and 16.88 shader seconds during the baseline observation), not a stopped noise animation. The existing smoke canvas was inside the portrait's transformed/isolated ancestry, beneath an opaque fixed homepage canvas. Hiding that canvas revealed the smoke. Its old overscanned image coordinates also differed from the fixed chapter frame. Progressive reduction of the photo canvas resolution softened the portrait without restoring visible atmosphere. Baseline screenshots, recording and measured ancestry are in artifacts/phase74/before-*.

The existing smoke component now sits directly under the hero, fixed above the photo stage and below typography. It still uses one existing renderer, one procedural shader pass with three depth layers (two on mobile), the shared GSAP clock, existing subject mask, pause controls and explicit disposal. Smoke uniforms receive the actual source-photo cover rectangle, a protected text region and the outgoing hero's blend weight. Rear smoke stays outside the portrait; restrained foreground density can pass around the lower silhouette while the face remains protected. Slow layered fBm/domain warping, directional drift and varying density/light create the atmosphere. Gaussian scattering follows the existing photographic backlight; no second beam, particles, global bloom pass or replacement portrait was added.

Settled chapter imagery now uses a sharp browser-native image from the exact existing selected source URL. The Three.js image surface is needed during chapter dissolves or while that native source decodes, instead of repeatedly resampling an unchanged photograph at progressively reduced resolution. Shader samples are affine cover coordinates only: pointer, time, ripples and scroll never warp the portrait or project interfaces. A common framing function applies a uniform 0.25–0.55% hero breathing scale and at most 1.2px horizontal/0.8px vertical pointer movement, clamped to safe overscan. Project framing remains entirely static. The same rectangle drives the smoke mask and beam position. This is safe compositing of a flattened photograph, not a reconstructed 3D portrait.

Hero entrance now uses a 1.05-second opacity emergence, a tightly overlapping masked name reveal with zero reveal tilt, followed by the professional title and interface. The overall intro/loading timeline is unchanged. Existing Inter typography, name/title, proximity interactions and semantic content remain intact. Vignetting is confined to a restrained hero grade. Failure/loading states retain the original DOM images and hide stale effects layers. Ripple timestamp logic, chapter progression, case-study states, About and Expertise content/animations were preserved.

Modified files: src/components/effects/{AtmosphericSmoke.tsx,createAtmosphere.ts}; src/shaders/smoke/smoke.frag.glsl; src/config/{atmosphere.ts,motion.ts,typography.ts}; src/components/hero/FullscreenHero.tsx; src/components/typography/AnimatedHeading.tsx (optional reveal tilt); src/components/home/{HomeSignals.ts,HomeShaders.ts,createHomeScene.ts}; src/styles/{atmosphere.css,home-effects.css}; tests/smoke.spec.ts (checks the visible shared frame instead of the hidden legacy image rail); README.md. Added src/components/home/cinematicFrame.ts and cinematicFrame.test.ts, scripts/audit-home74.mjs and scripts/review-home74.mjs. No dependency or source-image changes were required.

The camera invariant tests cover phone, landscape, desktop and 4K viewports, aspect ratio, image coverage and static project framing. One short-landscape overscan gap was detected and fixed before final verification. The existing server is running at http://127.0.0.1:5173/. No production deployment or Phase 7.5 work is part of this phase.

Final validation: TypeScript, ESLint and the production build passed; all 45 unit tests and all 60 Playwright tests passed. The build retains Vite's existing large-chunk advisory. Browser checks cover forward/reverse scrolling, responsive source selection, smoke pixel evolution and face protection, pause/resume, cleanup, reduced motion, WebGL failure, navigation and typography.

Final independent review captures at 1440×1000 and 390×844 produced no page errors or horizontal overflow. During 16.96 seconds without input, smoke advanced 175 frames and 16.96 shader seconds; 417,741 sampled pixels changed by more than five levels. The recorded software-rendered run measured 10.32 FPS and 0.278 ms average smoke callback CPU time, using a 255×177 adaptive smoke buffer. Callback CPU excludes asynchronous GPU work. The original photograph remains at native browser resolution. These SwiftShader measurements do not establish hardware 60 FPS; physical-device performance remains unverified.

Review evidence: artifacts/phase74/verification.json; after-entrance-idle-mouse-scroll.webm; after-mobile.webm; after-1440-*.png; after-390-*.png; after-idle-15s.png; after-mouse.png. Before captures and the recoverable checkpoint remain available. The local review server stays at http://127.0.0.1:5173/. No commit, push, deployment or Phase 7.5 work was performed.

## Phase 7.5 — The Digital Dimension (development experiment)

Open http://127.0.0.1:5173/cinematic-lab to compare A / Dolly, B / Portal and C / Assembly. This development-only route uses an independent continuous 3D exhibition and leaves the approved homepage operational. It is excluded from production routing and code bundles. The original baseline is recoverable from checkpoints/phase75-before-20261211.zip. See [the implementation and comparison report](docs/phase75-digital-dimension.md) for architecture, assets, validation, performance and recordings. No commit, push or deployment is part of this experiment.

## Phase 7.6 — Cinematic Studio (development prototype)

Review http://127.0.0.1:5173/cinematic-studio for the photographic editorial direction and eNL product reveal. The original /cinematic-lab remains available. The homepage, About and Expertise implementations are preserved. See [the art direction and fidelity report](docs/phase76-cinematic-art-direction.md) for the recovery checkpoint, architecture, quality tiers, comparisons, evidence, performance and validation. The studio and its imported assets are development-only. No homepage integration, commit, push or deployment was performed.

## Phase 7.7 — Approved homepage polish

The original photographic homepage now has stronger contour-protected atmosphere, restrained typography contrast and directly reversible editorial entrances/exits. Settled composition and original public assets are preserved. Software rendering uses predecoded native photo compositing. Review locally at http://127.0.0.1:5173/ and see [the Phase 7.7 report](docs/phase77-homepage-polish.md) and artifacts/phase77/index.html for evidence, performance and validation. Laboratory and studio experiments remain separate and development-only. No commit, push or deployment was performed.


## Homepage v1 — Phase 7.8 design freeze

The approved photographic homepage includes richer protected smoke, a corrected torso compositing artifact, rotating SVG Featured Projects lettering, an About Me link reusing the original View My Work styling, shorter session returns, refined chapter contrast and case-study hover states, and an accessible atmosphere pause control. Review http://127.0.0.1:5173/ and [the final report](docs/phase78-homepage-final.md). Evidence is in artifacts/phase78/index.html. The recoverable freeze archive is checkpoints/homepage-v1-approved.zip; its verified size and SHA-256 are in artifacts/phase78/checkpoint.json. Future case-study/gallery work must preserve the frozen homepage principles and pass its regressions. Physical-GPU and production-domain verification remain outstanding. No commit, push or deployment was performed.


## Phase 8.0 — Living Line Architecture

The owner-approved SVG portrait now builds sunglasses first, dissolves reversibly and shares the existing About renderer with a procedural 27-module architecture illustration. My Approach presents four synchronised principles with desktop, compact mobile and reduced-motion treatments. Review http://127.0.0.1:5173/about and http://127.0.0.1:5173/artifacts/phase80/continuation/index.html. See [the full report](docs/phase80-about-me-living-line-architecture.md). Build, lint and 59 unit tests passed; 96 browser cases were verified across the full suite and targeted navigation rerun. Physical GPU/device verification remains outstanding. Final checkpoint: checkpoints/about-me-phase80-review.zip; verified manifest: artifacts/phase80/continuation/checkpoint.json. Homepage and Expertise are preserved. No commit, push or deployment was performed.

## Phase 8.1 — The Golden Thread

The About Me compositions now share six continuous, reversible handovers, with sampled golden strands linking the approved portrait, modular architecture and exact monogram. Review http://127.0.0.1:5173/about and http://127.0.0.1:5173/artifacts/phase81/index.html. See [the choreography report](docs/phase81-golden-thread-choreography.md). All 62 unit tests and 101 browser tests passed. Physical GPU/device verification remains outstanding. Recovery: checkpoints/about-me-phase81-review.zip; checksum manifest: artifacts/phase81/checkpoint.json. No commit, push or deployment was performed.

## Phase 8.2 — Spatial Continuity

The golden portrait and architecture now have separate spatial and lifecycle translation groups, using the existing scroll director and damping. Internal artwork, assembly, interactions, layouts and other pages are preserved. Review http://127.0.0.1:5173/about and http://127.0.0.1:5173/artifacts/phase82/index.html. See [the refinement report](docs/phase82-spatial-continuity.md). Build, lint, 65 unit tests and 57 relevant browser cases verified across the broad run and focused rerun. Physical-device verification remains outstanding. Recovery: checkpoints/about-me-phase82-review.zip. No commit, push or deployment was performed.

## Phase 8.3 — Critical scroll correction

Phase 8.2 was rejected. The golden portrait and cubes now reuse the original document-anchor-minus-scroll mapping. Both project exactly 810px upward for 810px scroll, with symmetric reverse travel. Review http://127.0.0.1:5173/artifacts/phase83/index.html and [the technical report](docs/phase83-scroll-transform-correction.md). Diagnostics: http://127.0.0.1:5173/about?scrollDebug=1 (development only). Final recovery archive: checkpoints/about-me-phase83-review.zip. Presented for owner visual review; no commit, push or deployment.

## Phase 9 — Performance remediation (approved and closed)

Phases 9.0–9.0.2 diagnosed and fixed the homepage first-scroll freezes and the page-transition stalls on the owner's Intel UHD Graphics hardware. The fixes are pre-generated 3200 px WebP texture variants uploaded during idle time, a separate `data-home-prepared` readiness signal, shader warm-up and removal of the Expertise layout thrash. Texture memory fell 40 %. All validation passed: tsc, ESLint, 79 unit tests and 119 browser tests. See [the Phase 9.0.2 report](docs/phase902-hardware-performance-remediation.md) and artifacts/phase902/index.html.

**Owner approval, 14 December 2026:** Phase 9.0.2 and Phase 9.1 are approved and closed. The approved state is checkpoints/phase902-review.zip (SHA-256 919696b372c54181b6bea83c74fc688fc09e91ac6ea3c31b87c85f88d3fe202a; verification in checkpoints/phase902-review.verification.json). The remaining performance targets (transitions over 2.6 s, overlay frames over 100 ms, and first-scroll frames over 50 ms when scrolling immediately or after a long idle) are accepted limitations, and no further optimisation is scheduled. **The public CV exposure (public/images/hero/Bongani_Nombamba_CIO_CV_Revised.docx is served from dist/) remains a mandatory pre-deployment blocker.** All approved creative elements are frozen. The approval record and roadmap are in [docs/phase9-owner-approval-and-roadmap.md](docs/phase9-owner-approval-and-roadmap.md).

## Phase 9.2 — Typography, navigation and brand refinement (owner confirmed complete)

The menu now shows "About Me" with its space intact during and after the animation. The route transition replaces the gold ribbon WebGL stage with the owner's slogan ("Designer by instinct. Engineer by discipline. Nerd by nature."), in Inter Black, white and #FFB912. It uses the same reveal language as the homepage headings and fits within the existing timing and readiness handling. The overlay no longer creates any WebGL context. A typography audit confirmed one system across all pages. It fixed the menu split-text spacing and the Approach heading's accessible name, and aligned two About headings with the master tracking; headings that anchor the Golden Thread were intentionally left unchanged. Validation: tsc, ESLint 0/0, 82 unit tests, build and a clean 125/125 Playwright run. The hardware spot checks are still outstanding. Report: [docs/phase92-typography-brand-refinement.md](docs/phase92-typography-brand-refinement.md); review page: artifacts/phase92/index.html; recovery checkpoint: checkpoints/phase92-pre-refinement.zip. The public CV exposure remains a mandatory pre-deployment blocker. No commit, push or deployment.

## Phase 9.2.1 — About Me closing typography (owner approved)

The closing statement is now the owner's slogan ("Designer by instinct. Engineer by discipline. Nerd by nature."), white with gold final words. The tight −0.065 em tracking, the 0.88 line height that clipped descenders, and the kerning lost through per-character wrappers were corrected: 0 tracking, 1.15 line height, padded masks, and natural kerned advances (naturalAdvances.ts) so the split heading matches unsplit Inter Black. Tests: tests/about-closing.spec.ts. Recovery: checkpoints/phase921-pre-closing.zip.

## Phase 9.3 — Motion choreography and global motion system (owner approved)

The golden facial portrait and the My Approach cubes now travel through the viewport on a deterministic screen-space path added to their approved page anchors (src/motion/spatialTravel.ts). They enter from below, pass through their composition, leave above and reverse exactly, while line drawing and assembly stay on inner layers. Technology & Tools has a reversible, scrubbed, staggered entrance and exit. Shared motion tokens and patterns are documented in [docs/global-motion-system.md](docs/global-motion-system.md). Report: [docs/phase93-motion-choreography.md](docs/phase93-motion-choreography.md); review: artifacts/phase93/index.html; recovery: checkpoints/phase93-pre-motion.zip. The public CV exposure remains a mandatory pre-deployment blocker. No commit, push or deployment.

## Phase 9.3.1 — Mobile My Approach (owner approved)

On single-column layouts (700 px and below) the cubes stay in the approved sticky band through all four principles, and Measure completes before the band releases. The free spatial travel from Phase 9.3 had disabled the band on phones. Desktop and tablet are unchanged (0 px difference). Final clean run: 144/144. Report: [docs/phase931-mobile-motion-refinement.md](docs/phase931-mobile-motion-refinement.md); review: artifacts/phase931/index.html; checkpoints: phase931-pre-mobile.zip (recovery) and phase931-review.zip. No commit, push or deployment.

## Phase 9.3.2 — Portrait loading and image reveal (owner approved)

The About Me portrait no longer appears first as a grey studio-backdrop rectangle and then swaps abruptly to the matted WebGL portrait. The raw photograph stays hidden while the scene prepares. The prepared portrait then emerges from the page with the approved bottom-up reveal (`motionTokens.imageReveal`), and the no-WebGL fallback uses a subject matte. A document background removes the white frame on reload. The photograph is unchanged. Guidance: Image reveal in [docs/global-motion-system.md](docs/global-motion-system.md). Known limitation for deployment preparation: on a simulated slow network (1.6 Mbps) the portrait appears after about 15.7 s, with clean page colour until then. The owner accepted this; a matted progressive fallback may be considered later. Report: [docs/phase932-portrait-loading.md](docs/phase932-portrait-loading.md); validation: 147/147 browser tests, before/after recordings in artifacts/phase932/index.html; recovery: checkpoints/phase932-pre-loading.zip; review: checkpoints/phase932-review.zip. No commit, push or deployment.

## Phase 9 — Final owner approval and baseline freeze (15 December 2026)

The owner approved Phase 9.3.2 and accepted all Phase 9 refinements:
- performance engineering;
- global typography and spacing;
- personal branding and slogan;
- cinematic page transitions;
- independent facial portrait movement;
- architectural cube choreography;
- Technology & Tools entrance and exit animations;
- responsive mobile choreography;
- seamless photographic loading and reveal;
- WebGL and non-WebGL portrait consistency;
- the global reusable motion system.

The current implementation is the approved creative and engineering baseline. The baseline checkpoint is `checkpoints/phase932-review.zip`; the application source was verified byte-identical to it.

**The Homepage, About Me and Expertise pages are frozen.** They change only for an actual defect or with the owner's explicit authorisation.

Outstanding deployment items:
1. **Public CV exposure:** resolved on 17 December 2026; the CV now sits outside the project.
2. Slow-network portrait loading: a potential progressive image enhancement.
3. A final accessibility, SEO, security and production deployment review.

All verified recovery checkpoints and validation evidence are preserved. Record: [docs/phase9-final-approval-baseline.md](docs/phase9-final-approval-baseline.md).

## Phase 10 — eNL case study (approved, frozen and closed, 17 December 2026)

The eNL Mutual Bank case study is at `/work/enl-mutual-bank` and is included in production builds. Internal review notes load in local development only. The CV has left the public folder and the cPanel settings are ready; see [putting the portfolio on cPanel](docs/deployment-cpanel.md). **The case study is frozen**, like the Homepage, About Me and Expertise: [final approval and launch requirements](docs/phase10-final-approval.md). Deployment waits for the remaining case studies. The eZiTransact case study is at `/work/ezitransact`; the owner approved it for publication on 20 December 2026. Baseline: [phase 10.7](docs/phase107-final-baseline.md). For the next projects: [case study framework](docs/case-study-framework.md). The other projects have not started. The critical evaluation section is public, cleared by the owner. Reports: [owner's text](docs/phase106-enl-owner-text.md), [scenes](docs/phase104-enl-scenes.md) and [first checkpoint](docs/phase100-enl-case-study-checkpoint.md); checkpoints: `checkpoints/phase107-final-baseline.zip` and `checkpoints/phase107-enl-evaluation-public.zip`. No commit, push or deployment has been performed.
