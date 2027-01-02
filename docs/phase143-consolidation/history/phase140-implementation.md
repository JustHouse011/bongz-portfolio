> Historical implementation record. Current validation and authority are documented in ../README.md. Local raw evidence and archives remain excluded.

# Phase 14.0 — global design system implementation

Internal implementation report. Review evidence and checkpoints stay local; the Git push contains source changes only.

## Executive summary

The actual portfolio now uses shared dark presentation foundations, the existing homepage gold and Inter Variable typography. Light About and editorial case-study framing and automatic light-header switching have been removed. Authentic client screens, brand artwork, colour references and product examples retain their original colours. The approved smoke, portrait, cube, WebGL and CRM cinematic implementations remain in place.

The requested border around “Two worlds. One system.” was the native outline on an automatically focused non-interactive h1. That outline is suppressed while control focus rings and the keyboard skip link remain available.

Main preview: http://127.0.0.1:5173/ . Main CRM case study: http://127.0.0.1:5173/work/enl-qalo-crm .

## Audit and architecture

The initial audit recorded 12 discovered application routes plus the not-found boundary, 28 stylesheets, 7,486 style declarations, 198 motion configuration sites and 41 media-query expressions. The inventory includes fonts, type sizes/weights/spacing, colours, backgrounds, grids, borders, controls, widths, responsive rules, transition values, GSAP/ScrollTrigger sites, rendering and lifecycle implementations. See phase140/initial-audit.json and phase140-initial-audit.md.

The canonical references are the approved homepage font family, 900-weight display language, masked reveals, existing power4.out easing, Lenis and Creative Engine transitions. Existing shared motion utilities are extended rather than replaced. No Framer Motion or additional animation library was introduced.

The main inconsistencies were light About/case-study framing, independent heading fits, Inter-only overrides bypassing the loaded variable family, repeated mono-font registrations, alternate font URLs in the no-JavaScript path, independent component colours and old light-header observers. Development previews share the migrated foundations. My Approach, Technology & Tools and Contact are existing About content; Selected Work is currently an unavailable navigation item, so no new gallery feature or route was invented.

Canonical data lives in src/design-system/tokens.json. Generated CSS and the shared font registration are checked by npm run tokens:check and by production builds. Component/editorial rules live in src/styles/design-system.css; ordinary motion is exposed through src/design-system/index.ts and src/motion/useEditorialReveal.ts. The source guide is src/design-system/README.md.

## Global colour system

| Semantic token | Value |
| --- | --- |
| background-primary | `#050505` |
| background-secondary | `#0a0a0a` |
| surface-elevated | `#111111` |
| surface-card | `#141414` |
| border-subtle | `#242424` |
| text-primary | `#edeae4` |
| text-secondary | `#a39e95` |
| accent-primary | `#e9ab00` |
| accent-highlight | `#ffb912` |
| accent-muted | `#d6b663` |
| text-on-accent | `#050505` |

The existing homepage gold #e9ab00 remains primary. The existing brighter #ffb912 is retained for the slogan, logo and scene artwork. Gold is reserved for hierarchy and interaction; long-form text uses the neutral text colours. Client purple, green and other brand colours remain in their actual deliverables and approved cinematic environments.

## Typography

Inter Variable remains the primary family, with weights 100–900 available. IBM Plex Mono 400 remains the intentional code/technical family. Primary fallbacks are Inter, Arial and sans-serif; code fallbacks are Consolas, Liberation Mono and monospace. No new font family was introduced.

Both JavaScript and no-JavaScript rendering now use the same existing self-hosted font file. The primary font is preloaded; duplicate registrations and the unused package font subsets are removed from the shipped build. Existing font-ready measurement and bounded reveal safeguards remain.

Every role defines family, size, weight, line height, tracking, word spacing, colour and motion category. The sizes are fluid; major editorial headings use the same container-relative role in wide and narrow content columns. Approved full-screen project and cinematic composition fits remain intentional exceptions. Word spacing is normalised to zero while the existing measured glyph/space handling is preserved.

