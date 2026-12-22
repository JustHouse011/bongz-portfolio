# Bongani Nombamba: portfolio

The source of my portfolio website: a cinematic homepage, About Me, Expertise, and two case studies.

| Page | Address |
|---|---|
| Homepage | `/` |
| About Me | `/about` |
| Expertise | `/expertise` |
| eNL Mutual Bank, Customer Portal | `/work/enl-mutual-bank` |
| eZiTransact, merchant platform | `/work/ezitransact` |

## Built with

React 19, TypeScript, Vite 7, React Router, Three.js and React Three Fiber, GSAP with ScrollTrigger, Lenis, Swiper and Lucide. Tested with Vitest and Playwright.

## Run it

Node 22 or later.

```bash
npm ci
npm run dev
```

The site opens at `http://127.0.0.1:5173/`.

## Check it

```bash
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm run build
node scripts/phase10/check-public-build.mjs dist
```

The browser tests run one at a time because they share the graphics card. They take about 25 minutes and need at least 2 GB of free memory.

## Find your way around

| Folder | Holds |
|---|---|
| `src/pages` | One file for each page |
| `src/case-studies` | The text, pictures and scenes of each study |
| `src/components`, `src/motion` | Shared parts, 3D scenes and movement |
| `src/config` | Navigation, projects and settings |
| `public` | Fonts, pictures and the server settings |
| `tests` | Browser tests |

A new study goes in its own folder in `src/case-studies` and is listed in `registry.ts`. Its homepage card is in `src/config/featuredProjects.ts`.

Reduced motion, keyboard use, browsers without WebGL and browsers without JavaScript each have their own version of the experience.

## Publish it

See [docs/deployment-cpanel.md](docs/deployment-cpanel.md).

## Rights

© Bongani Nombamba. All rights reserved. Product names, logos and interface designs belong to their owners. The Inter and IBM Plex Mono fonts keep their own licences, in `public/fonts`.
