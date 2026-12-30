# Jayesh Choudhary — Portfolio (v2)

Ten-panel poster portfolio built with React, TypeScript, Vite, self-hosted Hanken Grotesk variable font, scroll-linked variable weight and parallax depth, Three.js instanced 3D cube monogram, and live GitHub / LeetCode data endpoints.

## Local development

```bash
npm install
npm run dev
```

No API keys are required to view the full portfolio locally. During `npm run dev`, Vite serves `/api/prs` and `/api/activity` using the shared loaders in `server/`.

## Scripts

- `npm run dev` — Local Vite dev server with live `/api/prs` and `/api/activity` endpoints
- `npm run typecheck` — TypeScript check (`tsc -b --noEmit`)
- `npm run lint` — ESLint check across TypeScript and React sources
- `npm test` — Vitest unit and UI tests
- `npm run build` — Typecheck and production build in `dist/`
- `npm run preview` — Preview built assets locally

## Editing content

- `src/data/portfolioContent.ts` — Opening copy, full-screen poster projects, additional projects, VoltDex architecture/Room schema, Adobe open-source entries, hackathons, experience, education, and footer links
- `src/data/prsSnapshot.ts` — Dated, verified public GitHub PR fallback snapshot
- `src/data/activitySnapshot.ts` — Dated, verified GitHub contributions and LeetCode submissions fallback snapshot
- `src/styles/tokens.css` & `src/styles/global.css` — Colour (`#FFFFFF`, `#000000`, `#FF4D12`), typography, scroll timelines, and responsive layout tokens
- `public/fonts/hanken-grotesk/` — Self-hosted Hanken Grotesk variable WOFF2 (`100–900`) and `OFL.txt`
- `public/assets/` — Verified official icons and product imagery (`voltdex-logo.svg`, `voltdex-search.png`, `quickquit-icon.png`)
- `public/Jayesh-Choudhary-Resume.pdf` — Published résumé PDF

## Data freshness and caching

- **Pull requests (`server/prLoader.ts`, `api/prs.ts`)**: Fetches all public PRs authored by `choudharyjayesh668`, excludes Storybook and Checkstyle repos (and their forks) before totals or filtering, deduplicates by `repo#number`, handles pagination and date-window splitting, and caches server-side for **15 minutes**. Falls back to last good cached data or the dated verified snapshot on error without fabricating zero counts.
- **Coding activity (`server/activityLoader.ts`, `api/activity.ts`)**: Fetches public GitHub contribution calendar counts and public LeetCode submission calendar + solved totals, aligns both calendars to the same date window, caches for **15 minutes**, and degrades cleanly to the dated snapshot or direct profile links.

## Optional environment variables

See `.env.example`:

- `GITHUB_TOKEN` (optional, server-side only) — Increases GitHub API rate limits for `/api/prs`. Never expose in `VITE_*` variables.
- `SITE_ORIGIN` (optional, build-time) — Production origin (e.g., `https://jayesh-choudhary.vercel.app`) for canonical and absolute Open Graph URLs during `npm run build`.