| Role | Size | Weight | Line height | Tracking | Motion category |
| --- | --- | --- | --- | --- | --- |
| display-xl | `clamp(64px,7.1vw,136px)` | 900 | .98 | -.055em | display |
| display-l | `clamp(52px,7.2vw,132px)` | 900 | .98 | -.055em | display |
| display-illustrated | `clamp(40px,4.3vw,90px)` | 900 | .98 | -.055em | display |
| display-cinematic | `clamp(60px,7vw,118px)` | 300 | .98 | -.055em | display |
| h1 | `clamp(42px,6vw,96px)` | 900 | .98 | -.055em | display |
| h2 | `clamp(32px,8cqw,72px)` | 900 | .98 | -.055em | display |
| h3 | `clamp(24px,2.4vw,36px)` | 600 | 1.12 | -.025em | heading |
| h4 | `clamp(19px,1.7vw,26px)` | 600 | 1.12 | -.025em | heading |
| body-large | `clamp(20px,1.8vw,28px)` | 400 | 1.65 | 0 | support |
| body | `clamp(17px,1.25vw,20px)` | 400 | 1.65 | 0 | support |
| body-small | `clamp(14px,1.05vw,16px)` | 400 | 1.65 | 0 | support |
| caption | `clamp(12px,.95vw,14px)` | 400 | 1.5 | .04em | support |
| eyebrow | `clamp(10px,.75vw,12px)` | 400 | 1.5 | .12em | support |
| metadata | `clamp(11px,.85vw,13px)` | 400 | 1.5 | .04em | support |
| button | `clamp(12px,.95vw,15px)` | 500 | 1.5 | 0 | support |
| navigation | `clamp(12px,.95vw,14px)` | 500 | 1.5 | 0 | support |
| metric | `clamp(48px,8vw,112px)` | 900 | .98 | -.055em | display |
| quote | `clamp(24px,3vw,44px)` | 400 | 1.65 | 0 | support |

The exact slogan remains: **Designer by instinct. Engineer by discipline. Nerd by nature.**

## Motion, layout and components

Ordinary content entries use the existing homepage easing and a shared hierarchy: heading travel 24px, support travel 14px, with complete static content under reduced motion. One observer owns ordinary case-study entrances. The existing scene clocks, scroll mapping, forward/reverse choreography, shaders, texture loading, DPR caps and disposal safeguards are preserved. Cinematic page-transition timings remain 2.2s desktop / 1.65s mobile / 0.38s reduced, because the approved complex sequence is not forced into a generic duration range.

| Motion token | Value |
| --- | --- |
| micro | `0.15` |
| fast | `0.25` |
| hover | `0.3` |
| hover-long | `0.35` |
| support | `0.45` |
| content | `0.65` |
| heading | `1.15` |
| editorial | `1.2` |
| stagger | `0.035` |
| support-stagger | `0.08` |
| distance | `24` |
| ease | `power4.out` |
| css-ease | `cubic-bezier(.16,1,.3,1)` |
| css-ease-in-out | `cubic-bezier(.76,0,.24,1)` |
| scroll-duration | `1.3` |
| transition-desktop | `2.2` |
| transition-mobile | `1.65` |
| transition-reduced | `0.38` |

| Layout token | Value |
| --- | --- |
| page-gutter | `clamp(24px,7.5vw,144px)` |
| reading-width | `66ch` |
| content-max | `1440px` |
| grid-gap | `clamp(16px,2vw,28px)` |
| section-space | `clamp(72px,10vh,128px)` |
| navigation-offset | `110px` |
| safe-bottom | `env(safe-area-inset-bottom,0px)` |

The shared spacing scale is 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 64, 80 and 112px. Radius roles are 8px small, 12px card, 24px panel and 999px pill. Breakpoint reference tokens cover 600, 700, 1024, 1440 and 1920px; measured scene-specific fit breakpoints remain intact.

Shared variants cover primary/secondary actions, text controls, icon buttons, flat/elevated cards, media framing, captions, navigation, focus, disabled states and editorial layout. Existing component classes consume the foundations without replacing the established application architecture. Interactive annotation targets were enlarged, owned control icon strokes were aligned, and header contrast over project images was strengthened.

## Routes and preserved work

