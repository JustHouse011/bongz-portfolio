> Historical implementation record. Current validation and authority are documented in ../README.md. Local raw evidence and archives remain excluded.

# Phase 13.9 — main CRM case study integration

The approved cinematic experience now opens the actual eNL × Qalo CRM case study at [the local main route](http://127.0.0.1:5173/work/enl-qalo-crm). [Forced 3D review](http://127.0.0.1:5173/work/enl-qalo-crm?forceWebgl=1), [reduced motion](http://127.0.0.1:5173/work/enl-qalo-crm?still=1) and the [development reference](http://127.0.0.1:5173/crm-duality-polish?forceWebgl=1) remain available. The approved preview is retained.

## Implementation

`CrmDualityPolish.tsx` exports the shared `DualityExperience` shell. The CRM study selects that shell through the typed optional `opening.Experience` extension. `CaseStudyPage` supplies its existing twelve-chapter body to that shell; other studies continue through their existing opening. The integrated page has one main landmark, one header, one h1 and one opening renderer. It retains the shared chapter navigation, narrative scenes, prototype, cursor and route transitions.

The approved globe renderer and world-object implementation are unchanged. Scale, independent axial rotation, orbital connections, component assembly, dashboard hero hold, responsive devices, forward/reverse choreography, reduced-motion alternatives, fallback selection, DPR caps and disposal safeguards remain. The integrated handoff uses margins instead of a transformed editorial ancestor, so fixed mobile navigation and sticky chapter elements retain their expected containing blocks. The first heading/lead and lead/paragraph gaps remain 28px and 22px. Header tone follows the chapter beneath it after the cinematic transition.

## Qalo corrections

The business framing follows the owner's supplied narrative and [Qalo's official About page](https://qaloyaafrika.co.za/about). Qalo is described as a platform connecting individuals and stokvels with entrepreneurs and businesses seeking growth capital across sectors, supporting shared economic growth and job creation. eNL remains the banking institution. The revised pitch explains the design challenge, shared CRM foundations, organisation-specific capabilities and eNL-exclusive core banking capabilities within the delivered frontend's scope.

Corrections cover structured story data, the story generator, scene copy, architecture context, prototype journey descriptions, fallback labels, development previews and registry metadata used for SEO. The featured CRM card already used neutral, accurate wording and did not need a design or copy change. Legitimate retail references in the eNL banking and eZiTransact studies remain.

The delivered Qalo orders/products screens remain evidence of implemented modules; they no longer define Qalo's business positioning. Their historical screenshot identifier `app-qalo-retail` remains an internal asset key. No capital allocation, investment or backend workflow has been invented. The case study still distinguishes frontend permissions from backend enforcement and makes no new business-impact claims.

## Changed files

- Integration: `src/pages/CaseStudyPage.tsx`, `src/pages/CrmDualityPolish.tsx`, `src/case-studies/types.ts`, `src/case-studies/enl-qalo-crm/study.ts`, `src/styles/duality-integration.css`.
- Scoped editorial styles: `src/styles/crm-duality-lab.css`, `src/styles/duality-cinema.css`, `src/styles/duality-polish.css`.
- Content: CRM `story.json`, `scenes.tsx`, `prototype.ts`, retained `createDualityStage.ts` labels; `src/case-studies/registry.ts`; the three earlier `CrmDualityLab`, `CrmDualityCinema` and `CrmDualityWorlds` preview pages; `scripts/phase137/build.py`.
- Validation: `tests/enl-qalo-crm.spec.ts`, scripts in `scripts/phase139/`, and `eslint.config.js` to exclude the new generated local build directory.

`docs/phase139/preservation.json` records the checkpoint comparison. Protected unrelated source files have no differences. The release workspace remains untouched.

## Validation

- TypeScript, ESLint, default production build and separate local publication-enabled build passed. The normal build retains the existing publication gate and Coming soon state: 475 files, 38.4MB. The extra build is local at `artifacts/phase139-integration-build`, served only on 127.0.0.1:5199; it is not deployed.
- 137 unit tests passed.
- 45 scene samples at 1920×1080, 1440×900, 1280×800, 768×1024 and 390×844 passed, including forward/reverse seeking, projected object bounds, text collisions, DOM overflow and one-canvas checks.
- 35 editorial handoff samples passed.
- Rotation, menu pause/resume, renderer preservation, late-scene idle, reverse restart, context-loss fallback and keyboard skip passed.
- All twelve chapters, chapter header tones/jumps, refresh, menu transitions and browser Back/Forward passed in the dedicated integration check. Back restored an explicitly tested reading position inside the architecture chapter (within 3px).
- The broad browser run completed with 47 passed and one failed (48 total). All 20 CRM tests passed, including nine viewport sizes from 360×800 through 1920×1080 and phone landscape.
- Eight pixel-sampled header contrast states passed (minimum 4.52:1); reduced-motion desktop, tablet and mobile compositions passed with no canvas and logos inside the viewport.
- Simulated document visibility pause/resume and two shared-menu navigation cycles passed, with explicit opening-context release and one opening canvas on each remount. These checks do not measure GPU memory or prove all possible leak scenarios.
- The separate publication-enabled build passed its integrated-route check with all twelve chapters, reduced motion, no old opening and no review controls. The default build still excludes the integrated study.
- A native Intel UHD / Direct3D11 ANGLE backend was exercised in headless Chromium, and the stage reported optimized-glass-hardware. Thirty scroll-update plus two-animation-frame samples had mean 77.5ms, median 34.6ms and maximum 639.1ms, including warm-up and scheduling delays. These samples are not sustained FPS measurements. No GPU-memory or physical mobile-device instrumentation was used. Raw renderer identity, stage counters and samples are in docs/phase139/gpu.json.

The original broad run's eNL loading-boundary failure is preserved in `docs/phase139/initial-enl-loader-failure.md` and the original suite log. The failed existing eNL test passed both isolated repeats unchanged (2/2). Its initial loading-error cause was not established; the report does not count the original broad run as entirely green.

Default-build privacy checks passed. Two private Figma-key checks were skipped because the runtime key was unavailable. Existing large-chunk and eZiTransact mixed-import build warnings remain. These targeted checks are not a full accessibility audit, a physical mobile-device certification or a proof of backend security.

## Recovery and Git

The verified pre-integration recovery supplement is `checkpoints/phase139-before-integration.zip` (598 source files, CRC and per-entry disk correspondence verified). Earlier full recovery archives and creative checkpoints remain intact. The final review supplement is checkpoints/phase139-integration-review.zip, with its adjacent CRC, per-entry and SHA-256 verification. A separately verified checkpoints/phase139-integration.bundle preserves the local source branch and baseline commit.

This source workspace was not a Git repository. A local `phase139/crm-integration` branch was created here, with a pre-integration baseline reconstructed in the index from the verified checkpoint without restoring old files over the working tree. The validated integration is committed separately. No remote was configured and the protected `Bongz-release` repository was not modified. The unchanged development review HTML and existing social image are also tracked so the local references and publication-enabled build can be reproduced. The integration commit reference and final recovery verification are recorded alongside the report after validation.

No push, public deployment, Figma sharing change, original CRM modification or isolated demonstration modification was performed. The public CRM publication gate remains disabled by default.
