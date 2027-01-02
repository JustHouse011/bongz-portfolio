# Portfolio project status and control

Authoritative branch: `codex/phase142-enl-editorial`. Owner: Bongani Nombamba — JustHouse011. Git writes require explicit owner authorisation. The owner has now authorised merging the approved Phase 14.3 checkpoint into main for pre-launch cross-device testing through the existing Vercel Git integration.

## Approved development and pre-launch testing workflow

1. Development occurs on `codex/phase142-enl-editorial`.
2. Each phase receives applicable validation and explicit owner approval.
3. Completed, approved phases are committed and pushed using the verified owner identity.
4. An approved checkpoint may be merged into `main` only with explicit owner authorisation. Prefer fast-forward merges; stop on conflicts. Never force-push or rewrite history.
5. The existing Vercel Git integration serves the approved main version at https://bongz-portfolio.vercel.app for cross-device testing. Check the deployment status and live behaviour; distinguish verified results from inaccessible or incomplete checks.

The owner-approved source checkpoint is `7a5148cda8e015d1198ec6e2386aee1a6719b458`. This governance update changes documentation only. The authorised main deployment is **pre-launch testing**, not the official public launch. The fixed launch deadline remains **Thursday, 7 January 2027**. Publication/privacy gates, CRM Coming soon, client rights and private Figma sharing remain unchanged. No additional features or Phase 15 work are authorised. Git returns to read-only after this authorised merge/push is complete.

## Fixed launch constraint

The first live pre-launch check found that client-side navigation worked but direct About, Expertise, eNL and eZiTransact URLs returned HTTP 404. The hosting correction in `vercel.json` rewrites only those four enabled routes to the existing application entry point. There is no catch-all rewrite: CRM, development previews, documentation and private paths remain excluded. Application source, assets, cinematic sequences and build-time publication gates are unchanged. The post-deployment owner handover records the live verification result.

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
| eZiTransact, Phase 14.3 | Closed after approved integration, validation and remote SHA verification | Senior UX/UI Designer role, short version plus fourteen chapters, six decisions, existing imagery/scenes and Figma integration |

### Verified-completion rule for Phase 14.3

Phase 14.3 is **closed**. Integration and applicable validation passed. The local integration commit `3968069e38481984c59ff711a0170edc60445059` matched `origin/codex/phase142-enl-editorial` after its successful push. This closure record was written only after that comparison. No Phase 15 action follows automatically from closure.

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
| Current approved eZiTransact completion | [3968069](https://github.com/JustHouse011/bongz-portfolio/commit/3968069e38481984c59ff711a0170edc60445059) — pushed and remote-verified before formal closure |

Recovery archives remain local. Only their verification documentation is committed. Main, production deployment, Figma sharing and client publication rights are separate owner-controlled gates.