The migration applies to Home, About, Expertise, the eNL Customer Portal, eZiTransact and the main eNL × Qalo CRM study, plus six existing development preview routes and the not-found boundary. Case studies share editorial type, reading widths, section rhythm, dark surfaces, captions and navigation. The corrected Qalo positioning remains intact; unrelated legitimate retail references remain.

The approved homepage smoke, portrait travel, cube travel, sticky storytelling, animated headings, Creative Engine transitions, client illustrations and CRM globe/product choreography remain. Below 375px, the CRM camera view widens proportionally to prevent a measured 4.33px globe crop at 320px. Object geometry, transforms and timing remain unchanged. About pause now completes the opening image into a static readable state and avoids pending off-screen portrait draws; the ordinary running reveal is preserved. No original CRM application, isolated demonstration source, private Figma master or protected release workspace was modified. The CRM publication switch remains disabled by default.

## Accessibility and performance

The new primitive text/surface pairs are checked against 4.5:1 contrast. Automated AA checks cover seven routes; 24 screenshot-pixel header states are sampled across six main routes. Keyboard skip focus and the requested h1 outline removal are checked separately. Authentic client artwork is explicitly distinguished from presentation framing. Automated contrast checks over complex images/canvases can be incomplete; this is not a full screen-reader or physical-device accessibility certification.

The default build contains 469 files / 40,080,474 bytes, compared with 475 / 40,280,964 before this phase (200,490 fewer bytes). JavaScript gzip grows by 526 bytes and CSS gzip by 1,956 bytes; duplicate font payloads are removed. No dependency was added or upgraded in this phase. The isolated source checkout produces all 469 build files byte-identically. The existing Three.js chunk still exceeds Vite's 500kB advisory.

The browser reports Intel UHD Graphics through ANGLE Direct3D11. Thirty scroll-update plus two-requestAnimationFrame samples measured mean 61.26ms, median 33.55ms and maximum 431.10ms on this machine. These are update latency samples under local conditions, not FPS, a sustained benchmark, a cross-phase performance claim or GPU-memory measurements.

## Validation results

- TypeScript, ESLint, generated-token consistency and both default/publication-enabled local builds passed. The isolated Git source checkout also builds successfully.
- All 139 unit tests passed across 32 files. Unit discovery excludes local artifact worktrees. An earlier broad unit discovery was stopped before completion; the scoped run is the final result.
- The full existing browser run passed 233/248 initially. After fixes, targeted reruns passed the remaining 15 distinct tests (12, then 2, then 1); there was no claim of a second full 248-test run.
- 117 route/viewport combinations passed across 13 destinations and nine widths (320–2560px), including chapter overflow checks, heading families, dark framing, one main landmark and the CRM outline removal.
- Automated AA checks passed on seven routes, and all 24 pixel-sampled header states met 4.5:1 text contrast. Complex client artwork/canvas contrast can remain incomplete.
- 81 cinematic forward/reverse checks, nine single-canvas checks, reduced motion and no-WebGL fallback passed.
- All 35 cinematic/editorial handoff samples passed. Lifecycle checks cover independent globe rotation, menu pause/resume, late-scene idle, reverse restart, context loss, keyboard skip and retained preview routes.
- Two renderer disposal/remount cycles and visibility pause/resume passed. Navigation checks passed all twelve CRM chapters, refresh, shared menu transitions, Back/Forward, unmount and restoration of a genuine reading position (11,531px).
- The locally built publication-enabled route contains the integrated experience and twelve chapters, with review controls and the old opening excluded. The default production build passes eleven privacy/publication checks. Two runtime Figma-master-key checks were skipped because that key was not supplied.
- Source scans report zero findings for private-design links, work addresses, assigned passwords, token patterns and private-key blocks. Internal reports and checkpoints are excluded from the public source branch.

