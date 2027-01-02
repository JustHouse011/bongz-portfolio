# Portfolio project status and control

Authoritative branch: `codex/phase142-enl-editorial`. Owner: Bongani Nombamba — JustHouse011. Git writes require explicit owner authorisation; the current authorisation covers the Phase 14.3 completion checkpoint and push only.

## Fixed launch constraint

The seven-day launch sprint commenced on **1 January 2027**. The confirmed deadline is **Thursday, 7 January 2027**. The owner has not authorised an extension or additional features. [Roadmap](roadmap.md) and [launch checklist](launch-checklist.md) use the same deadline.

Initial launch scope now includes **The Pink Plug as Phase 15** in place of **ApricityZen HRM**, which is deferred until after launch. Phase 15 has not begun and requires a new explicit owner instruction after Phase 14.3 closure. No workspace inspection, Figma export, narrative preparation or creative direction for it is included here.

## Completed work and approval decisions

| Work | Recorded state | Preservation boundary |
| --- | --- | --- |
| Homepage, About and Expertise foundations | Previously approved; earlier implementation and performance records are historical | No incidental redesign; existing Three/R3F, GSAP/ScrollTrigger and Lenis architecture remains |
| CRM integration and Qalo positioning, Phase 13.9 | Completed; approved cinematic composition and narrative retained | CRM source and original client project remain separate; production gate stays off |
| Global design system, Phase 14.0 | Completed and checkpointed | Black-and-gold identity, Inter Variable, tokens and shared foundations |
| Typography, motion parity and development-control cleanup, Phase 14.1 | Owner approved and frozen | Heading weights/spacing, masks, easing, timing, reversible motion, globes and product presentations |
| eNL editorial alignment, Phases 14.2/14.2A | Formally owner approved and frozen | Fifteen chapters, verified Frontend Engineer ownership, evidence boundaries, Design to Code and prototype |
| Consolidation checkpoint | Published and verified at `a07b4fe05f06f542c081c3077c829105c44ae15d` | Approved phases, valid typography refinements and Phase 14.3 review package consolidated without importing root-only cache history |
| eZiTransact, Phase 14.3 | Narrative formally owner approved; integrated completion checkpoint | Senior UX/UI Designer role, short version plus fourteen chapters, six decisions, existing imagery/scenes and Figma integration |

### Verified-completion rule for Phase 14.3

Phase 14.3 is **closed only when** integration and applicable validation have passed and the local completion commit equals the commit on `origin/codex/phase142-enl-editorial`. Until remote verification, this record represents an approved completion candidate, not an assertion of closure. The final owner delivery records the exact verified completion SHA and GitHub URL. No Phase 15 action follows automatically from closure.

## Frozen case studies

- **eNL Customer Portal:** approved Phase 14.2A copy and application assets remain unchanged by the eZiTransact integration.
- **eNL × Qalo CRM:** approved narrative, twelve chapters, cinematic globes, product presentations and access/publication boundaries remain unchanged.
- **eZiTransact:** the owner-approved text in `docs/phase143/ezitransact-narrative.md` is integrated into existing chapter/decision components. Its visual sequence, image assets, prototype configuration, walkthrough data and motion code are preserved. Further refinements require owner approval.

## Validation and evidence limits

Current Phase 14.3 results are in [the completion record](phase143/completion.md). Earlier reports retain their own dates, passes, failures and skipped checks; they are not fresh results for this completion.

Two exact private-key comparisons remain outstanding when the approved runtime key is unavailable. They must be reported as skipped, never passed. Historical prototype coverage is distinct from portfolio regression tests, live banking/service verification and customer research. No new business-impact metric, research finding or implementation authorship is inferred.

## Verified GitHub checkpoints

| Checkpoint | GitHub record |
| --- | --- |
| Public portfolio baseline | [67c806e](https://github.com/JustHouse011/bongz-portfolio/commit/67c806efd578c013ee5ff4de3a94d7aba0c50261) |
| Phase 14.0 public-source design system | [4d05602](https://github.com/JustHouse011/bongz-portfolio/commit/4d05602c7188162e5d14903137050023ac49fc97) |
| Phase 14.1 approved headings and cleanup | [e1bfd3a](https://github.com/JustHouse011/bongz-portfolio/commit/e1bfd3a38587022543b5b4d2e8e5c944925234de) |
| Approved-phases consolidation and Phase 14.3 review | [a07b4fe](https://github.com/JustHouse011/bongz-portfolio/commit/a07b4fe05f06f542c081c3077c829105c44ae15d) |
| Current approved eZiTransact completion | The commit containing this record, subject to the verified-completion rule; [branch history](https://github.com/JustHouse011/bongz-portfolio/commits/codex/phase142-enl-editorial) and final delivery identify its SHA |

Recovery archives remain local. Only their verification documentation is committed. Main, production deployment, Figma sharing and client publication rights are separate owner-controlled gates.
