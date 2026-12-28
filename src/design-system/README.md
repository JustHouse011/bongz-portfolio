# Portfolio design foundations

The approved Phase 14.1 case-study typography and motion are the permanent baseline. Reuse these roles and components for future editorial changes; do not introduce per-project heading weights or competing reveal systems.

`tokens.json` owns the neutral palette, existing gold accents, font stacks, type roles, spacing, layout, radii, breakpoints and ordinary motion values. Run `npm run tokens:build` after changing it. The production build checks that both generated stylesheets match their source.

- `src/styles/design-tokens.css`: generated CSS custom properties and `.type-*` role classes.
- `public/fonts/portfolio-fonts.css`: generated registration of the existing Inter Variable and IBM Plex Mono files. The document loads it before React; the no-JavaScript fallback uses the same URL and font bytes.
- `src/styles/design-system.css`: shared editorial framing, control/card/media variants, navigation and responsive heading wrapping.
- `index.ts`: ordinary UI motion presets and the small subset of tokens needed by JavaScript.
- `src/motion/useEditorialReveal.ts`: one observer per case-study body for ordinary heading/support entrances; reduced motion leaves complete static content. Cinematic progress is independent.

Inter Variable remains the primary family, with weights 100–900 available. IBM Plex Mono 400 is intentional for code, technical labels and metadata. The canonical homepage gold is `#e9ab00`; the existing brighter `#ffb912` remains the highlight used by the logo, slogan and scene artwork.

Use `.type-h1` through `.type-h4` for ordinary hierarchy, `.type-body*` for reading, and the dedicated display roles for cinematic compositions. Major editorial h2 sizing uses container-relative units, so the same role fits both a wide reading column and a narrow illustrated layout. `.heading-adaptive` permits word wrapping in fixed display lines on small screens. Preserve semantic HTML independently of visual role classes.

Reusable variants include `.ds-button[data-variant=primary|secondary]`, `.ds-icon-button`, `.ds-card[data-variant=flat]` and `.ds-media`. Existing component classes consume the same properties without changing their DOM or interaction contracts. Keep focus rings on controls; a programmatically focused non-interactive cinematic title does not need a decorative outline.

The portfolio has one dark presentation theme. Legacy chapter tone names are retained as editorial metadata, not light-mode switches. Client screenshots, interface examples, brand swatches and artwork retain their actual colours. `data-client-artifact` identifies those boundaries for presentation auditing; it must not be applied to ordinary portfolio framing or controls.

Case-study heroes reuse `AnimatedHeading` with `caseStudyHeroTypography()`. The CRM opening uses that same configuration; optional `fitWidth` measures the reserved artwork column and caps the common fluid size without introducing another weight or entrance style. All editorial chapters, including the CRM pitch, use the shared H2 role and `useEditorialReveal`; `.story-h` subheadings retain the established static H3 treatment.

Ordinary motion follows the existing homepage `power4.out` reveal language. Micro/hover/support timings are shared; the approved spatial, smoke, portrait, cube, page-transition and CRM timelines retain their measured choreography and rendering safeguards. Avoid adding a second animation system or applying generic timings to scene progress.

Do not publish internal review reports, recordings, checkpoints, runtime secrets or private design-file addresses with source changes. The CRM publication switch remains off until separately authorised.