The first responsive pass caught fixed-line Expertise clipping on narrow phones and a measurement issue involving intentionally off-screen horizontal-gallery slides. Shared adaptive wrapping now handles the headings; gallery text is measured against its slide, rather than incorrectly requiring every slide to be in the viewport at once. The broader browser run also exposed a two-line About heading fit issue, addressed through the proper content-column container and shared reading typography. Existing tests were retained; colour/theme expectations were updated where the requested dark system deliberately changed them. Homepage geometry matches the earlier approved checkpoint after preserving its inherited baseline line-height. A global scroll-padding experiment caused 110px navigation offsets and was removed. Editorial background layers no longer intercept desktop chapter navigation. The texture test now checks retained upload dimensions and uploaded state, because ImageBitmaps are deliberately closed after upload; original asset checks and visible rendering checks remain. The visibility test samples the frame counter and dispatches visibility change in one browser operation, retaining the strict zero-extra-frame assertion.

## Before and after

Initial captures are in phase140/before; responsive route captures are in phase140/after. All 36 prepared, equivalent comparisons are complete: six main routes at desktop/phone sizes, including editorial chapters for the three studies, against baseline 9c152b4. See phase140/comparison-captures.json. The images are actual browser captures, with client media preserved. The About opening, desktop CRM title and 320px CRM composition were also visually inspected.

| Route | Desktop before | Desktop after | Phone after |
| --- | --- | --- | --- |
| Home | [Before](phase140/before-verified/1440-.png) | [After](phase140/after-verified/1440-.png) | [390px](phase140/after-verified/390-.png) |
| About | [Before](phase140/before-verified/1440-about.png) | [After](phase140/after-verified/1440-about.png) | [390px](phase140/after-verified/390-about.png) |
| Expertise | [Before](phase140/before-verified/1440-expertise.png) | [After](phase140/after-verified/1440-expertise.png) | [390px](phase140/after-verified/390-expertise.png) |
| eNL | [Before](phase140/before-verified/1440-work-enl-mutual-bank.png) | [After](phase140/after-verified/1440-work-enl-mutual-bank.png) | [390px](phase140/after-verified/390-work-enl-mutual-bank.png) |
| eZiTransact | [Before](phase140/before-verified/1440-work-ezitransact.png) | [After](phase140/after-verified/1440-work-ezitransact.png) | [390px](phase140/after-verified/390-work-ezitransact.png) |
| CRM | [Before](phase140/before-verified/1440-work-enl-qalo-crm.png) | [After](phase140/after-verified/1440-work-enl-qalo-crm.png) | [390px](phase140/after-verified/390-work-enl-qalo-crm.png) |

## Source changes and Git

The source-only commit is `4d05602c7188162e5d14903137050023ac49fc97`, on `codex/phase140-design-system`, based directly on remote main `67c806e`. Its 490 changed files include the previously local CRM integration and corrected Qalo content alongside the Phase 14 foundations. The private local checkpoint ancestry is excluded.

Primary implementation files: `src/design-system/*`, `src/styles/design-tokens.css`, `src/styles/design-system.css`, `public/fonts/portfolio-fonts.css`, `src/motion/useEditorialReveal.ts`, application/style consumers, shared Header, case-study framing and scoped responsive camera fit. Supporting changes cover font loading/fallback, token generation, verification scripts and updated regression expectations. The complete source inventory and byte hashes are in `phase140/public-source-manifest.json`; the public commit provides the complete diff.

Git branch: https://github.com/JustHouse011/bongz-portfolio/tree/codex/phase140-design-system . Push verification is recorded separately after transmission.

A verified pre-change bundle preserves 9c152b4. The canonical final raw-source checkpoint is checkpoints/phase140-final-source-v2.zip (1,163 files, every archive member hash checked); the earlier final-source.zip remains preserved before capture-harness/EOF cleanup. A final local Git bundle preserves the private implementation/report history. Final local recovery evidence and source manifests are recorded in phase140 and checkpoints. Internal reports and private checkpoint history are not pushed. The source branch is based on the existing remote main; main and public deployment remain unchanged.

## Limits

No public deployment or production CRM activation was performed. Physical devices, screen-reader journeys, sustained FPS, GPU memory and exhaustive WCAG conformance remain unverified. Automated checks do not replace visual review of every client artifact. Runtime private-master-key checks are explicitly skipped; no such value was requested or published. The retained large Three.js chunk is an existing build advisory. Local native-GPU timing samples must not be interpreted as FPS or a guaranteed performance improvement.
